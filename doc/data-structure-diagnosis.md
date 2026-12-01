# AGHGC 数据结构与硬编码诊断

- 诊断日期：2026-12-01
- 范围：`js/database.js`、`js/version.js`、`js/prob.js`、`js/warp.js`、`js/predict.js`、`js/settings.js`、`js/display.js`、`js/M3.js`、`js/plugins/mjd.js`、`js/ige/*`、`AGHGC.html`、`IGE.html`
- 结论：当前数据“能跑”，但依赖大量隐式约定；主要风险不是语法，而是**同一事实有多个真相源**、**消费者只读取数组第一项**、**标准池没有版本快照**。

> 2026-12-01 实施更新：已用 Fandom 236 条实际卡池页面重建 `js/canonical-data.js`；旧 268 条内联池数据、旧版本表和 `VERSION_TIME_OVERRIDES` 已移除。复刻卡池组拆成独立单 Up 后，当前为 **300 池 / 67 版本 / 190 物品**。

## 0. 设计约束（2026-12-01 用户确认）

以下五条作为后续重构的硬约束，优先于本报告此前的“按版本生成”建议：

1. **Rcommon 及所有池内容以实际网页为准**：每个卡池按 Fandom `{{Warp Pool}}` 的 `character_5`、`character_4`、`lightcone_5`、`lightcone_4` 原样保存；不按版本预测、不用全局标准池替代、不假设未来不变。
2. **统一使用 `supCodes`**：多 Up 的消费者必须读取完整数组；卡池/阶段标题用惯常叫法：两期用“上半 / 下半”，同一大版本多于两期用“第 1 期 / 第 2 期 / 第 3 期”。
3. **版本与池采用 `start` / `end` ISO 时间**：不再用 `dateStart + last` 作为主时间源；日期级字段由 ISO 派生。
4. **卡池改为对象**：不再用 `[Sup, Scommon, Rup, Rcommon]` 位置元组；字段显式命名。
5. **全版本卡池最终合并为一条**：用 `phases` / `spans` 表达跨阶段，不在数据库里存两份独立记录。

> 注意：第 1 条意味着“版本快照”不能是预测表，只能是**网页数据缓存**；每个池的 4★/5★ 可用名单允许不同，不能强行统一。

## 0.2 目标数据模型

```js
// 版本：只存 ISO 起止；lastDate 由 end 派生
{
  code: "4.7@1",
  mainVersion: "4.7",
  session: "1",
  start: "2026-11-11T11:00:00+08:00",
  end: "2026-12-02T11:59:59+08:00",
  permanent: false,
  title: { "zh-CN": "此刻，将群星付之一笑", en: "...", jp: "..." }
}

// 卡池：对象 + 完整 available 名单；版本关系由时间重叠派生
{
  code: "C4_7_1",
  type: "character",
  start: "2026-11-11T11:00:00+08:00",
  end: "2026-12-22T15:00:00+08:00",
  sup: ["aaha"],                        // 页面 character_5_F
  scommon: ["arge", "bail", "blad", ...],// 页面 character_5（13 个）
  rup: ["asta", "lynx", "ykon"],        // 页面 character_4_F
  rcommon: [                            // 页面 character_4 + lightcone_4 并集
    "arla", "asta", ..., "alittl3", ...
  ],
  primaryVersionHint: "4.7",            // 仅用于分组展示，不是时间源
  source: "https://honkai-star-rail.fandom.com/wiki/A_Comedy_of_Stars/2026-11-11",
  fetchedAt: "2026-12-01"
}
```

- `supCodes()` 返回 `sup` 的浅拷贝；所有消费者禁止直接 `contents()[0][0]`。
- **不存 `phases` 作为主字段**。版本关系由时间重叠计算：
  ```js
  poolVersionKeys(pool) = versions
    .filter(v => overlaps(pool.start, pool.end, v.start, v.end))
    .map(v => v.code)
  ```
- `phases` 可以作为查询缓存，但必须可重算；不能反过来用 `phases` 决定卡池时间。
- 阶段标题规则：
  - 同一大版本 2 期：第 1 期=`上半`，第 2 期=`下半`；
  - 同一大版本 >2 期：按 `start` 排序为 `第 1 期`、`第 2 期`、`第 3 期`；
  - 例：4.7→上半/下半；4.4→第 1 期（@1）/第 2 期（@C）/第 3 期（@2）；3.4 同理。
- 全版本卡池只存一条；查询某阶段时用时间重叠，而不是 `versionInfo` 归属。

## 0.3 版本与卡池：相关，但不是强耦合

当前实现把 `Pool.versionInfo` 当成必填归属，这是**代码层强耦合**，不是事实。

事实层：

- `{{Warp}}` 页面本身有独立的 `time_start/time_end`；
- `version` 只是页面/公告上的分组标签；
- 同一阶段可以有多条卡池（角色、光锥、复刻）；
- 同一条卡池可以跨多个阶段；
- 卡池可以在阶段中间开始/结束（联动、延期、补档）；
- 因此版本与卡池是**多对多的时间重叠关系**，不是父子关系。

现有数据已经证明：

- `C4_7_1`（A Comedy）11-11 至 12-22，跨 4.7@1/@2；
- `L4_7_1`（Brilliant Fixation）同样跨两阶段；
- `4.4@C` 07-24 开始、永久，起点在 4.4@1 与 @2 之间；
- 6 条全版本卡池被拆成 12 条记录，纯粹是模型导致的复制。

所以正确说法是：

> 版本时间和卡池时间通常对齐，但逻辑上弱相关、多对多；卡池的 `start/end` 是独立事实，版本只是查询/展示分组。

反例一旦出现（联动、跨版本、延期），强耦合模型就必须靠 `@C`、复制记录、特殊键来打补丁；这正是当前 `4.4@C` 和 6 条复制项的来源。

## 0.1 结论摘要

| 优先级 | 问题 | 影响 |
|---|---|---|
| P0 | 4.2–4.4 角色池的 `Rcommon` 含 4.5 才上线的 `alittl3` | 历史卡池内容错误 |
| P0 | 新光锥池 `Rcommon` 只取 `lightcone_4`，漏掉页面 `character_4` | 4.7 Brilliant 应为 22 角色 + 28 光锥，当前只有 28 光锥 |
| P0 | `Scommon` 只表示 10 个常驻 5★，页面 `character_5` 为 13 个 | 少 Argenti / Silver Wolf / Yunli，常驻权重错误 |
| P0 | 多 Up 池只被关键词/IGE/卡池标题读取第一项 | Sparxie、Yao Guang、Dazzled、When She... 搜不到对应池 |
| P0 | 日期级 `detectStage` 与精确级 `detectStageByTime` 在换池日不一致 | M3 日期查询与主页显示冲突 |
| P1 | 时间有 4 个真相源：`dateStart+last`、`VERSION_TIME_OVERRIDES`、`Pool.time`、Fandom 原始数据 | 改一次要改多处，容易漂移 |
| P1 | 全版本卡池用两条独立 `Pool` 复制，没有 `spans` 元数据 | 更新要改两遍，复制项可能不同步 |
| P1 | 特殊版本靠字符串 `splice` 插键，`3.4@A` 又不插 | 键名一改就静默插到数组头部 |
| P1 | 单文件 5000+ 行、208 处内联 4★ 名单、无 schema/校验/来源字段 | 手工维护成本高，错误只能在运行时暴露 |
| P2 | 概率、抽数上限、模拟次数、时区、UI 文案分散硬编码 | 调参/本地化要改多处 |

## 1. 当前结构

数据入口是普通 `<script>` 加载的全局变量，没有模块、构建、后端：

- 角色：`CHARACTER_LIST`，`new Character(...)`，当前 91 条（含占位）。
- 光锥：`LIGHTCONE_LIST`，`new Lightcone(...)`，当前 99 条。
- 卡池：`CHARACTER_EVENT_WARPS`、`LIGHTCONE_EVENT_WARPS`，合并为 `TOTAL_EVENT_WARPS`，当前 268 条。
- 版期：`NORMAL_VERSIONS`、`SPECIAL_VERSIONS`，当前 66 个（含 `4.4@C`）。
- 时间：`Version.dateStart + last` 为主，`VERSION_TIME_OVERRIDES` 补充精确时间，`Pool` 另有可选 `time`。
- 概率：`prob.js` 的 DP 与 `warp.js` 的模拟各自维护一套常数。

这个结构适合“无构建、单页、离线可用”的目标，但把**数据、UI 文案、规则、资源路径**混在了同一层。

## 2. 数据结构缺陷

### D-01 单文件、无 schema、无来源字段

位置：[js/database.js](../js/database.js#L891)、[js/database.js](../js/database.js#L2933)

- `database.js` 当前 5100+ 行，角色、光锥、卡池、常驻名单、别名、阵营、专属光锥全部内联。
- 生产数据里没有 Fandom page id、抓取日期、来源 URL；这些只存在于 `doc/staging/*.json`（且 `doc/` 被 gitignore）。
- 没有 schema 版本号，也没有“数据变更迁移”概念；出问题只能靠 diff 猜。

影响：无法自动审计“这个角色/卡池从哪来、哪天抓的”；新维护者只能读 5000 行 JS。

建议：至少给每个 item/pool 增加 `source`、`fandomId`、`updatedAt` 字段；把数据拆成 `data/items.js`、`data/versions.js`、`data/pools.js`，仍用 `<script>` 加载，不引入构建。

### D-02 `Pool.contents` 是位置元组，语义随类型变化

位置：[js/database.js](../js/database.js#L228-L243)

```js
this.contents = _contents;
kg.itemCode = this.contents()[0][0];
```

`[Sup, Scommon, Rup, Rcommon]` 四个位置没有名字；角色池和光锥池的 `Rcommon` 都来自页面的 `character_4` + `lightcone_4`（4★ 角色 + 4★ 光锥），`Scommon` 则分别是 `character_5` / `lightcone_5`。

影响：

- 调换两项不会报错，只会静默算错；
- 新消费者必须知道“第 2 项必须是 7 个”；
- 无法表达“没有当期 4★”（联动池目前只能给空数组，语义含糊）。

建议：改为对象：

```js
{
  sup: [...],
  scommon: [...],
  rup: [...],
  rcommon: [...],
  spans: ["4.7@1", "4.7@2"],
  source: "..."
}
```

### D-03 多 Up 池的“第一项”假设

位置：

- [js/database.js](../js/database.js#L243)（构造时 `contents()[0][0]`）
- [js/database.js](../js/database.js#L254)（`getInfo` 只显示第一 Up）
- [js/database.js](../js/database.js#L296)（`refreshPoolKeywords` 只取第一 Up）
- [js/database.js](../js/database.js#L5081)（卡池标题 `upName` 只取第一 Up）
- [js/ige/ige.js](../js/ige/ige.js#L26)、[js/ige/ige.js](../js/ige/ige.js#L112)（IGE 频率/详情只匹配第一 Up）
- [js/ige/ige.js](../js/ige/ige.js#L121)（详情只按钮第一 Up）

`contents()[0]` 本身是数组，允许 1–3 个 Up；但上述消费者都按“只有一个”处理。

实测 `C4_7_3`（4.7@1 Indelible Coterie）：

```text
Sup: swlv, spax, ygua
getInfo: Up: Silver Wolf LV.999
caption upName: Silver Wolf LV.999
keywords 只含: swlv, welcom5
```

影响：

- 用 `Sparxie` 或 `Yao Guang` 搜索，找不到 `C4_7_3`；
- IGE 里点 Sparxie/Yao Guang，卡池记录不包含这个池；
- 卡池标题只显示 Silver Wolf，容易误判；
- 光锥池同理：`L4_7_3` 的 `welcom5 / dazzle5 / whensh5` 只有第一个进入关键词和 IGE。

`getVersionSupCharacters` 已改为展开全部 Sup，但其他消费者没有同步，形成“主页全、搜索/IGE 只第一个”的不一致。

建议：增加统一访问器 `pool.supCodes()` / `pool.allFeatured()`，所有消费者改用；禁止直接 `contents()[0][0]`。

### D-04 标准池没有版本快照；全局名单造成时间穿越

位置：

- [js/database.js](../js/database.js#L885-L887)
- [js/database.js](../js/database.js#L891) 起的 208 处内联 `arla/asta...` 名单

旧卡池每条内联一整份 4★ 名单；新卡池（4.2–4.7）共用 `STANDARD_RCOMMON_4`。两种方式混用，且全局名单没有“生效版本”。

实测：

```text
C4_2_1 (4.2@1) 的 Rcommon 包含 alittl3
A Little Getaway 是 4.5 才上线的 4★ 光锥

L4_7_1 (4.7@1 Brilliant Fixation) 的 Rcommon 只有 28 个光锥
页面同时给出 character_4 = 22 个 4★ 角色
实际 Rcommon 应为 character_4 + lightcone_4 = 50 项
```

影响：

- 4.2/4.3/4.4 的角色池错误地包含未来 4★；
- 4.2–4.7 的光锥池漏掉全部 4★ 角色（页面 `character_4` 字段）；
- 旧池与新池的标准池快照不一致；
- 标准池以后新增 4★ 时，必须同时改旧池、`STANDARD_RCOMMON_4`、可能还有 IGE 名单。

建议：

- 每个池按 Fandom 页面的 `character_4` + `lightcone_4` 原样生成 `Rcommon`；不建立“预测性标准池快照”；
- 抓取工具必须同时保存四个 available 字段：`character_5`、`character_4`、`lightcone_5`、`lightcone_4`；
- 删除 208 处内联名单，也删除 `STANDARD_RCOMMON_4` 这种全局替代；
- 网页数据可缓存，但缓存必须带 `source` / `fetchedAt`，且以页面为准。

#### D-04b `Scommon` 也少了 3 个可用 5★

Fandom `{{Warp Pool}}` 文档明确：

- `character_5` = “Available 5-star Characters”；
- `character_4` = “Available 4-star Characters”；
- `lightcone_5` / `lightcone_4` = 对应的 available 光锥。

实测 A Comedy of Stars（4.7）：

```text
character_5 = Argenti; Bailu; Blade; Bronya; Clara; Fu Xuan; Gepard;
              Himeko; Seele; Silver Wolf; Welt; Yanqing; Yunli   （13 个）
included_Scommon = 7
excluded_Scommon = Blade / Fu Xuan / Seele = 3
合计可表示 = 10；Argenti、Silver Wolf、Yunli 不在 UI 列表中
```

影响：

- 4.2–4.7 的“常驻 5★”池少 3 个可选角色；
- `Scommon` 是概率计算的一部分，少 3 个会改变每个常驻 5★ 的权重；
- UI 只能展示 7+3，无法表达 13 个 available；
- 旧版本（<3.2）与 3.2+ 的名单逻辑又不同，硬编码 `excluded_Scommon` 更加脆弱。

建议：

- `Scommon` 也按池保存页面 `character_5`（或 `lightcone_5`），不再用全局 7/3；
- UI 的“星缘相邀”改为从池的 available 列表生成，用户选中集合单独存；
- 如果保留“选 7 个”的玩法，`included/excluded` 必须是 13 个全集的子集，而不是 10 个。

### D-05 时间模型有 4 个真相源

位置：

- [js/version.js](../js/version.js#L12) `VERSION_TIME_OVERRIDES`
- [js/version.js](../js/version.js#L152) `Version(dateStart, last)`
- [js/database.js](../js/database.js#L233) `Pool.time`
- Fandom 原始 `time_start/time_end`

同一个 4.7@1 的结束时间：

- `Version.last=21`，`dateStart=2026-11-11` → `lastDate=2026-12-01`；
- `VERSION_TIME_OVERRIDES` → `2026-12-02 11:59:59`；
- 池 `C4_7_3.time.end` → `2026-12-02 11:59:00`；
- Fandom 原始值 → `2026-12-02 12:00:00` 换池。

实测（2026-12-02 08:00 +08:00）：

```text
日期级 detectStage:       4.7@2
精确级 detectStageByTime: 4.7@1
```

影响：

- M3 的“日期查询”与“日期时间查询”在换池当天上午给出不同答案；
- 主页用精确时间，M3 日期分支用日期级，用户会看到矛盾；
- `KeywordsGenerator` 的日期关键词只到 `lastDate`，12-02 的 4.7@1 池搜不到；
- 池显示 11:59:00，版期倒计时 11:59:59，差 59 秒。

建议：单一时间源。`Version` 和 `Pool` 都只存 `start/end` ISO 字符串；`lastDate` 由 `end` 派生；删除 `last` 和 `VERSION_TIME_OVERRIDES`（或让 override 只作为抓取缓存，不参与运行时）。

### D-06 全版本卡池用两条独立记录复制

位置：`C4_4_1/C4_4_2`、`C4_6_1/C4_6_2`、`C4_7_1/C4_7_2` 等

同一个全版本卡池在两个阶段各有一条 `Pool`，内容重复；数据库里没有 `spansPhases` / `duplicateOf` 字段（这些只在 `doc/staging` JSON 里）。

影响：

- 更新一个卡池要改两条，容易只改一条；
- 两条记录的 `time` 都指向完整区间，但 `versionInfo` 不同；
- IGE 频率、卡池选择器、M3 都可能把同一条卡池算两次或只算一次；
- `Pool` 没有“这是跨阶段卡池”的元数据，消费者无法正确处理。

建议：数据库只存一条 `Pool`，加 `phases: ["4.7@1","4.7@2"]`；运行时按阶段生成视图；或者至少存 `spans`/`duplicateOf`，并在校验脚本里检查两条内容一致。

### D-07 特殊版本手工插键，且永久版没有日期关键词

位置：

- [js/version.js](../js/version.js#L287-L289)
- [js/database.js](../js/database.js#L209-L219)（`KeywordsGenerator` 的日期循环）

```js
OFFICIAL_VERSIONS_KEYS.splice(OFFICIAL_VERSIONS_KEYS.indexOf("4.4@1") + 1, 0, "4.4@C");
```

问题：

- 如果 `"4.4@1"` 被改名/删除，`indexOf` 返回 `-1`，`splice(0,0,...)` 会把 `4.4@C` 插到数组最前面，静默破坏排序；
- `3.4@A` 同样在 `SPECIAL_VERSIONS`，却没有插进 `OFFICIAL_VERSIONS_KEYS`，特殊版本策略不一致；
- `Version.last=0` 表示永久，`lastDate=dateStart-1`；`KeywordsGenerator` 的 `for (i=dateStart; i<=lastDate; i++)` 一次都不执行。

实测：

```text
C4_4_4 的 keywords 不含 2026-07-24、2026-08-01、2026-12-01
```

影响：

- 用日期搜索 4.4 联动池搜不到；
- 特殊版本键位依赖字符串，改版本号时容易静默错位；
- `M3` 的 `OFFICIAL_VERSIONS_KEYS.indexOf` 加减也可能被特殊键影响。

建议：`OFFICIAL_VERSIONS_KEYS` 由数据生成并按日期排序，不手工 splice；永久版在关键词生成时显式处理（例如只加 start，或加 `Permanent` 标签）。

### D-08 code 同时是主键、资源名、显示名和引用键

位置：[js/database.js](../js/database.js#L56-L113) 的 `Character` / `Lightcone` 构造器

- `code` 是角色/光锥唯一标识；
- 图标路径由 code 拼出（`./img/p40/${code}.png`、`./img/lc74/${code}.png`）；
- `exclusiveLc`、池 contents、IGE、别名都引用 code；
- code 长度规则（角色 4、光锥 7）没有构造时校验；
- `characterMap[code]` / `lightconeMap[code]` 重复时静默覆盖；
- `TOTAL_EVENT_WARPS = {...CHARACTER_EVENT_WARPS, ...LIGHTCONE_EVENT_WARPS}` 同 key 时静默覆盖；
- `findItem` 找不到时直接 `throw`，一条坏数据会中断整页。

影响：改 code 等于同时改主键、资源名和所有引用；一个重复 code 或拼写错误只能在运行时炸。

建议：

- 构造时校验 code 长度/唯一性；
- `findItem` 改为返回 `null` + 显式错误面板，不让全页崩；
- 资源路径改为 `assetManifest[code]` 或 `icon` 字段，和 code 解耦；
- `TOTAL_EVENT_WARPS` 合并前检查 key 冲突。

### D-09 `Pool.type` 没有兜底，拼错会变成 undefined

位置：[js/database.js](../js/database.js#L238-L239)

```js
if (_type === 'character') this.type = PoolType.Character;
if (_type === 'lightcone') this.type = PoolType.LightCone;
```

没有 `else` / `throw`。`"charcter"` 这种拼写会得到 `type=undefined`，后面 `selectPool` 把 `CURRENT_POOLTYPE` 设为 `undefined`，概率函数可能走默认分支而不是报错。

建议：构造时 `else throw new Error("Unknown pool type")`；同时校验 `contents` 长度和 `Scommon` 长度。

### D-10 占位项泄漏到生产数据

位置：

- [js/database.js](../js/database.js#L303)、`c000`、`c001`、`marH`
- [js/database.js](../js/database.js#L644)、`l000000`、`NOTAVAI`
- [js/database.js](../js/database.js#L3588)、`NOTAVAI` 占位池
- [js/ige/ige.js](../js/ige/ige.js#L23)、[js/ige/ige.js](../js/ige/ige.js#L168)、[js/ige/ige.js](../js/ige/ige.js#L210)
- [js/ige/ige_sidebar.js](../js/ige/ige_sidebar.js#L99)

占位项和真实数据混在 `CHARACTER_LIST` / `LIGHTCONE_LIST` / `TOTAL_EVENT_WARPS` 里，再靠 IGE/sidebar 的字符串过滤移除：

```js
.toRemoved("c000").toRemoved("c001").toRemoved("marH").toRemoved("l000000")
```

问题：

- 过滤列表分散在多个文件，`ige_sidebar` 只过滤 `c000/c001`，不过滤 `marH`；
- `NOTAVAI` 只被 IGE 过滤，其他消费者仍能看到；
- 占位池 `['NOTAVAI',...]` 仍在 `TOTAL_EVENT_WARPS`，卡池选择器可能显示；
- 新维护者很容易忘记同步过滤。

建议：占位项放到独立的 `PLACEHOLDER_ITEMS`/`TEST_POOLS`，不进入生产数据；或者用 `params.placeholder` 标记，统一在数据层过滤。

### D-11 本地化没有 schema，缺 key 会显示 undefined

位置：

- [js/database.js](../js/database.js#L190)、`lang[LANGUAGE]`
- `fullName[LANGUAGE]`（多处）
- `switchLanguage` 的 en→jp→zh 循环
- [js/settings.js](../js/settings.js#L1) `LANGUAGE = "en"`

问题：

- `fullName` 要求同时有 `zh-CN/en/jp`，但构造时不校验；
- `lang[LANGUAGE].xxx` 缺 key 时是 `undefined`，页面出现空白或 `undefined`；
- 默认语言、循环顺序、`lang` 键都硬编码；
- UI 里中英混排（主页中文标题 + 英文阶段名；M3 中文提示；IGE 中英混排）。

建议：`data/locales/en.js`、`zh-CN.js`、`jp.js` + fallback 链；数据校验检查三个语言键；语言切换顺序从配置读取。

### D-12 版本号解析只支持一位小数

位置：[js/M3.js](../js/M3.js#L3-L4)

```js
const reg_Version = /\d\.\d/g
```

`4.10` 会被解析成 `4.1`；`4.10@1` 的版本查询、日期搜索、M3 加减都会错。当前 4.7 没事，但这是可预见的结构性限制。

建议：改为 `/\d+\.\d+/g`，并同时支持 `4.10@1` 的 durationCode；给版本号加解析测试。

### D-13 共享数组/重复默认值

位置：

- [js/database.js](../js/database.js#L885-L886)：`included_Scommon` 与 `DEFAULT_INCLUDED_SCOMMON` 两份相同数组；
- [js/database.js](../js/database.js#L887)：`STANDARD_RCOMMON_4` 被 26 条新角色池共享；
- 78 处 `included_Scommon` 引用。

目前 `selectPool` 会 `deepClone`，没有发现直接修改共享数组的 bug；但：

- 两份默认值可能漂移；
- 如果未来某个 UI 直接 `push/splice` `included_Scommon`，所有引用它的池都会变；
- `STANDARD_RCOMMON_4` 是“全局快照”，无法按版本变化。

建议：`Object.freeze` 标准数组；默认值只保留一份；池引用快照 id 而不是数组本身。

### D-14 卡池关键词只在加载时生成，和 contents/time 可能脱节

位置：[js/database.js](../js/database.js#L296)、`refreshAllPoolSupCodes`

`Pool` 的关键词在构造时根据 `contents()[0][0]` 和版本日期生成；之后如果运行时修改 contents/time，关键词不会自动更新。

当前数据是静态的，问题不大；但：

- 多 Up 池的关键词只覆盖第一 Up（见 D-03）；
- 永久版日期关键词为空（见 D-07）；
- 语言切换只重算显示名，不重算日期/内容。

建议：关键词生成改为基于完整 `sup` 数组和单一时间源；数据变更后统一重建。

## 3. 硬编码清单

### H-01 概率/保底常数

位置：

- [js/prob.js](../js/prob.js#L11-L12)：`PITY_MAX`、`g`
- [js/prob.js](../js/prob.js#L91)：DP 的 `PITY_MAX`
- [js/warp.js](../js/warp.js#L154)：`0.051`
- [js/warp.js](../js/warp.js#L161)：`calculateSProbability`
- [js/warp.js](../js/warp.js#L203)：`determineUp`

硬编码值包括：

- 角色 0.6%、90 保底、73 软保底、+6%；
- 光锥 0.8%、80 保底、65 软保底、+7%；
- 4★ 5.1%、10 抽保底；
- Up 占比 0.5625 / 0.78125。

`prob.js` 和 `warp.js` 各维护一套；改一个忘另一个，理论概率和模拟会分叉。

建议：`config/rates.js` 单一来源；`prob.js`/`warp.js` 只引用。

### H-02 标准池名单

位置：

- [js/database.js](../js/database.js#L885-L887)
- 旧池 208 处内联 `arla/asta...`

`included_Scommon`、`STANDARD_RCOMMON_4`、旧池内联名单三套并存；新池复用全局名单，造成 D-04 的时间穿越。

建议：每个池保存页面 `character_4` + `lightcone_4` 的实际并集；不再用全局 `STANDARD_RCOMMON_4`，也不再建立预测性 `standardPools` 快照。

### H-03 版本日期/标题/精确时间

位置：

- [js/version.js](../js/version.js#L12)：13 条 override
- [js/version.js](../js/version.js#L152)：66 个 `new Version`
- 52 条 `Pool.time`

同一版本的标题在 @1/@2（以及 @C）重复；日期在 `dateStart+last`、override、池 time 重复。当前 4.7 标题重复 2 次，4.4 重复 3 次。

建议：主版本表 + 阶段表；标题只存主版本；时间只存 `start/end`。

### H-04 角色/光锥元数据

位置：`database.js` 的 91 个 `new Character`、99 个 `new Lightcone`

硬编码：code、星级、命途、属性、三语名、别名、阵营、专属光锥、占位标记。新增角色要同时改角色表、光锥表、池 contents、IGE 分组、图片。

建议：数据文件 + code 引用校验；图片走 manifest；阵营/命途用字符串枚举而非数字。

### H-05 UI 限制与文案

位置：

- [js/display.js](../js/display.js#L63-L75)：`5000`、`50000`、`5000000`、`15`
- [js/settings.js](../js/settings.js#L14-L17)：`PRECISION=5`、`SIMULATION_TIMES=10000`、`MAX_WORKERS=10`
- [js/predict.js](../js/predict.js#L26-L44)：`65`、`500`、`3000`、`6000`
- [js/M3.js](../js/M3.js#L3-L4)：日期/版本正则

这些不是“数据”，但决定了能输入多少抽、模拟多少次、预测多准；分散在 4 个文件。

建议：`config/limits.js`，UI 从配置读。

### H-06 时区固定 UTC+8

位置：[js/plugins/mjd.js](../js/plugins/mjd.js#L35)

```js
const SERVER_UTC_OFFSET_MINUTES = 8 * 60;
```

Fandom 时间也是 GMT+8，所以亚洲服数据正确；但 HSR 有美服/欧服/亚服服务器时间差异。如果 AGHGC 只面向亚服，应在 README/页面明确说明；如果要面向国际服，应允许选择服务器时区。

### H-07 占位 ID 的过滤字符串

位置：

- [js/ige/ige.js](../js/ige/ige.js#L23)
- [js/ige/ige.js](../js/ige/ige.js#L168)
- [js/ige/ige.js](../js/ige/ige.js#L210)
- [js/ige/ige_sidebar.js](../js/ige/ige_sidebar.js#L99)

`c000`、`c001`、`marH`、`l000000`、`NOTAVAI` 是字符串过滤，不是数据标记；每个消费者都可能漏掉一个。

建议：`params.placeholder = true`，统一 `isPlaceholder(item)`；或者从生产数据移除。

### H-08 图片路径由 code 拼出

位置：`Character` / `Lightcone` 构造器

- 角色：`./img/p40/${code}.png`
- 光锥：`./img/lc74/${code}.png`

新 code 没有对应文件时只能靠渲染层 fallback；没有“资源缺失清单”。code 改名会同时改图片名，容易断图。

建议：`icon` 字段或 `assetManifest`；构建/校验时检查缺失资源；保留 `unknown.png` fallback。

### H-09 特殊版本键位

位置：[js/version.js](../js/version.js#L287-L289)

`"4.4@C"` 和 `"4.4@1"` 是字符串字面量；特殊版本靠手工 `splice` 插入。`3.4@A` 没有同样处理，策略不一致。

建议：从 `SPECIAL_VERSIONS` 生成键位，按 `dateStart` 排序插入；不要手写 index。

### H-10 UI/版本/公告硬编码

位置：

- [AGHGC.html](../AGHGC.html#L24)：`v2.5.0`
- `AGHGC.html` 的 IGE 公告日期
- `README.md` 的维护日期
- `IGE.html` 的公告/标题

这些是发布信息，不是运行时数据；但每次更新都要手工改，容易和实际数据不一致。

建议：版本/公告从 `config/release.js` 读取，或在发布流程中统一更新。

## 4. 关键实测证据

### 4.1 换池日：日期级 vs 精确级

```text
时间：2026-12-02T08:00:00+08:00
date-level detectStage:       4.7@2
exact detectStageByTime:      4.7@1
```

原因：4.7@1 的 `last=21`，`dateStart=11-11`，`lastDate=12-01`；精确结束是 12-02 11:59。

### 4.2 多 Up 池只读第一项

```text
C4_7_3 Sup: [swlv, spax, ygua]
Pool.getInfo(): Up: Silver Wolf LV.999
caption.upName: Silver Wolf LV.999
keywords: swlv, welcom5（没有 spax/ygua）
```

`L4_7_3`（Coalesced Truths）同理，只有 `welcom5` 进入关键词/IGE。

### 4.3 历史池包含未来 4★

```text
C4_2_1 (4.2@1) contents()[3] includes alittl3
A Little Getaway 为 4.5 内容
```

### 4.4 永久版没有日期关键词

```text
C4_4_4 keywords 不含 2026-07-24 / 2026-08-01 / 2026-12-01
```

### 4.5 数据体量

```text
new Pool: 268
new Character: 91
new Lightcone: 99
new Version: 66
VERSION_TIME_OVERRIDES: 13
Pool.time: 52
内联 arla/asta 名单: 208
included_Scommon 引用: 78
```

## 5. 建议的修复顺序

### 第一优先级：先修正确性

1. **按实际网页重抓每个池的 available 名单**
   - `character_4` + `lightcone_4` → `Rcommon`；
   - `character_5` / `lightcone_5` → `Scommon`；
   - 4.2–4.4 不包含 4.5 的 `alittl3`；
   - 不建立预测性标准池，不强行统一池间名单。
2. **统一多 Up 访问器**
   - 增加 `pool.supCodes()`；
   - `KeywordsGenerator`、`getInfo`、`refreshAllPoolSupCode`、IGE `switchPage`、`calculateRerun` 全部改用；
   - 卡池标题改成 `A / B / C`。
3. **统一时间源**
   - 版本/池都存 `start/end` ISO；
   - `lastDate` 由 end 派生；
   - M3 日期查询与主页精确查询使用同一模型；
   - 删除或降级 `VERSION_TIME_OVERRIDES`。
4. **修特殊版本**
   - `OFFICIAL_VERSIONS_KEYS` 由数据生成；
   - 永久版关键词显式处理；
   - 增加 `indexOf === -1` 保护。
5. **加最小校验**
   - code 唯一/长度；
   - `Pool.type` 必须命中；
   - `contents` 长度与 `Scommon=7`；
   - `TOTAL_EVENT_WARPS` key 冲突；
   - 所有 code 引用存在。

### 第二优先级：结构重构

1. 把 `database.js` 拆成 `data/items.js`、`data/versions.js`、`data/pools.js`、`data/standards.js`，仍用 `<script>` 加载。
2. 池从元组改为对象；加 `spans`/`duplicateOf`/`source`。
3. 全版本卡池只存一条，运行时按阶段派生。
4. 标准池快照化，池只引用快照 id。
5. 资源 manifest / 占位标记。
6. 语言文件 + fallback。
7. `config/rates.js`、`config/limits.js`、`config/server.js`。

### 第三优先级：工程化

1. `tools/validate-data.js`：
   - 唯一 code、长度、引用、池 contents、Scommon、版本覆盖、时间顺序、多语言 key、图片存在性（可选）。
2. `tools/test-boundaries.js`：
   - 每个换池日的 11:59/12:00；
   - 永久版；
   - 多 Up；
   - 4.10 解析。
3. 发布前跑 `node --check` + 校验 + 无头截图。
4. 数据更新流程：Fandom 抓取 → staging JSON → 生成 data 文件 → 校验 → 人工 review。

## 6. 不建议的做法

- 不要为了“去硬编码”引入构建链/后端：项目目标是无构建静态页；用普通 JS 数据文件即可。
- 不要一次性重写全部 268 个池：先修 P0（Rcommon 时间穿越、多 Up、时间源），再迁移数据格式。
- 不要把概率常数改成可运行时任意输入：会破坏可复现性；配置可以有，但要版本化。

## 7. 结论

AGHGC 当前的核心问题不是“某个数字写错”，而是**数据事实没有单一来源**：

- 标准池：全局常量 + 208 处内联 + 无版本快照；
- 时间：`last` + override + pool.time + Fandom 四套；
- 多 Up：数组允许多个，消费者只读第一个；
- 特殊版本：手工 splice + 永久版关键词缺失；
- code：主键、资源名、引用键三合一，缺校验。

优先修 P0 的五项，能显著降低“数据看起来对、实际搜不到/算错”的风险；之后再拆数据文件、加校验，不需要改变无构建架构。
