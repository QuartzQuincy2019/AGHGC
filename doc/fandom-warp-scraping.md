# Fandom 卡池信息抓取可行性

| 项目 | 内容 |
|---|---|
| 日期 | 2026-12-01 |
| 结论 | **technically feasible and already validated**：通过系统代理直连 Fandom API，成功抓取 299 页、236 条实际卡池、0 错误 |
| 访问方式 | 系统代理 `127.0.0.1:18746`（用户浏览器/系统代理）；Python/curl 显式使用该代理即可 |
| 相关文档 | [external-rate-sources.md](external-rate-sources.md)、[known-issues.md](known-issues.md)、[time-support.md](time-support.md) |

## 1. 数据在哪里

不是 `Warp` 机制页，而是以下页面/分类：

| 位置 | 内容 |
|---|---|
| `Warp/List` | 按 Current / Upcoming / Past 分组的卡池总表，含版本、类型、起止日期 |
| `Category:Character Event Warps` | 全部角色活动跃迁页面 |
| `Category:Light Cone Event Warps` | 全部光锥活动跃迁页面 |
| 各卡池页，如 `Earth Hurled, Ether Curled/2024-07-31` | 单次卡池：版本、起止时间、5★/4★ Up、卡池说明 |
| `Template:Warp` | 卡池页统一模板，字段含 `name`、`type`、`duration`、`time_start`、`time_end`、`time_start_offset`、`time_end_offset`、`preceding`、`succeeding` 等 |
| `Template:Warp Pool` | 卡池页的 `Item Pool` 表：`character_5_F`、`character_4_F`、`lightcone_5_F`、`lightcone_4_F` 直接给出 Up 名单，无需逐页渲染 HTML |
| `Template:Warps by Category Table` | 用 DPL 从分类中抽取 `{Warp}:image,name,time_start,time_end` 生成表格 |

卡池页标题带日期后缀（`名称/YYYY-MM-DD`），同一卡池的复刻是不同页面；分类成员覆盖全部记录。第三方 [hsr-build.com 的 Banner History](https://hsr-build.com/banners/history) 明确写着数据来自 Fandom wiki 的 warp record（CC BY-SA），截至 2026-11 统计为 117 个角色活动 + 116 个光锥活动，说明该数据已被完整转载过。

## 2. 推荐抓取方式：MediaWiki API，而不是 HTML 爬虫

每个 Fandom wiki 都有标准 MediaWiki Action API：

```
https://honkai-star-rail.fandom.com/api.php
```

### 2.1 取分类成员

```
GET /api.php?action=query&list=categorymembers
    &cmtitle=Category:Character Event Warps
    &cmlimit=500&format=json&formatversion=2
```

`cmlimit` 最大 500；返回 `query.categorymembers[].title`。光锥分类同理。

### 2.2 批量取 wikitext

```
GET /api.php?action=query&prop=revisions
    &rvslots=main&rvprop=content
    &titles=页面A|页面B|...
    &format=json&formatversion=2
```

普通用户一次最多 50 个标题（bot 可 500）。250 个页面约 5~6 次请求即可取完。

### 2.3 解析 `{{Warp}}`

用 `mwparserfromhell`（Python）或等价库：

```python
import mwparserfromhell as mw

def parse_warp(text):
    code = mw.parse(text)
    for tpl in code.filter_templates():
        if tpl.name.strip() != "Warp":
            continue
        get = lambda k: str(tpl.get(k).value).strip() if tpl.has(k) else None
        return {
            "name": get("name"),
            "type": get("type"),
            "duration": get("duration"),
            "time_start": get("time_start"),
            "time_start_offset": get("time_start_offset"),
            "time_end": get("time_end"),
            "time_end_offset": get("time_end_offset"),
            "time_known": get("time_known"),
        }
```

`time_start` / `time_end` 通常形如 `2024-07-31 11:00:00`，配合 `GMT+8` 偏移；页面渲染时可能显示为 `2024-07-31 11:00:00 GMT+8`。

### 2.4 取 Up 角色/光锥

`{{Warp}}` 不含 Up 名单，需要解析页面正文：

- 正文有 `Drop Rate Boost: 5✦ Character` / `Drop Rate Boost: 4✦ Characters`（光锥页为 Light Cone）小节；
- 也可解析 `Item Pool` 表中 “Promoted or Featured with a Drop-Rate Boost” 行；
- 建议对每个页面调用 `action=parse&page=...&prop=text`，用 BeautifulSoup/lxml 解析渲染后的表格，避免手写 wikitext 正则。

### 2.5 索引与校验

- 用 `action=parse&page=Warp/List&prop=text` 取总表，作为完整性校验（数量、版本、日期）。
- `Warp/List` 含 Upcoming（例如 4.7 的 2026-12 卡池），可能来自官方公告或爆料；入库前必须用官方公告复核。
- `Template:Warps by Category Table` 的 DPL 输出也可作为一次性的“全量索引”，但只含 name/start/end，不含 Up 名单。

## 3. 字段映射到 AGHGC

AGHGC 需要的字段与 Fandom 对应：

| AGHGC | Fandom |
|---|---|
| 卡池代号 `C4_0_1` / `L4_0_1` | 需自行生成（版本 + 期数 + 序号） |
| 版本 / 半版本 `4.0@1` | 页面正文 `Version 4.0` + 起止日期推断 |
| 类型 Character / LightCone | `type` / 分类 |
| 开始、结束日期 | `time_start` / `time_end` + offset |
| 5★ Up | `{{Warp Pool}}` 的 `character_5_F` / `lightcone_5_F` |
| 4★ Up | `{{Warp Pool}}` 的 `character_4_F` / `lightcone_4_F` |
| 复刻 | 同名的多个 `名称/YYYY-MM-DD` 页面 |
| 中文/日文名 | Fandom 英文站不保证；需官方多语言公告或映射表 |

日期要特别小心：AGHGC 目前只存“天”（MJD），Fandom 有精确到分钟的服务器时间；入库时应保留 ISO 时间与 `GMT+8`，再决定是否截断到天。阶段边界常见 `11:00`、`12:00`、`15:00` 等，不能简单按 21 天推算。

## 4. 规模与频率（实测）

- 分类成员：角色活动 169 页（其中 55 页是无日期的总览页）、光锥活动 114 页、角色联动 8 页、光锥联动 8 页；去重后 **299 页**。
- 实际卡池：**236 条**（角色 114、光锥 114、联动各 4）。
- 首抓请求量：4 次分类 + 6 次 wikitext 批量（50 标题/次），共约 10 次 API 请求，几十秒；**不需要逐页 `action=parse`**。
- 增量：按 `revid`/`revision_timestamp` 判断变化，只抓新增/变更页。
- 原始 wikitext 可缓存，便于审计与回滚。

## 5. 合规与授权

- Fandom 文本默认 **CC BY-SA 3.0**（[Fandom Licensing](https://www.fandom.com/licensing)）；转载/改编需署名并相同方式共享。
- 图片通常是游戏素材/fair use，版权属 miHoYo；只抓文本字段风险更低，不要批量搬运图片。
- 使用公开 API 时遵守 MediaWiki API 礼仪：`User-Agent` 标明项目与联系方式、串行/低频、`maxlag=5`、失败退避、不要并发轰炸。
- Fandom 可能有 Cloudflare/机器人防护，普通 HTTP 客户端可能收到 403；必要时用真实 UA/TLS 或 headless 浏览器，但不要绕过访问控制。
- 这是工程与合规评估，不构成法律意见；正式发布前应再次核对 Fandom 当前 ToS/robots。

## 6. 数据质量风险

1. **社区维护**：可能滞后、写错或提前写入未确认卡池；`Warp/List` 已出现未来版本。
2. **多语言缺失**：英文站不保证中文/日文名，AGHGC 的 zh/jp 字段不能直接来自这里。
3. **日期精度**：页面有精确时间，但不同版本边界不一致；需以官方公告为准。
4. **复刻去重**：同名多页面，必须用 `name + start` 唯一键。
5. **4★ 名单不全**：部分页面可能缺 4★ 或只有图片链接，需要校验。
6. **联动/常驻/始发**：类型与分类不只 Character/Light Cone，需单独处理。
7. **泄露信息**：Upcoming 可能来自爆料，不能直接入库为正式数据。

## 7. 代理与实测结果

最初 shell 直连 Fandom 失败（TCP 443 不通、curl 超时），但检查 WinINET 后发现系统代理：

```
ProxyEnable = 1
ProxyServer = 127.0.0.1:18746
```

curl/Python 显式使用该代理后，Fandom API 返回 200：

```
curl --proxy http://127.0.0.1:18746 \
  "https://honkai-star-rail.fandom.com/api.php?action=query&meta=siteinfo&format=json"
```

**实测结果（2026-12-01）**

| 指标 | 结果 |
|---|---:|
| 分类页面总数 | 299 |
| 实际卡池（带日期/时间） | 236 |
| 无日期总览页（已过滤） | 63 |
| 请求错误 | 0 |
| 缺失起止时间 | 0 |
| 缺失 5★/4★ 名单 | 0 |

样例 `A Comedy of Stars/2026-11-11`：

```
time_start = 2026-11-11T11:00:00+08:00
time_end   = 2026-12-22T15:00:00+08:00
type       = Character Event
version    = 4.7
featured5  = ["Aeon ★ Aha"]
featured4  = ["Asta", "Lynx", "Yukong"]
```

已落地脚本：

- [tools/fetch_fandom_warps.py](../tools/fetch_fandom_warps.py)：Python 标准库 + `--proxy` / `HTTPS_PROXY`，输出 `doc/staging/fandom-warps.json`。
- [tools/fandom-warp-export.js](../tools/fandom-warp-export.js)：浏览器控制台版本，作为无代理时的备用。

代理配置不写死在仓库：脚本优先用 `--proxy`，其次 `HTTPS_PROXY`/`https_proxy`；没有代理则直连。

## 8. 建议落地步骤

1. 运行抓取器生成 staging：

   ```
   python tools/fetch_fandom_warps.py \
       --proxy http://127.0.0.1:18746 \
       --out doc/staging/fandom-warps.json
   ```

2. 与官方 HoYoLab 公告、hsr-build 做交叉校验；先只读比对，不改 `database.js`。
3. 建立名称→AGHGC code 映射；把 4.2–4.7 的版本、卡池、角色/光锥补入数据库。
4. 用 `VERSION_TIME_OVERRIDES` / `Pool.time` 写入精确时间；保留 `[date-level]` 作为缺失兜底。
5. 连续跑 2~3 个版本统计差异与漏抓率，再考虑定时任务（本机计划任务、GitHub Actions 或手动触发）。
6. 在 README/页面加 Fandom CC BY-SA 署名；图片仍不批量抓取。

**工作量估计**：抓取原型已可用；数据映射与入库 1~2 天；稳定增量流程再加 1 天。
