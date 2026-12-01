#!/usr/bin/env python3
"""
AGHGC Fandom Warp fetcher
=========================
Reads the Honkai: Star Rail Fandom wiki through the MediaWiki API and writes a
JSON file with one record per warp page.

The wiki page structure (as of 2026-12) provides:
  {{Warp | name=... | type=Character Event | duration=event
         | time_start=2026-11-11 11:00:00 | time_start_offset=GMT+8
         | time_end=2026-12-22 15:00:00 ... }}
  {{Warp Pool | character_5_F=Aeon ★ Aha | character_4_F=Asta; Lynx; Yukong
               | lightcone_5_F=... | lightcone_4_F=... }}

No third-party dependencies; works with the standard library and an HTTP(S)
proxy.

Usage:
  python tools/fetch_fandom_warps.py --proxy http://127.0.0.1:18746 \
      --out doc/staging/fandom-warps.json
  # or set HTTPS_PROXY / https_proxy in the environment and omit --proxy
"""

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

API = "https://honkai-star-rail.fandom.com/api.php"
USER_AGENT = "AGHGC-fandom-fetcher/0.1 (https://github.com/QuartzQuincy2019/AGHGC)"
CATEGORIES = [
    "Category:Character Event Warps",
    "Category:Light Cone Event Warps",
    "Category:Character Collaboration Warps",
    "Category:Light Cone Collaboration Warps",
]
TYPE_MAP = {
    "character event": "character",
    "character event warp": "character",
    "character event warps": "character",
    "light cone event": "lightcone",
    "light cone event warp": "lightcone",
    "light cone event warps": "lightcone",
    "character collaboration": "character_collab",
    "character collaboration warp": "character_collab",
    "character collaboration warps": "character_collab",
    "light cone collaboration": "lightcone_collab",
    "light cone collaboration warp": "lightcone_collab",
    "light cone collaboration warps": "lightcone_collab",
    "standard": "standard",
    "beginner": "beginner",
}


def normalize_type(raw: str | None):
    if not raw:
        return None
    value = re.sub(r"\s+", " ", raw.strip().lower())
    if value in TYPE_MAP:
        return TYPE_MAP[value]
    value = re.sub(r"\s+warps?$", "", value).strip()
    return TYPE_MAP.get(value, value or None)


def build_opener(proxy: str | None):
    handlers = []
    if proxy:
        handlers.append(urllib.request.ProxyHandler({"http": proxy, "https": proxy}))
    return urllib.request.build_opener(*handlers)


def api_get(opener, params: dict, retries: int = 3):
    query = {"format": "json", "formatversion": "2", **params}
    url = API + "?" + urllib.parse.urlencode(query)
    last_error = None
    for attempt in range(1, retries + 1):
        request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        try:
            with opener.open(request, timeout=60) as response:
                data = json.load(response)
            if "error" in data:
                raise RuntimeError(f"API error: {data['error']}")
            return data
        except (urllib.error.URLError, TimeoutError, RuntimeError, json.JSONDecodeError) as exc:
            last_error = exc
            if attempt == retries:
                break
            time.sleep(1.5 * attempt)
    raise RuntimeError(f"request failed after {retries} attempts: {last_error}\n{url}")


def category_members(opener, category: str):
    titles = set()
    continuation = {}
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
    data = api_get(opener, {
        "action": "query",
        "prop": "revisions",
        "rvslots": "main",
        "rvprop": "content|ids|timestamp",
        "titles": "|".join(titles),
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
        return "+08:00"
    offset = offset.strip()
    match = re.match(r"^(?:GMT|UTC)?\s*([+-])\s*(\d{1,2})(?::?(\d{2}))?$", offset, re.I)
    if not match:
        return "+08:00"
    sign, hours, minutes = match.group(1), int(match.group(2)), int(match.group(3) or 0)
    return f"{sign}{hours:02d}:{minutes:02d}"


def combine_time(value: str | None, offset: str | None):
    if not value:
        return None
    value = value.strip()
    if value.lower() in {"none", "n/a", "na", "unknown", "-", "tba", "tbd"}:
        return None
    # 有些页面写 "2026-06-01 3:59:59"（1 位小时），统一补零。
    match = re.match(r"^(\d{4}-\d{2}-\d{2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?$", value)
    if not match:
        return value
    hour = int(match.group(2))
    minute = match.group(3)
    second = match.group(4) or "00"
    return f"{match.group(1)}T{hour:02d}:{minute}:{second}{parse_iso_offset(offset)}"


def split_names(value: str | None):
    if not value:
        return []
    return [part.strip() for part in value.split(";") if part.strip()]


def extract_pool(text: str, kind: str):
    body = extract_template(text, "Warp Pool")
    result = {
        "featured5": [],
        "featured4": [],
        "standard5": [],
        "standard4": [],
        "character_5": [],
        "character_4": [],
        "lightcone_5": [],
        "lightcone_4": [],
    }
    if body:
        params = parse_params(body)
        for prefix in ("character", "lightcone"):
            result[prefix + "_5"] = split_names(params.get(prefix + "_5"))
            result[prefix + "_4"] = split_names(params.get(prefix + "_4"))
        prefix = "lightcone" if kind == "lightcone" else "character"
        result["featured5"] = split_names(params.get(prefix + "_5_F"))
        result["featured4"] = split_names(params.get(prefix + "_4_F"))
        result["standard5"] = result[prefix + "_5"]
        result["standard4"] = result[prefix + "_4"]
    if result["featured5"] or result["featured4"]:
        return result

    # Fallback: parse the "Drop Rate Boost" sections in wikitext.
    for level, target in (("5", result["featured5"]), ("4", result["featured4"])):
        pattern = re.compile(
            r"===\s*Drop Rate Boost:\s*" + level + r".*?===\s*(.*?)(?=\n===|\n==|$)",
            re.IGNORECASE | re.DOTALL,
        )
        section = pattern.search(text)
        if not section:
            continue
        for item in re.findall(r"\{\{\s*(?:Character|Light Cone) Intro\|([^}|]+)", section.group(1), re.I):
            target.append(item.strip())
        for item in re.findall(r"\[\[([^\]|#]+)", section.group(1)):
            target.append(item.strip())
    return result


def extract_version(text: str):
    match = re.search(r"Version\s+(\d+\.\d+)", text, re.IGNORECASE)
    return match.group(1) if match else None


def extract_page_name(text: str, title: str):
    match = re.search(r"'''([^']+)'''", text)
    if match:
        return match.group(1).strip()
    return title.split("/")[0]


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass
    parser = argparse.ArgumentParser()
    parser.add_argument("--proxy", default=os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy"))
    parser.add_argument("--out", default="doc/staging/fandom-warps.json")
    parser.add_argument("--limit", type=int, default=0, help="optional limit for testing")
    args = parser.parse_args()

    opener = build_opener(args.proxy)
    print(f"[fetch] proxy={args.proxy or 'direct'}")

    title_set = set()
    for category in CATEGORIES:
        titles = category_members(opener, category)
        print(f"[fetch] {category}: {len(titles)}")
        title_set.update(titles)
    titles = sorted(title_set)
    if args.limit:
        titles = titles[:args.limit]
    print(f"[fetch] unique pages: {len(titles)}")

    pages = {}
    batch_size = 50
    for index in range(0, len(titles), batch_size):
        batch = titles[index:index + batch_size]
        pages.update(wikitext_batch(opener, batch))
        print(f"[fetch] wikitext {min(index + batch_size, len(titles))}/{len(titles)}")
        time.sleep(0.15)

    rows = []
    overview_pages = []
    errors = []
    for title in titles:
        page = pages.get(title)
        if not page:
            errors.append({"title": title, "error": "missing wikitext"})
            continue
        try:
            text = re.sub(r"<!--.*?-->", "", page["text"], flags=re.DOTALL)
            warp_body = extract_template(text, "Warp")
            if warp_body is None:
                raise ValueError("no {{Warp}} template")
            params = parse_params(warp_body)
            type_raw = (params.get("type") or "").strip()
            kind = "lightcone" if "light cone" in type_raw.lower() else "character"
            pool = extract_pool(text, kind)
            featured5, featured4 = pool["featured5"], pool["featured4"]
            row = {
                "title": title,
                "name": extract_page_name(text, title),
                "page_name": params.get("name") or title.split("/")[0],
                "type_raw": type_raw,
                "type": normalize_type(type_raw),
                "duration": (params.get("duration") or "").strip() or None,
                "version": extract_version(text),
                "time_known": (params.get("time_known") or "").strip() or None,
                "time_start": combine_time(params.get("time_start"), params.get("time_start_offset")),
                "time_end": combine_time(params.get("time_end"), params.get("time_end_offset") or params.get("time_start_offset")),
                "featured5": featured5,
                "featured4": featured4,
                "standard5": pool["standard5"],
                "standard4": pool["standard4"],
                "character_5": pool["character_5"],
                "character_4": pool["character_4"],
                "lightcone_5": pool["lightcone_5"],
                "lightcone_4": pool["lightcone_4"],
                "preceding": [value for key, value in params.items() if key.startswith("preceding") and value],
                "alongside": [value for key, value in params.items() if key.startswith("alongside") and value],
                "revid": page.get("revid"),
                "revision_timestamp": page.get("timestamp"),
                "url": "https://honkai-star-rail.fandom.com/wiki/" + urllib.parse.quote(title.replace(" ", "_")),
            }
            # 带日期后缀或带起止时间的才是实际卡池；否则是“卡池总览”页。
            if re.search(r"/\d{4}-\d{2}-\d{2}$", title) or row["time_start"]:
                rows.append(row)
            else:
                overview_pages.append({"title": title, "type_raw": type_raw})
        except Exception as exc:  # noqa: BLE001 - keep per-page errors in output
            errors.append({"title": title, "error": str(exc)})

    rows.sort(key=lambda item: (item.get("time_start") or "", item.get("title") or ""))
    payload = {
        "generated_at": dt.datetime.now(dt.timezone.utc).isoformat(),
        "source": API,
        "categories": CATEGORIES,
        "count": len(rows),
        "overview_count": len(overview_pages),
        "error_count": len(errors),
        "errors": errors,
        "overview_pages": overview_pages,
        "rows": rows,
    }

    out_path = os.path.abspath(args.out)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as handle:
        json.dump(payload, handle, ensure_ascii=False, indent=2)
        handle.write("\n")

    by_type = {}
    for row in rows:
        by_type[row["type"]] = by_type.get(row["type"], 0) + 1
    missing_times = sum(1 for row in rows if not row["time_start"] or not row["time_end"])
    missing_featured = sum(1 for row in rows if not row["featured5"] and not row["featured4"])
    print(f"[done] rows={len(rows)} errors={len(errors)}")
    print(f"[done] by type: {by_type}")
    print(f"[done] missing time: {missing_times}, missing featured: {missing_featured}")
    print(f"[done] output: {out_path}")
    if rows:
        print("[done] latest rows:")
        for row in rows[-5:]:
            print(f"  {row['time_start']} | {row['type']} | {row['version']} | {row['title']} | "
                  f"5*= {', '.join(row['featured5'])} | 4*= {', '.join(row['featured4'])}")
    if errors:
        print("[warn] first errors:")
        for error in errors[:5]:
            print(f"  {error['title']}: {error['error']}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
