#!/usr/bin/env python3
"""
AGHGC future-warp crawler
=========================

Fetches the next/any Honkai: Star Rail warp pages from the Fandom MediaWiki API
and emits AGHGC-ready pool/version objects.

The Fandom `{{Warp Pool}}` page is the authoritative source:

    {{Warp Pool
    |character_5_F = featured 5-star characters
    |character_4_F = featured 4-star characters
    |lightcone_5_F = featured 5-star light cones
    |lightcone_4_F = featured 4-star light cones
    |character_5   = all available 5-star characters
    |character_4   = all available 4-star characters
    |lightcone_5   = all available 5-star light cones
    |lightcone_4   = all available 4-star light cones
    }}

Rcommon is the page's character_4 + lightcone_4 union; Scommon is character_5
(character pool) or lightcone_5 (light cone pool).  This is intentionally not
derived from a global standard pool.

Usage
-----
    # one future version
    python tools/crawl_warp_pools.py --version 4.8 \
        --proxy http://127.0.0.1:18746 \
        --out-dir doc/staging

    # all versions currently present on the wiki
    python tools/crawl_warp_pools.py --all --out-dir doc/staging

    # use HTTPS_PROXY instead of --proxy
    python tools/crawl_warp_pools.py --version 4.8

Outputs
-------
    doc/staging/fandom-warps-<version>.json   raw page rows
    doc/staging/canonical-<version>.json      version/pool objects + missing items
    doc/staging/canonical-<version>.md        human-readable summary

If a new character/light cone is not in tools/aghgc-items.json, the pool is
still emitted, but that name is listed under missing_items / unresolved.  Add
the confirmed code to tools/aghgc-items.json and rerun; do not invent character
codes.  Light cone codes are suggested with the 6-letters + word-count rule.

No third-party dependencies.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

API = "https://honkai-star-rail.fandom.com/api.php"
USER_AGENT = "AGHGC-warp-crawler/0.1 (https://github.com/QuartzQuincy2019/AGHGC)"
CATEGORIES = [
    "Category:Character Event Warps",
    "Category:Light Cone Event Warps",
    "Category:Character Collaboration Warps",
    "Category:Light Cone Collaboration Warps",
]
DEFAULT_ITEMS = Path(__file__).with_name("aghgc-items.json")
DEFAULT_OUT_DIR = Path(__file__).resolve().parents[1] / "doc" / "staging"
SERVER_OFFSET = "+08:00"


# ---------------------------------------------------------------------------
# HTTP / MediaWiki
# ---------------------------------------------------------------------------

def build_opener(proxy: str | None):
    handlers = []
    if proxy:
        handlers.append(urllib.request.ProxyHandler({"http": proxy, "https": proxy}))
    return urllib.request.build_opener(*handlers)


def api_get(opener, params: dict, retries: int = 4):
    query = {"format": "json", "formatversion": "2", **params}
    url = API + "?" + urllib.parse.urlencode(query)
    last = None
    for attempt in range(1, retries + 1):
        try:
            request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with opener.open(request, timeout=45) as response:
                return json.load(response)
        except (urllib.error.URLError, TimeoutError, RuntimeError, json.JSONDecodeError) as exc:
            last = exc
            if attempt == retries:
                break
            time.sleep(1.2 * attempt)
    raise RuntimeError(f"request failed after {retries} attempts: {last}\n{url}")


def category_members(opener, category: str):
    titles, continuation = set(), {}
    while True:
        data = api_get(opener, {
            "action": "query",
            "list": "categorymembers",
            "cmtitle": category,
            "cmtype": "page",
            "cmlimit": "500",
            **continuation,
        })
        for member in data.get("query", {}).get("categorymembers", []):
            titles.add(member["title"])
        continuation = data.get("continue") or {}
        if not continuation:
            break
    return sorted(titles)


def wikitext_batch(opener, titles):
    if not titles:
        return {}
    data = api_get(opener, {
        "action": "query",
        "prop": "revisions",
        "rvslots": "main",
        "rvprop": "content|ids|timestamp",
        "titles": "|".join(titles[:50]),
    })
    result = {}
    for page in data.get("query", {}).get("pages", []):
        if page.get("missing") or not page.get("revisions"):
            continue
        revision = page["revisions"][0]
        slot = revision.get("slots", {}).get("main")
        if not slot:
            continue
        result[page["title"]] = {
            "text": slot.get("content", ""),
            "revid": revision.get("revid"),
            "timestamp": revision.get("timestamp"),
        }
    return result


# ---------------------------------------------------------------------------
# Wikitext parsing
# ---------------------------------------------------------------------------

def extract_template(text: str, name: str):
    match = re.search(r"\{\{\s*" + re.escape(name) + r"\b", text, re.IGNORECASE)
    if not match:
        return None
    index = match.end()
    depth = 0
    while index < len(text):
        if text.startswith("{{", index):
            depth += 1
            index += 2
        elif text.startswith("}}", index):
            if depth == 0:
                return text[match.start() + 2:index]
            depth -= 1
            index += 2
        else:
            index += 1
    return None


def split_top_level(text: str, separator: str = "|"):
    parts, start, curly, square = [], 0, 0, 0
    index = 0
    while index < len(text):
        if text.startswith("{{", index):
            curly += 1
            index += 2
            continue
        if text.startswith("}}", index):
            curly -= 1
            index += 2
            continue
        if text.startswith("[[", index):
            square += 1
            index += 2
            continue
        if text.startswith("]]", index):
            square -= 1
            index += 2
            continue
        if text[index] == separator and curly == 0 and square == 0:
            parts.append(text[start:index])
            start = index + 1
        index += 1
    parts.append(text[start:])
    return parts


def parse_params(body: str):
    params = {}
    for part in split_top_level(body)[1:]:
        eq = part.find("=")
        if eq < 0:
            continue
        key = part[:eq].strip()
        value = part[eq + 1:].strip()
        if key:
            params[key] = value
    return params


def parse_iso_offset(offset: str | None) -> str:
    if not offset:
        return SERVER_OFFSET
    match = re.match(r"^(?:GMT|UTC)?\s*([+-])\s*(\d{1,2})(?::?(\d{2}))?$", offset.strip(), re.I)
    if not match:
        return SERVER_OFFSET
    sign, hours, minutes = match.group(1), int(match.group(2)), int(match.group(3) or 0)
    return f"{sign}{hours:02d}:{minutes:02d}"


def combine_time(value: str | None, offset: str | None):
    if not value:
        return None
    value = value.strip()
    if value.lower() in {"none", "n/a", "na", "unknown", "-", "tba", "tbd"}:
        return None
    match = re.match(r"^(\d{4}-\d{2}-\d{2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?$", value)
    if not match:
        return value
    return f"{match.group(1)}T{int(match.group(2)):02d}:{match.group(3)}:{match.group(4) or '00'}{parse_iso_offset(offset)}"


def split_names(value: str | None):
    if not value:
        return []
    return [part.strip() for part in value.split(";") if part.strip()]


def normalize_type(raw: str | None):
    if not raw:
        return None
    value = re.sub(r"\s+", " ", raw.strip().lower())
    if "light cone" in value or "lightcone" in value:
        return "lightcone"
    if "character" in value:
        return "character"
    return None


def extract_pool(text: str):
    body = extract_template(text, "Warp Pool")
    result = {key: [] for key in (
        "character_5", "character_4", "lightcone_5", "lightcone_4",
        "featured5", "featured4",
    )}
    if body:
        params = parse_params(body)
        for prefix in ("character", "lightcone"):
            result[prefix + "_5"] = split_names(params.get(prefix + "_5"))
            result[prefix + "_4"] = split_names(params.get(prefix + "_4"))
        result["featured5"] = split_names(params.get("character_5_F")) or split_names(params.get("lightcone_5_F"))
        result["featured4"] = split_names(params.get("character_4_F")) or split_names(params.get("lightcone_4_F"))
    return result


def extract_version(text: str):
    match = re.search(r"Version\s+(\d+\.\d+)", text, re.I)
    return match.group(1) if match else None


def extract_other_languages(text: str):
    body = extract_template(text, "Other Languages")
    if not body:
        return {}
    params = parse_params(body)
    out = {}
    for key in ("en", "zhs", "zh", "ja"):
        value = params.get(key)
        if value:
            value = re.sub(r"<ref.*?</ref>", "", value, flags=re.S | re.I)
            value = re.sub(r"<[^>]+>", "", value)
            out[key] = value.strip()
    return out


def page_name(text: str, title: str):
    match = re.search(r"'''([^']+)'''", text)
    if match:
        return match.group(1).strip()
    return title.split("/")[0]


# ---------------------------------------------------------------------------
# Item codes
# ---------------------------------------------------------------------------

def norm_name(value: str) -> str:
    value = value.lower().replace("★", " ").replace("•", " ").replace("·", " ").replace("・", " ").replace("&", " and ")
    return re.sub(r"[^a-z0-9]+", "", value)


def load_items(path: Path):
    data = json.loads(path.read_text(encoding="utf-8"))
    index = {}
    for item in data["items"]:
        for name in list(item.get("names", {}).values()) + list(item.get("aliases", [])):
            if name:
                index.setdefault((item["kind"], norm_name(name)), item)
    return data["items"], index


def find_item(index, kind: str, name: str):
    key = norm_name(name)
    item = index.get((kind, key))
    if item:
        return item
    without_parens = norm_name(re.sub(r"\([^)]*\)", "", name))
    return index.get((kind, without_parens))


def lightcone_rule(name: str) -> str:
    letters = re.sub(r"[^A-Za-z]", "", name)
    words = len(re.findall(r"[A-Za-z0-9]+", name))
    return letters[:6].lower() + str(words)


def fetch_item_meta(opener, kind: str, names: list[str]):
    """Fetch infobox metadata for names that are not in the local item index."""
    if not names:
        return {}
    titles = sorted(set(names))
    pages = {}
    for i in range(0, len(titles), 50):
        pages.update(wikitext_batch(opener, titles[i:i + 50]))
    out = {}
    for name, page in pages.items():
        text = re.sub(r"<!--.*?-->", "", page["text"], flags=re.S)
        info = extract_template(text, "Character Infobox" if kind == "character" else "Light Cone Infobox")
        params = parse_params(info) if info else {}
        out[name] = {
            "id": params.get("id"),
            "rarity": params.get("rarity"),
            "path": params.get("path"),
            "combatType": params.get("combatType"),
            "page": "https://honkai-star-rail.fandom.com/wiki/" + urllib.parse.quote(name.replace(" ", "_")),
        }
    return out


# ---------------------------------------------------------------------------
# Build version / pool records
# ---------------------------------------------------------------------------

def phase_label(index: int, count: int) -> str:
    if count <= 1:
        return "单期"
    if count == 2:
        return "上半" if index == 0 else "下半"
    return f"第{index + 1}期"


def build_versions(rows, version: str, title: dict):
    starts = sorted({row["time_start"][:10] for row in rows if row.get("time_start")})
    if not starts:
        raise ValueError(f"no time_start rows for version {version}")
    first = {}
    for date in starts:
        first[date] = min(row["time_start"] for row in rows if row["time_start"][:10] == date)
    versions = []
    for i, date in enumerate(starts):
        start = first[date]
        if i + 1 < len(starts):
            end = (dt.datetime.fromisoformat(first[starts[i + 1]]) - dt.timedelta(seconds=1)).isoformat(timespec="seconds")
        else:
            finite = [row["time_end"] for row in rows
                      if row["time_start"][:10] == date and row.get("time_end")]
            end = max(finite) if finite else None
        versions.append({
            "code": f"{version}@{i + 1}",
            "mainVersion": version,
            "session": str(i + 1),
            "start": start,
            "end": end,
            "permanent": end is None,
            "title": title,
            "phaseLabel": phase_label(i, len(starts)),
            "phaseIndex": i + 1,
            "phaseCount": len(starts),
        })
    return versions


def build_pools(rows, version, versions, index, item_meta):
    pools, missing = [], {}
    counters = {}
    for row in sorted(rows, key=lambda x: (x.get("time_start") or "", x.get("type") or "", x.get("page_name") or "")):
        kind = "lightcone" if row["type"] == "lightcone" else "character"
        counters[(version, kind)] = counters.get((version, kind), 0) + 1
        code = f"{'C' if kind == 'character' else 'L'}{version.replace('.', '_')}_{counters[(version, kind)]}"
        start = row["time_start"]
        primary = next((v["code"] for v in versions if v["start"] <= start and (not v["end"] or start <= v["end"])), versions[0]["code"])
        phases = []
        if row.get("time_end"):
            for v in versions:
                if v["start"] < row["time_end"] and (not v["end"] or start < v["end"]):
                    phases.append(v["code"])
        else:
            phases = [primary] + [v["code"] for v in versions if v["start"] >= start and v["code"] != primary]
        raw = {
            "sup": row["featured5"],
            "scommon": row["character_5"] if kind == "character" else row["lightcone_5"],
            "rup": row["featured4"],
            "rcommon": list(dict.fromkeys(row["character_4"] + row["lightcone_4"])),
        }
        resolved = {}
        unresolved = []
        for field, names in raw.items():
            codes = []
            for name in names:
                item = find_item(index, kind if field != "rcommon" else
                                 ("character" if name in row["character_4"] else "lightcone"), name)
                if item:
                    codes.append(item["code"])
                else:
                    unresolved.append({"field": field, "name": name})
                    missing.setdefault((kind, name), {"kind": kind, "name": name})
            resolved[field] = list(dict.fromkeys(codes))
        pools.append({
            "code": code,
            "type": kind,
            "primaryVersion": primary,
            "phases": list(dict.fromkeys(phases)),
            "start": start,
            "end": row.get("time_end"),
            "permanent": not row.get("time_end"),
            "sup": resolved["sup"],
            "scommon": resolved["scommon"],
            "rup": resolved["rup"],
            "rcommon": resolved["rcommon"],
            "name": row["page_name"],
            "source": row["url"],
            "fetchedAt": dt.date.today().isoformat(),
            "raw": raw,
            "unresolved": unresolved,
        })
    # enrich missing item metadata
    missing_items = []
    for (kind, name), item in sorted(missing.items()):
        meta = item_meta.get(name, {})
        suggested = lightcone_rule(name) if kind == "lightcone" else ""
        missing_items.append({
            "kind": kind,
            "name": name,
            "suggestedCode": suggested,
            **meta,
        })
    return pools, missing_items



def split_pools(pools):
    """A Fandom rerun page may group independent single-Up banners; emit one pool per featured."""
    out = []
    for pool in pools:
        sups = pool.get("sup", [])
        if len(sups) > 1:
            raw_sups = pool.get("raw", {}).get("sup", [])
            for i, code in enumerate(sups):
                q = json.loads(json.dumps(pool, ensure_ascii=False))
                q["code"] = pool["code"] + "_" + str(i + 1)
                q["sup"] = [code]
                q.setdefault("raw", {})["sup"] = [raw_sups[i] if i < len(raw_sups) else code]
                out.append(q)
        else:
            out.append(pool)
    return out

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

    parser = argparse.ArgumentParser(description="Crawl Fandom warp pools for AGHGC")
    parser.add_argument("--version", help="future version, e.g. 4.8")
    parser.add_argument("--all", action="store_true", help="emit every version found")
    parser.add_argument("--proxy", default=os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy"))
    parser.add_argument("--items", default=str(DEFAULT_ITEMS))
    parser.add_argument("--out-dir", default=str(DEFAULT_OUT_DIR))
    parser.add_argument("--strict", action="store_true", help="fail if any item code is unresolved")
    parser.add_argument("--no-missing-meta", action="store_true", help="skip infobox fetch for missing items")
    args = parser.parse_args()

    if not args.version and not args.all:
        parser.error("use --version 4.8 or --all")

    opener = build_opener(args.proxy)
    items, index = load_items(Path(args.items))
    print(f"[items] {len(items)} local items, {len(index)} name keys")
    print(f"[net] proxy={args.proxy or 'direct'}")

    titles = set()
    for category in CATEGORIES:
        found = category_members(opener, category)
        print(f"[category] {category}: {len(found)}")
        titles.update(found)

    rows, errors = [], []
    titles = sorted(titles)
    for i in range(0, len(titles), 50):
        pages = wikitext_batch(opener, titles[i:i + 50])
        for title in titles[i:i + 50]:
            page = pages.get(title)
            if not page:
                errors.append({"title": title, "error": "missing wikitext"})
                continue
            text = re.sub(r"<!--.*?-->", "", page["text"], flags=re.S)
            warp = extract_template(text, "Warp")
            if warp is None:
                errors.append({"title": title, "error": "no {{Warp}}"})
                continue
            params = parse_params(warp)
            raw_type = (params.get("type") or "").strip()
            kind = normalize_type(raw_type)
            if kind is None:
                errors.append({"title": title, "error": f"unknown type {raw_type!r}"})
                continue
            version = (params.get("version") or extract_version(text) or "").strip() or None
            row = {
                "title": title,
                "page_name": params.get("name") or page_name(text, title),
                "type": kind,
                "type_raw": raw_type,
                "version": version,
                "time_start": combine_time(params.get("time_start"), params.get("time_start_offset")),
                "time_end": combine_time(params.get("time_end"), params.get("time_end_offset") or params.get("time_start_offset")),
                "url": "https://honkai-star-rail.fandom.com/wiki/" + urllib.parse.quote(title.replace(" ", "_")),
                "revid": page.get("revid"),
            }
            pool = extract_pool(text)
            row.update(pool)
            if not row["time_start"]:
                errors.append({"title": title, "error": "no time_start"})
                continue
            rows.append(row)
        time.sleep(0.15)

    versions = sorted({row["version"] for row in rows if row["version"]})
    if args.version and args.version not in versions:
        print(f"[error] version {args.version} not found. available: {', '.join(versions)}")
        return 1
    targets = [args.version] if args.version else versions

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    for target in targets:
        subset = [row for row in rows if row["version"] == target]
        if not subset:
            print(f"[warn] no rows for {target}")
            continue
        # Version title from Version/<x> (falls back to the version code).
        version_title = {"en": f"Version {target}", "zh-CN": f"Version {target}", "jp": f"Version {target}"}
        try:
            page = wikitext_batch(opener, [f"Version/{target}"]).get(f"Version/{target}")
            if page:
                info = extract_template(page["text"], "Version Infobox")
                if info:
                    title_en = parse_params(info).get("title")
                    if title_en:
                        version_title["en"] = title_en
                langs = extract_other_languages(page["text"])
                if langs.get("zhs"):
                    version_title["zh-CN"] = langs["zhs"]
                if langs.get("ja"):
                    version_title["jp"] = langs["ja"]
        except Exception as exc:
            print(f"[warn] version title: {exc}")
        v_records = build_versions(subset, target, version_title)
        pools, missing_items = build_pools(subset, target, v_records, index, {})
        pools = split_pools(pools)
        if missing_items and not args.no_missing_meta:
            character_names, lightcone_names = set(), set()
            for row in subset:
                if row["type"] == "character":
                    character_names.update(row.get("featured5", []) + row.get("featured4", []))
                else:
                    lightcone_names.update(row.get("featured5", []) + row.get("featured4", []))
                character_names.update(row.get("character_5", []) + row.get("character_4", []))
                lightcone_names.update(row.get("lightcone_5", []) + row.get("lightcone_4", []))
            for item in missing_items:
                kind = item["kind"]
                names = character_names if kind == "character" else lightcone_names
                if item["name"] not in names:
                    continue
                meta = fetch_item_meta(opener, kind, [item["name"]])
                item.update(meta.get(item["name"], {}))
        if missing_items and args.strict:
            print(f"[error] {len(missing_items)} unresolved items; add codes to {args.items}")
            for item in missing_items:
                print("  ", item)
            return 2

        payload = {
            "generatedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
            "source": API,
            "version": target,
            "versions": v_records,
            "pools": pools,
            "missing_items": missing_items,
            "warnings": [],
        }
        raw_payload = {
            "generatedAt": payload["generatedAt"],
            "version": target,
            "count": len(subset),
            "rows": subset,
            "errors": errors,
        }
        raw_path = out_dir / f"fandom-warps-{target}.json"
        json_path = out_dir / f"canonical-{target}.json"
        md_path = out_dir / f"canonical-{target}.md"
        raw_path.write_text(json.dumps(raw_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        json_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

        lines = [
            f"# AGHGC {target} 抓取结果",
            "",
            f"- 版本标题：{version_title.get('en', '')}",
            f"- 阶段：{len(v_records)}",
            f"- 池：{len(pools)}",
            f"- 未匹配物品：{len(missing_items)}",
            "",
            "| code | 类型 | 阶段 | 开始 | 结束 | Up | Rcommon |",
            "|---|---|---|---|---|---|---:|",
        ]
        for p in pools:
            up = " / ".join(p["raw"]["sup"])
            lines.append(f'| `{p["code"]}` | {p["type"]} | {p["primaryVersion"]} | {p["start"]} | {p["end"] or "Permanent"} | {up} | {len(p["rcommon"])} |')
        if missing_items:
            lines += ["", "## 未匹配物品", "", "| 类型 | 名称 | 建议 code | 页面 |", "|---|---|---|---|"]
            for item in missing_items:
                lines.append(f'| {item["kind"]} | {item["name"]} | `{item.get("suggestedCode") or "待确认"}` | {item.get("page", "")} |')
        md_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
        print(f"[done] {target}: {len(pools)} pools, {len(missing_items)} missing")
        print(f"  {raw_path}")
        print(f"  {json_path}")
        print(f"  {md_path}")
    if errors:
        print(f"[warn] {len(errors)} page errors; see raw JSON")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
