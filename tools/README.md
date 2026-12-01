# AGHGC tools

## `crawl_warp_pools.py`

爬取 Fandom 的后续版本卡池，输出 AGHGC 可直接合并的 version / pool 对象。

数据源固定为 Fandom 的 `{{Warp}}` / `{{Warp Pool}}`：

- `Sup` = `featured5`
- `Scommon` = 页面 `character_5`（角色池）或 `lightcone_5`（光锥池）
- `Rup` = `featured4`
- `Rcommon` = 页面 `character_4` + `lightcone_4` 的并集

如果一个 Fandom 页面是复刻卡池组（例如 `Indelible Coterie` 同时列 3 个角色），脚本会把它拆成 **3 个独立的单 Up 池**，每条 `sup` 只保留一个目标。主页面因此显示为独立卡池，而不是三合一池。

不按版本预测标准池，不合并“全版本卡池”以外的重复行；Fandom 每个实际卡池页面一条记录。

### 用法

```bash
# 需要代理时
python tools/crawl_warp_pools.py --version 4.8 \
  --proxy http://127.0.0.1:18746 \
  --out-dir doc/staging

# 使用 HTTPS_PROXY，或者直连
python tools/crawl_warp_pools.py --version 4.8

# 输出全部当前 Fandom 版本
python tools/crawl_warp_pools.py --all --out-dir doc/staging
```

参数：

| 参数 | 说明 |
|---|---|
| `--version 4.8` | 只输出指定版本 |
| `--all` | 输出 Fandom 上所有版本 |
| `--proxy` | HTTP(S) 代理；也可用 `HTTPS_PROXY` |
| `--items` | 本地 item code 索引，默认 `tools/aghgc-items.json` |
| `--out-dir` | 输出目录，默认 `doc/staging` |
| `--strict` | 有未匹配 code 时退出码 2 |
| `--no-missing-meta` | 不为缺失物品抓 Infobox 元数据 |

### 输出

```text
doc/staging/fandom-warps-<version>.json   原始页面行，含四个 available 字段
doc/staging/canonical-<version>.json      可直接合并的 versions / pools / missing_items
doc/staging/canonical-<version>.md        人读摘要
```

`canonical-<version>.json` 的 pool 结构：

```json
{
  "code": "C4_8_1",
  "type": "character",
  "primaryVersion": "4.8@1",
  "phases": ["4.8@1", "4.8@2"],
  "start": "2026-12-23T11:00:00+08:00",
  "end": "2027-02-03T15:00:00+08:00",
  "permanent": false,
  "sup": ["..."],
  "scommon": ["..."],
  "rup": ["..."],
  "rcommon": ["..."],
  "name": "...",
  "source": "https://honkai-star-rail.fandom.com/wiki/...",
  "fetchedAt": "2026-12-01",
  "raw": { "sup": ["..."], "scommon": ["..."], "rup": ["..."], "rcommon": ["..." ] },
  "unresolved": []
}
```

### 新角色 / 新光锥

如果未来角色或光锥不在 `tools/aghgc-items.json`：

- 脚本仍会输出池；
- 该名字进入 `missing_items` / `unresolved`；
- 角色 code 不会自动猜，需人工确认；
- 光锥会给出规则建议（前 6 字母 + 单词数，7 字符）。

把确认后的 code 加入 `tools/aghgc-items.json`，再跑一次：

```json
{
  "kind": "character",
  "code": "xxxx",
  "star": 5,
  "path": 8,
  "combatType": 6,
  "names": { "zh-CN": "...", "en": "...", "jp": "..." },
  "aliases": [],
  "exclusiveLc": "xxxxxxx"
}
```

### 合并到 canonical data

`js/canonical-data.js` 是 AGHGC 的运行时数据源。新版本输出后：

1. 检查 `canonical-<version>.json` 的 `versions` / `pools` / `missing_items`；
2. 把新的 version 和 pool 对象合并进 `CANONICAL_VERSIONS` / `CANONICAL_POOLS`；
3. 保持 pool code 唯一；
4. 跑数据校验：

```bash
node --check js/canonical-data.js
```

如果只做校验、不自动合并，建议保留 `doc/staging/canonical-<version>.json` 作为 review 记录。

### 注意

- Fandom 仍是主源；GachaData 只用于概率/公告校验，HSR Build 的 banner history 本身来自 Fandom。
- Fandom 的 `{{Warp Pool}}` 页面会有 63 个“卡池总览页”没有 `time_start`，脚本会把它们记入原始 `errors`，不影响实际卡池。
- 默认按 `+08:00` 解析；Fandom 页面通常给 `GMT+8`。
- 不要用 `--all` 直接覆盖 `js/canonical-data.js`，先 review 输出。


## Character icons

`crawl_character_icons.py` fills missing `img/p40/<code>.png` files.

- The Fandom `Character` page contains `data-image-name="Character <Name> Icon.png"` for every playable character; the script uses the Fandom API to confirm the file and to read each character's numeric `id`.
- Fandom's static image CDN returned a placeholder for some new files in testing, so the script downloads from HSR Build (`/images/icons/<id>.webp`) and falls back to GachaData (`/assets/img/honkai-star-rail/<id>.png`).
- Output is a 74×74 center-cropped WebP saved with a `.png` extension, matching the existing `img/p40` assets.
- Attribution: see `img/ATTRIBUTION.md`.

```bash
python tools/crawl_character_icons.py --proxy http://127.0.0.1:18746
python tools/crawl_character_icons.py --dry-run
```


## Light Cone icons

`crawl_lightcone_icons.py` fills missing `img/lc74/<code>.png` files.

- Fandom Light Cone page navigation (for example `Colors for Tomorrow`) exposes `data-image-name="Light Cone <Name> Icon.png"` for every Light Cone, including new ones.
- Fandom static image URLs currently return a placeholder in this environment.
- GachaData serves 128×128 Light Cone icons at `/assets/img/honkai-star-rail/ds/light-cones/<id>.webp`; the script resizes them to 74×74 WebP.
- As of 2026-12-01, all missing Light Cone icons were filled. `uponth6` (Upon the First Echo of "Aha", id 23065) was supplied manually as a 74×74 WebP after GachaData still returned 404.

```bash
python tools/crawl_lightcone_icons.py --proxy http://127.0.0.1:18746
python tools/crawl_lightcone_icons.py --dry-run
```
