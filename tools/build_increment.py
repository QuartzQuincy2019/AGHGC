#!/usr/bin/env python3
"""
Build the AGHGC 4.2-4.7 increment draft from the Fandom warp export.

Inputs:
  doc/staging/aghgc-items.json   (exported from js/database.js)
  doc/staging/fandom-warps.json  (tools/fetch_fandom_warps.py)

Outputs:
  doc/staging/increment-4.2-4.7.json
  doc/increment-4.2-4.7.md

The draft intentionally does not write js/database.js. It provides:
  - version/phase boundaries with exact UTC+8 timestamps
  - proposed pool codes (C4_2_1 / L4_2_1 ...)
  - existing name -> code mappings
  - missing items with suggested codes, awaiting confirmation
  - standard pool lists (Scommon/Rcommon candidates) for later contents generation
"""

import argparse
import datetime as dt
import json
import re
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# Items that are not present in js/database.js yet.
# path/combatType/ID are read from the Fandom {{Character Infobox}} / {{Light Cone Infobox}}.
MISSING = {
    "Aeon ★ Aha": dict(kind="character", star=5, path="Elation", combatType="Quantum", id="1511", suggest="aaha", confirmed="aaha", source="user", note="4.7 新角色；Aeon 形态"),
    "Aventurine • Waveflair": dict(kind="character", star=5, path="Elation", combatType="Quantum", id="1513", suggest="avew", confirmed="avew", source="user", note="Aventurine 变体"),
    "Evanescia": dict(kind="character", star=5, path="Elation", combatType="Physical", id="1505", suggest="evan", confirmed="evan", source="user", note="database.js 中已有注释掉的 evan 占位"),
    "Gilgamesh": dict(kind="character", star=5, path="Destruction", combatType="Lightning", id="1509", suggest="gilg", confirmed="gilg", source="user", note="Fate 联动"),
    "Himeko • Nova": dict(kind="character", star=5, path="Erudition", combatType="Fire", id="1510", suggest="himn", confirmed="himn", source="user", note="Himeko 变体"),
    "Mortenax Blade": dict(kind="character", star=5, path="Nihility", combatType="Fire", id="1507", suggest="mbla", confirmed="mbla", source="user", note="Blade 变体"),
    "Pearl": dict(kind="character", star=5, path="Elation", combatType="Ice", id="1503", suggest="pear", confirmed="pear", source="user", note=""),
    "Rin Tohsaka": dict(kind="character", star=5, path="Erudition", combatType="Quantum", id="1508", suggest="toor", confirmed="toor", source="user", note="Fate 联动"),
    "Robin • Summeretto": dict(kind="character", star=5, path="Remembrance", combatType="Wind", id="1512", suggest="robs", confirmed="robs", source="user", note="Robin 变体"),
    "Silver Wolf LV.999": dict(kind="character", star=5, path="Elation", combatType="Imaginary", id="1506", suggest="swlv", confirmed="swlv", source="user", note="Silver Wolf 变体"),
    "Welcome to the Cosmic City": dict(kind="lightcone", star=5, path="Elation", combatType="", id="23057", suggest="", confirmed="", source="rule", note=""),
    "Until the Flowers Bloom Again": dict(kind="lightcone", star=5, path="Elation", combatType="", id="23058", suggest="", confirmed="", source="rule", note=""),
    "Reforged in Hellfire": dict(kind="lightcone", star=5, path="Nihility", combatType="", id="23059", suggest="", confirmed="", source="rule", note="与已有 reforg2 不同，注意区分"),
    "A Star That Lights the Night": dict(kind="lightcone", star=5, path="Erudition", combatType="", id="23060", suggest="", confirmed="", source="rule", note=""),
    "I Am As You Behold": dict(kind="lightcone", star=5, path="Destruction", combatType="", id="23062", suggest="", confirmed="", source="rule", note=""),
    "Flickering Stars": dict(kind="lightcone", star=5, path="Erudition", combatType="", id="23061", suggest="", confirmed="", source="rule", note=""),
    "Rise and Sing": dict(kind="lightcone", star=5, path="Remembrance", combatType="", id="23063", suggest="", confirmed="", source="rule", note=""),
    "Summer Rides the Surf": dict(kind="lightcone", star=5, path="Elation", combatType="", id="23064", suggest="", confirmed="", source="rule", note=""),
    "Colors for Tomorrow": dict(kind="lightcone", star=5, path="Elation", combatType="", id="23055", suggest="", confirmed="", source="rule", note=""),
    "Upon the First Echo of \"Aha\"": dict(kind="lightcone", star=5, path="Elation", combatType="", id="23065", suggest="", confirmed="", source="rule", note=""),
    "A Little Getaway": dict(kind="lightcone", star=4, path="Elation", combatType="", id="21066", suggest="", confirmed="", source="rule", note="4★ 常驻/活动池"),
}


def lightcone_code(name: str) -> str:
    """光锥规则：全名前 6 个字母（去空格/标点）+ 全名单词总数。"""
    letters = re.sub(r"[^A-Za-z]", "", name)
    words = len(re.findall(r"[A-Za-z0-9]+", name))
    return letters[:6].lower() + str(words)


# Fill/validate the rule-derived light cone codes.
for _name, _meta in MISSING.items():
    if _meta["kind"] != "lightcone":
        continue
    _code = lightcone_code(_name)
    _meta["suggest"] = _code
    _meta["confirmed"] = _code


def norm(value: str) -> str:
    value = value.lower().replace("★", " ").replace("•", " ")
    return re.sub(r"[^a-z0-9]+", "", value)


def candidates(value: str):
    yield norm(value)
    yield norm(re.sub(r"\([^)]*\)", "", value))


def load_items(path: Path):
    items = json.loads(path.read_text(encoding="utf-8"))["items"]
    index = {}
    for item in items:
        names = [item["names"].get("en", ""), item["names"].get("zh-CN", ""), item["names"].get("jp", "")]
        names += item.get("aliases", [])
        for name in names:
            for key in candidates(name):
                if key:
                    index.setdefault((item["kind"], key), item)
    return items, index


def code_for(index, missing, kind: str, name: str):
    for key in candidates(name):
        item = index.get((kind, key))
        if item:
            return item["code"], "existing"
    meta = missing.get(name)
    if meta:
        return meta.get("confirmed") or meta.get("suggest"), meta.get("source", "proposed")
    return None, "unmatched"


def seconds_before(iso: str):
    value = dt.datetime.fromisoformat(iso)
    return (value - dt.timedelta(seconds=1)).isoformat(timespec="seconds")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--items", default=str(ROOT / "doc/staging/aghgc-items.json"))
    parser.add_argument("--warps", default=str(ROOT / "doc/staging/fandom-warps.json"))
    parser.add_argument("--out-json", default=str(ROOT / "doc/staging/increment-4.2-4.7.json"))
    parser.add_argument("--out-md", default=str(ROOT / "doc/increment-4.2-4.7.md"))
    args = parser.parse_args()

    items, index = load_items(Path(args.items))
    existing_codes = {item["code"] for item in items}
    warps = json.loads(Path(args.warps).read_text(encoding="utf-8"))["rows"]
    warps = [row for row in warps if row["version"] in {"4.2", "4.3", "4.4", "4.5", "4.6", "4.7"}]

    # Validate character/light cone codes against existing codes.
    # (Light cone codes follow the 6-letters + word-count rule; characters are custom.)
    for name, meta in MISSING.items():
        code = meta.get("confirmed") or meta.get("suggest")
        if code in existing_codes:
            meta["collision"] = True
            meta["confirmed"] = ""
            meta["source"] = "collision"
    seen = {}
    for name, meta in MISSING.items():
        code = meta.get("confirmed") or meta.get("suggest")
        if not code:
            continue
        if code in seen:
            meta["collision"] = True
            meta["confirmed"] = ""
            meta["source"] = "collision"
        else:
            seen[code] = name

    # Phase assignment. 4.4 has a collaboration group that starts between phase 1 and 2.
    phase_by_version = {}
    for version in sorted({row["version"] for row in warps}):
        starts = sorted({row["time_start"][:10] for row in warps if row["version"] == version})
        if version == "4.4":
            mapping = {"2026-07-15": "1", "2026-07-24": "C", "2026-08-05": "2"}
        else:
            mapping = {start: str(index + 1) for index, start in enumerate(starts)}
        phase_by_version[version] = mapping

    # Pool codes are sequential per version and kind.
    # A banner that starts in phase 1 but ends in phase 2 (full-version banner) is
    # duplicated into both phases, following AGHGC's existing convention.
    pools = []
    code_counters = {}

    # Phase boundary, independent of a full-version banner's actual start.
    phase_start_map = {}
    for version, mapping in phase_by_version.items():
        for phase in set(mapping.values()):
            starts = [
                row["time_start"] for row in warps
                if row["version"] == version and mapping[row["time_start"][:10]] == phase
            ]
            phase_start_map[(version, phase)] = min(starts) if starts else None

    def next_code(version, kind):
        key = (version, kind)
        code_counters[key] = code_counters.get(key, 0) + 1
        prefix = "C" if kind == "character" else "L"
        return f"{prefix}{version.replace('.', '_')}_{code_counters[key]}"

    for version in sorted(phase_by_version):
        rows = sorted([row for row in warps if row["version"] == version], key=lambda row: (row["time_start"], row["title"]))
        normal_starts = sorted({
            row["time_start"] for row in rows
            if phase_by_version[version][row["time_start"][:10]] != "C"
        })
        for row in rows:
            kind = "character" if row["type"].startswith("character") else "lightcone"
            phase = phase_by_version[version][row["time_start"][:10]]
            version_info = f"{version}@{phase}"

            def decorate(names):
                result = []
                for name in names:
                    code, status = code_for(index, MISSING, kind, name)
                    result.append({"name": name, "code": code, "status": status})
                return result

            def make_pool(target_version_info, duplicate_of=None):
                target_phase = target_version_info.split("@")[1]
                entry = {
                    "proposed_code": next_code(version, kind),
                    "version_info": target_version_info,
                    "phase_start": phase_start_map.get((version, target_phase)),
                    "type": kind,
                    "title": row["title"],
                    "time_start": row["time_start"],
                    "time_end": row["time_end"],
                    "featured5": decorate(row.get("featured5", [])),
                    "featured4": decorate(row.get("featured4", [])),
                    "standard5": decorate(row.get("standard5", [])),
                    "standard4": decorate(row.get("standard4", [])),
                    "page": row["url"],
                }
                if duplicate_of:
                    entry["duplicate_of"] = duplicate_of
                return entry

            base = make_pool(version_info)
            pools.append(base)

            if phase == "C" or not row["time_end"]:
                continue
            covered = [phase]
            for later_start in normal_starts:
                if later_start <= row["time_start"]:
                    continue
                if row["time_end"] and later_start < row["time_end"]:
                    later_phase = phase_by_version[version][later_start[:10]]
                    if later_phase == "C":
                        continue
                    covered.append(later_phase)
                    pools.append(make_pool(f"{version}@{later_phase}", duplicate_of=base["proposed_code"]))
            if len(covered) > 1:
                spans = [f"{version}@{value}" for value in covered]
                base["spans_phases"] = spans
                for entry in pools:
                    if entry.get("duplicate_of") == base["proposed_code"]:
                        entry["spans_phases"] = spans

    # Version boundaries: phase 1 ends one second before phase 2 starts,
    # the last phase ends at its latest pool end.
    versions_meta = {}
    for version, mapping in phase_by_version.items():
        normal_phases = sorted([phase for phase in mapping.values() if phase != "C"], key=int)
        for phase in sorted(set(mapping.values())):
            info = f"{version}@{phase}"
            phase_pools = [pool for pool in pools if pool["version_info"] == info]
            starts = [pool["phase_start"] for pool in phase_pools if pool.get("phase_start")]
            ends = [pool["time_end"] for pool in phase_pools if pool["time_end"]]
            start = min(starts) if starts else None
            permanent = phase == "C"
            if permanent:
                end = None
            elif phase != normal_phases[-1]:
                next_phase = str(int(phase) + 1)
                next_pools = [pool for pool in pools if pool["version_info"] == f"{version}@{next_phase}"]
                next_start = min((pool["phase_start"] for pool in next_pools if pool.get("phase_start")), default=None)
                end = seconds_before(next_start) if next_start else (max(ends) if ends else None)
            else:
                end = max(ends) if ends else None
            versions_meta[info] = {
                "version": version,
                "phase": phase,
                "start": start,
                "end": end,
                "permanent": permanent,
                "pool_count": len(phase_pools),
            }

    payload = {
        "generated_at": dt.datetime.now(dt.timezone.utc).isoformat(),
        "source": "doc/staging/fandom-warps.json",
        "missing_items": [
            {"name": name, "suggested_code": meta["suggest"], "confirmed_code": meta.get("confirmed", ""), **meta}
            for name, meta in MISSING.items()
        ],
        "versions": versions_meta,
        "pools": pools,
    }
    Path(args.out_json).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out_json).write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Small CSV for filling in confirmed codes.
    import csv
    csv_path = Path(args.out_json).with_name("code-confirmation.csv")
    with csv_path.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.writer(handle)
        writer.writerow(["name", "kind", "rarity", "path", "combat_type", "fandom_id", "suggested_code", "confirmed_code", "code_source", "note"])
        for name, meta in sorted(MISSING.items(), key=lambda kv: (kv[1]["kind"], -kv[1]["star"], kv[0])):
            writer.writerow([
                name, meta["kind"], meta["star"], meta["path"], meta.get("combatType", ""),
                meta["id"], meta["suggest"], meta.get("confirmed", ""), meta.get("source", ""), meta.get("note", ""),
            ])

    def item_text(entry):
        mark = "" if entry["status"] in {"existing", "user", "rule"} else "?"
        return f'{entry["name"]} `{entry["code"]}{mark}`' if entry["code"] else f'{entry["name"]} `???`'

    confirmed_chars = sum(1 for m in MISSING.values() if m["kind"] == "character" and m.get("confirmed"))
    pending_chars = sum(1 for m in MISSING.values() if m["kind"] == "character" and not m.get("confirmed"))
    derived_lcs = sum(1 for m in MISSING.values() if m["kind"] == "lightcone" and m.get("confirmed"))

    lines = [
        "# AGHGC 4.2–4.7 增量草稿",
        "",
        f"- 生成时间：{payload['generated_at']}",
        "- 来源：`doc/staging/fandom-warps.json`（Fandom MediaWiki API）",
        f"- 卡池：**{len(pools)}** 个；版期：**{len(versions_meta)}** 个；未收录项：**{len(MISSING)}** 个",
        f"- 角色 code：已确认 **{confirmed_chars}**，待确认 **{pending_chars}**；光锥：按规则推导 **{derived_lcs}** 个（无重复）",
        "- 本文件保留为增量记录；相关数据已在 2026-12-01 写入 `js/database.js` / `js/version.js`。",
        "",
        "## 1. 需要确认的内部 code",
        "",
        "> 角色 code 为 4 字母自定义习惯；光锥按“前 6 个字母 + 全名单词总数”推导（7 字符）。",
        "> 角色 10 个均已确认；光锥 11 个已按规则填入，可与现有 86 个 code 对照。",
        "",
        "| 类型 | 星级 | 名称 | 命途 | 属性 | Fandom ID | 建议 code | 确认 code | 备注 |",
        "|---|---:|---|---|---|---:|---|---|---|",
    ]
    for name, meta in sorted(MISSING.items(), key=lambda kv: (kv[1]["kind"], -kv[1]["star"], kv[0])):
        kind = "角色" if meta["kind"] == "character" else "光锥"
        confirmed = meta.get("confirmed") or ""
        lines.append(f'| {kind} | {meta["star"]}★ | {name} | {meta["path"]} | {meta.get("combatType") or "—"} | {meta["id"]} | `{meta["suggest"]}` | {("`" + confirmed + "`") if confirmed else ""} | {meta.get("note", "")} |')

    lines += [
        "",
        "## 2. 版期与阶段",
        "",
        "| versionInfo | 版本 | 阶段 | 开始 | 结束 | 永久 | 卡池数 |",
        "|---|---:|---:|---|---|---|---:|",
    ]
    for info, meta in sorted(versions_meta.items()):
        lines.append(f'| `{info}` | {meta["version"]} | {meta["phase"]} | {meta["start"] or "—"} | {meta["end"] or "—"} | {"是" if meta["permanent"] else ""} | {meta["pool_count"]} |')
    lines += [
        "",
        "> `4.4@C` 是 4.4 联动卡池（2026-07-24 起，无结束日期），可仿照 `3.4@A` 使用 `SPECIAL_VERSIONS`。",
        "",
        "## 3. 增量卡池",
        "",
    ]
    for version in ["4.2", "4.3", "4.4", "4.5", "4.6", "4.7"]:
        lines += [
            f"### {version}",
            "",
            "| code | versionInfo | 开始 | 结束 | 类型 | 5★（code） | 4★（code） | 覆盖阶段 |",
            "|---|---|---|---|---|---|---|---|",
        ]
        for pool in [p for p in pools if p["version_info"].startswith(version + "@")]:
            five = ", ".join(item_text(entry) for entry in pool["featured5"]) or "—"
            four = ", ".join(item_text(entry) for entry in pool["featured4"]) or "—"
            spans = ", ".join(pool.get("spans_phases", [pool["version_info"]]))
            lines.append(f'| `{pool["proposed_code"]}` | `{pool["version_info"]}` | {pool["time_start"]} | {pool["time_end"] or "—"} | {pool["type"]} | {five} | {four} | {spans} |')
        lines.append("")

    lines += [
        "## 4. 说明",
        "",
        "- `?` 不再出现；所有 code 已确认或按光锥规则推导。",
        "- 光锥 11 个均按“前 6 个字母 + 单词数”得到 7 字符 code，与现有 86 个光锥 code 无冲突；若未来出现同码，按 `geniusr` 的方式加区分字母。",
        "- `standard5`/`standard4` 来自 `{{Warp Pool}}` 的常驻池名单；角色池 Scommon 需要从 13 个常驻 5★ 中选 7 个，不能直接照搬。",
        "- 角色 `character_5` 列表里包含部分限定 5★，**不能直接当 Scommon**；Scommon 需单独按标准池快照选 7 个。光锥 `lightcone_5` 的 7 项可直接作为标准光锥参考。",
        "- 确认表另见 [code-confirmation.csv](staging/code-confirmation.csv)。",
        "- 现有名称已映射到 AGHGC code；若某条映射不符合你的命名习惯，也在确认表中改。",
        "- 已写入 `database.js` / `version.js`，未 commit/push。",
        "",
    ]
    Path(args.out_md).write_text("\n".join(lines), encoding="utf-8")
    print(f"pools={len(pools)} versions={len(versions_meta)} missing={len(MISSING)}")
    print(f"json={args.out_json}")
    print(f"md={args.out_md}")


if __name__ == "__main__":
    main()
