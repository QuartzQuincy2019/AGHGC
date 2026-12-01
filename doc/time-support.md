# 时间支持与 A Comedy of Stars 样例

| 项目 | 内容 |
|---|---|
| 日期 | 2026-12-01 |
| 状态 | 代码已加入时间基础设施；现有历史数据仍为日期级，精确时间待抓取/录入 |
| 默认语言 | 已改为 `en`（[js/settings.js](../js/settings.js#L1)） |
| 涉及文件 | [js/plugins/mjd.js](../js/plugins/mjd.js)、[js/version.js](../js/version.js)、[js/database.js](../js/database.js)、[js/display.js](../js/display.js)、[js/M3.js](../js/M3.js)、[js/ige/ige.js](../js/ige/ige.js)、[AGHGC.html](../AGHGC.html) |

## 1. 已实现

### 默认英文

- `LANGUAGE = "en"`。
- 主页切换循环：`en → jp → zh-CN → en`（[js/database.js](../js/database.js#L4729-L4737)）。
- IGE 切换循环：`en → jp → zh-CN → en`（[js/ige/ige.js](../js/ige/ige.js#L223-L229)）。
- IGE 默认选中项按英文名显示。

### 时间工具（js/plugins/mjd.js）

- `parseDateTimeString(str)`：支持 `YYYY-MM-DD`、`YYYY-MM-DD HH:mm[:ss]`、ISO 8601（`Z` / `±HH:mm`）；无时区时按 UTC+8。
- `formatServerDateTime(date, withSeconds)`：按 UTC+8 输出。
- `formatCountdown(ms)`：输出 `Xd HHh MMm SSs`。
- `dateToMJD` 改为按服务器时区取日期，避免玩家本地时区导致“今天”错位。

### 版本/卡池精确时间

- `VERSION_TIME_OVERRIDES` 已清空；版本精确时间改由 `js/canonical-data.js` 的 `start` / `end` 提供。

```js
var VERSION_TIME_OVERRIDES = {
    "4.7@1": { start: "2026-11-11T11:00:00+08:00", end: "2026-12-02T11:59:59+08:00" },
    "4.7@2": { start: "2026-12-02T12:00:00+08:00", end: "2026-12-22T15:00:00+08:00" },
};
```

- `Duration` 新增 `startDateTime`、`endDateTime`、`hasExactTime`、`startTimeString`、`endTimeString`；未登记时回退为日期级（开始日 00:00、结束日 23:59:59）。
- `VersionManager.detectStageByTime(timestamp, versions)`：按绝对时间判断所属期间。
- `Pool` 新增可选第 5 参 `time = { start, end }`，并暴露 `getStartDateTime()` / `getEndDateTime()` / `getStartTimeString()` / `getEndTimeString()`；未提供时继承版期时间。

### 界面

- 主页新增：
  - 服务器时间（UTC+8），每秒刷新；
  - 当前期间起止时间；
  - 倒计时（`Starts in ...` / `Ends in ...` / `Ended ... ago`）；
  - 无数据时显示 “Data does not cover the current date”，不再抛 `TypeError`。
- IGE 卡池明细显示起止时间与 `[date-level]` 标记；计时器改为按绝对时间计算倒计时。
- 版本查询支持 `YYYY-MM-DD HH:mm[:ss]` 输入，按绝对时刻定位期间并显示剩余时间。

### 兼容

- 现有 `NORMAL_VERSIONS` 未改动，全部先按日期级运行；抓取到 `time_start/time_end` 后只需补 `VERSION_TIME_OVERRIDES`。
- 现有 `Pool` 调用不传第 5 参，行为不变。
- `dateToMJD` 改为 UTC+8 后，服务器日期边界更准确；对跨时区玩家可能表现为“日期变化时间点不同”。

## 2. 页面样例：A Comedy of Stars

来源：
[Fandom A Comedy of Stars/2026-11-11](https://honkai-star-rail.fandom.com/wiki/A_Comedy_of_Stars/2026-11-11)、
[Game8](https://game8.co/games/Honkai-Star-Rail/archives/622497)、
[HoYoLab 4.7 活动跃迁（其二）](https://www.hoyolab.com/article/47618004)、
[HoYoverse 4.7 公告](https://www.hoyoverse.com/en-us/news/167259)。

| 字段 | 值 | 说明 |
|---|---|---|
| title | `A Comedy of Stars/2026-11-11` | 页面标题带日期后缀 |
| name | A Comedy of Stars | 中文「愚戏众星」 |
| type | Character Event Warp | `character` |
| version | 4.7 | 整个 4.7（非标准半版本） |
| start | 2026-11-11T11:00:00+08:00 | Fandom `{{Warp}}` 的 `time_start`（已由 API 确认） |
| end | 2026-12-22T15:00:00+08:00 | Fandom `time_end` + 官方活动跃迁公告 |
| featured 5★ | Aeon ★ Aha（Nihilux），5★，Quantum，Elation | Fandom 页面 Event Details |
| featured 4★ | Asta、Lynx、Yukong | Game8 / HoYoLab |
| signature LC | Upon the First Echo of “Aha” | 独立光锥活动跃迁 |
| 备注 | 该卡池持续整个 4.7，不走标准半版本 | Fandom Notes |

建议的入库对象（**尚未写入 `database.js`**，避免只补 4.7 而缺 4.2–4.6 造成数据不完整）。完整字段样例见 [fixtures/a-comedy-of-stars-2026-11-11.json](fixtures/a-comedy-of-stars-2026-11-11.json)：

```json
{
  "code": "C4_7_1",
  "versionInfo": "4.7@1",
  "type": "character",
  "time": {
    "start": "2026-11-11T11:00:00+08:00",
    "end": "2026-12-02T11:59:59+08:00"
  },
  "featured5": ["aha"],
  "featured4": ["asta", "lynx", "ykon"],
  "note": "A Comedy of Stars spans the whole 4.7 version; duplicate as C4_7_2 for @2 if following AGHGC's half-version convention."
}
```

## 3. 限制与后续

- 1.0–4.7 全部历史池已由 Fandom 页面重建，版本与卡池都带 ISO `start/end`。
- 当前日期（2026-12-01）命中 `4.7@1`；主页显示 `4.7 上半 (4.7@1)`。
- `4.4@C` 联动卡池为永久期限，只登记 start，没有 end。
- 下一步可做：
  1. 用 Fandom API 抓取每个 `{{Warp}}` 的 `time_start/time_end`，补 `VERSION_TIME_OVERRIDES` 或 `Pool.time`；
  2. 决定是否补 4.2–4.6，再接入 4.7；
  3. 把 M3 的提示文本也做成 `lang` 词条（当前仍为中文）。
