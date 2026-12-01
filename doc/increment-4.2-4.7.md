# AGHGC 4.2–4.7 增量草稿

> 2026-12-01 更新：本文件是 4.2–4.7 的增量记录，现已被 `js/canonical-data.js` 的全量历史池取代；旧 `database.js` 内联池数据已移除。复刻卡池组已拆为独立单 Up 池，当前总池数为 300。

- 生成时间：2026-12-01T10:54:22.529395+00:00
- 来源：`doc/staging/fandom-warps.json`（Fandom MediaWiki API）
- 卡池：**52** 个；版期：**13** 个；未收录项：**21** 个
- 角色 code：已确认 **10**，待确认 **0**；光锥：按规则推导 **11** 个（无重复）
- 本文件保留为增量记录；相关数据已在 2026-12-01 写入 `js/database.js` / `js/version.js`。

## 1. 需要确认的内部 code

> 角色 code 为 4 字母自定义习惯；光锥按“前 6 个字母 + 全名单词总数”推导（7 字符）。
> 角色 10 个均已确认；光锥 11 个已按规则填入，可与现有 86 个 code 对照。

| 类型 | 星级 | 名称 | 命途 | 属性 | Fandom ID | 建议 code | 确认 code | 备注 |
|---|---:|---|---|---|---:|---|---|---|
| 角色 | 5★ | Aeon ★ Aha | Elation | Quantum | 1511 | `aaha` | `aaha` | 4.7 新角色；Aeon 形态 |
| 角色 | 5★ | Aventurine • Waveflair | Elation | Quantum | 1513 | `avew` | `avew` | Aventurine 变体 |
| 角色 | 5★ | Evanescia | Elation | Physical | 1505 | `evan` | `evan` | database.js 中已有注释掉的 evan 占位 |
| 角色 | 5★ | Gilgamesh | Destruction | Lightning | 1509 | `gilg` | `gilg` | Fate 联动 |
| 角色 | 5★ | Himeko • Nova | Erudition | Fire | 1510 | `himn` | `himn` | Himeko 变体 |
| 角色 | 5★ | Mortenax Blade | Nihility | Fire | 1507 | `mbla` | `mbla` | Blade 变体 |
| 角色 | 5★ | Pearl | Elation | Ice | 1503 | `pear` | `pear` |  |
| 角色 | 5★ | Rin Tohsaka | Erudition | Quantum | 1508 | `toor` | `toor` | Fate 联动 |
| 角色 | 5★ | Robin • Summeretto | Remembrance | Wind | 1512 | `robs` | `robs` | Robin 变体 |
| 角色 | 5★ | Silver Wolf LV.999 | Elation | Imaginary | 1506 | `swlv` | `swlv` | Silver Wolf 变体 |
| 光锥 | 5★ | A Star That Lights the Night | Erudition | — | 23060 | `astart6` | `astart6` |  |
| 光锥 | 5★ | Colors for Tomorrow | Elation | — | 23055 | `colors3` | `colors3` |  |
| 光锥 | 5★ | Flickering Stars | Erudition | — | 23061 | `flicke2` | `flicke2` |  |
| 光锥 | 5★ | I Am As You Behold | Destruction | — | 23062 | `iamasy5` | `iamasy5` |  |
| 光锥 | 5★ | Reforged in Hellfire | Nihility | — | 23059 | `reforg3` | `reforg3` | 与已有 reforg2 不同，注意区分 |
| 光锥 | 5★ | Rise and Sing | Remembrance | — | 23063 | `risean3` | `risean3` |  |
| 光锥 | 5★ | Summer Rides the Surf | Elation | — | 23064 | `summer4` | `summer4` |  |
| 光锥 | 5★ | Until the Flowers Bloom Again | Elation | — | 23058 | `untilt5` | `untilt5` |  |
| 光锥 | 5★ | Upon the First Echo of "Aha" | Elation | — | 23065 | `uponth6` | `uponth6` |  |
| 光锥 | 5★ | Welcome to the Cosmic City | Elation | — | 23057 | `welcom5` | `welcom5` |  |
| 光锥 | 4★ | A Little Getaway | Elation | — | 21066 | `alittl3` | `alittl3` | 4★ 常驻/活动池 |

## 2. 版期与阶段

| versionInfo | 版本 | 阶段 | 开始 | 结束 | 永久 | 卡池数 |
|---|---:|---:|---|---|---|---:|
| `4.2@1` | 4.2 | 1 | 2026-04-22T11:00:00+08:00 | 2026-05-13T11:59:59+08:00 |  | 4 |
| `4.2@2` | 4.2 | 2 | 2026-05-13T12:00:00+08:00 | 2026-06-01T03:59:59+08:00 |  | 4 |
| `4.3@1` | 4.3 | 1 | 2026-06-01T11:00:00+08:00 | 2026-06-24T11:59:59+08:00 |  | 4 |
| `4.3@2` | 4.3 | 2 | 2026-06-24T12:00:00+08:00 | 2026-07-14T15:00:00+08:00 |  | 4 |
| `4.4@1` | 4.4 | 1 | 2026-07-15T11:00:00+08:00 | 2026-08-05T11:59:59+08:00 |  | 4 |
| `4.4@2` | 4.4 | 2 | 2026-08-05T12:00:00+08:00 | 2026-08-25T15:00:00+08:00 |  | 4 |
| `4.4@C` | 4.4 | C | 2026-07-24T12:00:00+08:00 | — | 是 | 4 |
| `4.5@1` | 4.5 | 1 | 2026-08-26T11:00:00+08:00 | 2026-09-12T11:59:59+08:00 |  | 4 |
| `4.5@2` | 4.5 | 2 | 2026-09-12T12:00:00+08:00 | 2026-09-28T03:59:59+08:00 |  | 4 |
| `4.6@1` | 4.6 | 1 | 2026-09-28T11:00:00+08:00 | 2026-10-21T11:59:59+08:00 |  | 4 |
| `4.6@2` | 4.6 | 2 | 2026-10-21T12:00:00+08:00 | 2026-11-10T15:00:00+08:00 |  | 4 |
| `4.7@1` | 4.7 | 1 | 2026-11-11T11:00:00+08:00 | 2026-12-02T11:59:59+08:00 |  | 4 |
| `4.7@2` | 4.7 | 2 | 2026-12-02T12:00:00+08:00 | 2026-12-22T15:00:00+08:00 |  | 4 |

> `4.4@C` 是 4.4 联动卡池（2026-07-24 起，无结束日期），可仿照 `3.4@A` 使用 `SPECIAL_VERSIONS`。

## 3. 增量卡池

### 4.2

| code | versionInfo | 开始 | 结束 | 类型 | 5★（code） | 4★（code） | 覆盖阶段 |
|---|---|---|---|---|---|---|---|
| `L4_2_1` | `4.2@1` | 2026-04-22T11:00:00+08:00 | 2026-05-13T11:59:00+08:00 | lightcone | Welcome to the Cosmic City `welcom5` | Poised to Bloom `poised3`, Indelible Promise `indeli2`, Eyes of the Prey `eyesof4` | 4.2@1 |
| `L4_2_2` | `4.2@1` | 2026-04-22T11:00:00+08:00 | 2026-05-13T11:59:00+08:00 | lightcone | Never Forget Her Flame `neverf4`, Make Farewells More Beautiful `makefa4`, Whereabouts Should Dreams Rest `wherea4` | Poised to Bloom `poised3`, Indelible Promise `indeli2`, Eyes of the Prey `eyesof4` | 4.2@1 |
| `C4_2_1` | `4.2@1` | 2026-04-22T11:00:00+08:00 | 2026-05-13T11:59:00+08:00 | character | Silver Wolf LV.999 `swlv` | Gallagher `gall`, Xueyi `xuey`, Hook `hook` | 4.2@1 |
| `C4_2_2` | `4.2@1` | 2026-04-22T11:00:00+08:00 | 2026-05-13T11:59:00+08:00 | character | The Dahlia `dahl`, Castorice `cast`, Firefly `fire` | Gallagher `gall`, Xueyi `xuey`, Hook `hook` | 4.2@1 |
| `L4_2_3` | `4.2@2` | 2026-05-13T12:00:00+08:00 | 2026-06-01T03:59:59+08:00 | lightcone | Until the Flowers Bloom Again `untilt5` | Swordplay `swordp1`, Memories of the Past `memori4`, Shared Feeling `shared2` | 4.2@2 |
| `L4_2_4` | `4.2@2` | 2026-05-13T12:00:00+08:00 | 2026-06-01T03:59:59+08:00 | lightcone | If Time Were a Flower `iftime5`, A Grounded Ascent `agroun3`, I Venture Forth to Hunt `iventu5` | Swordplay `swordp1`, Memories of the Past `memori4`, Shared Feeling `shared2` | 4.2@2 |
| `C4_2_3` | `4.2@2` | 2026-05-13T12:00:00+08:00 | 2026-06-01T03:59:59+08:00 | character | Tribbie `trib`, Sunday `sund`, Feixiao `fxia` | Guinaifen `guin`, Lynx `lynx`, Sushang `ssha` | 4.2@2 |
| `C4_2_4` | `4.2@2` | 2026-05-13T12:00:00+08:00 | 2026-06-01T03:59:59+08:00 | character | Evanescia `evan` | Guinaifen `guin`, Sushang `ssha`, Lynx `lynx` | 4.2@2 |

### 4.3

| code | versionInfo | 开始 | 结束 | 类型 | 5★（code） | 4★（code） | 覆盖阶段 |
|---|---|---|---|---|---|---|---|
| `L4_3_1` | `4.3@1` | 2026-06-01T11:00:00+08:00 | 2026-06-24T11:59:00+08:00 | lightcone | Reforged in Hellfire `reforg3` | Good Night and Sleep Well `goodni5`, Day One of My New Life `dayone6`, The Moles Welcome You `themol4` | 4.3@1 |
| `L4_3_2` | `4.3@1` | 2026-06-01T11:00:00+08:00 | 2026-06-24T11:59:00+08:00 | lightcone | When She Decided to See `whensh5` | Good Night and Sleep Well `goodni5`, Day One of My New Life `dayone6`, The Moles Welcome You `themol4` | 4.3@1 |
| `C4_3_1` | `4.3@1` | 2026-06-01T11:00:00+08:00 | 2026-06-24T11:59:00+08:00 | character | Yao Guang `ygua` | Sampo `samp`, Luka `luka`, Tingyun `tyun` | 4.3@1 |
| `C4_3_2` | `4.3@1` | 2026-06-01T11:00:00+08:00 | 2026-06-24T11:59:00+08:00 | character | Mortenax Blade `mbla` | Sampo `samp`, Luka `luka`, Tingyun `tyun` | 4.3@1 |
| `L4_3_3` | `4.3@2` | 2026-06-24T12:00:00+08:00 | 2026-07-14T15:00:00+08:00 | lightcone | This Love, Forever `thislo3` | A Secret Vow `asecre3`, Subscribe for More! `subscr3`, Dance! Dance! Dance! `danced3` | 4.3@2 |
| `L4_3_4` | `4.3@2` | 2026-06-24T12:00:00+08:00 | 2026-07-14T15:00:00+08:00 | lightcone | Thus Burns the Dawn `thusbu4` | A Secret Vow `asecre3`, Subscribe for More! `subscr3`, Dance! Dance! Dance! `danced3` | 4.3@2 |
| `C4_3_3` | `4.3@2` | 2026-06-24T12:00:00+08:00 | 2026-07-14T15:00:00+08:00 | character | Cyrene `cyre` | Arlan `arla`, March 7th (Preservation) `marP`, Yukong `ykon` | 4.3@2 |
| `C4_3_4` | `4.3@2` | 2026-06-24T12:00:00+08:00 | 2026-07-14T15:00:00+08:00 | character | Phainon `phai` | Arlan `arla`, March 7th (Preservation) `marP`, Yukong `ykon` | 4.3@2 |

### 4.4

| code | versionInfo | 开始 | 结束 | 类型 | 5★（code） | 4★（code） | 覆盖阶段 |
|---|---|---|---|---|---|---|---|
| `C4_4_1` | `4.4@1` | 2026-07-15T11:00:00+08:00 | 2026-08-25T15:00:00+08:00 | character | Himeko • Nova `himn` | Moze `moze`, Hanya `hany`, Serval `serv` | 4.4@1, 4.4@2 |
| `C4_4_2` | `4.4@2` | 2026-07-15T11:00:00+08:00 | 2026-08-25T15:00:00+08:00 | character | Himeko • Nova `himn` | Moze `moze`, Hanya `hany`, Serval `serv` | 4.4@1, 4.4@2 |
| `L4_4_1` | `4.4@1` | 2026-07-15T11:00:00+08:00 | 2026-08-25T15:00:00+08:00 | lightcone | A Star That Lights the Night `astart6` | After the Charmony Fall `aftert4`, Under the Blue Sky `undert4`, The Birth of the Self `thebir5` | 4.4@1, 4.4@2 |
| `L4_4_2` | `4.4@2` | 2026-07-15T11:00:00+08:00 | 2026-08-25T15:00:00+08:00 | lightcone | A Star That Lights the Night `astart6` | After the Charmony Fall `aftert4`, Under the Blue Sky `undert4`, The Birth of the Self `thebir5` | 4.4@1, 4.4@2 |
| `L4_4_3` | `4.4@1` | 2026-07-15T11:00:00+08:00 | 2026-08-05T11:59:00+08:00 | lightcone | Dazzled by a Flowery World `dazzle5`, Though Worlds Apart `though3`, To Evernight's Stars `toever3` | After the Charmony Fall `aftert4`, Under the Blue Sky `undert4`, The Birth of the Self `thebir5` | 4.4@1 |
| `C4_4_3` | `4.4@1` | 2026-07-15T11:00:00+08:00 | 2026-08-05T11:59:00+08:00 | character | Sparxie `spax`, Dan Heng • Permansor Terrae `dhpt`, Evernight `ever` | Moze `moze`, Hanya `hany`, Serval `serv` | 4.4@1 |
| `L4_4_4` | `4.4@C` | 2026-07-24T12:00:00+08:00 | — | lightcone | I Am As You Behold `iamasy5` | — | 4.4@C |
| `L4_4_5` | `4.4@C` | 2026-07-24T12:00:00+08:00 | — | lightcone | Flickering Stars `flicke2` | — | 4.4@C |
| `C4_4_4` | `4.4@C` | 2026-07-24T12:00:00+08:00 | — | character | Gilgamesh `gilg` | — | 4.4@C |
| `C4_4_5` | `4.4@C` | 2026-07-24T12:00:00+08:00 | — | character | Rin Tohsaka `toor` | — | 4.4@C |
| `L4_4_6` | `4.4@2` | 2026-08-05T12:00:00+08:00 | 2026-08-25T15:00:00+08:00 | lightcone | Epoch Etched in Golden Blood `epoche5`, Life Should Be Cast to Flames `lifesh6`, Inherently Unjust Destiny `inhere3` | After the Charmony Fall `aftert4`, Under the Blue Sky `undert4`, The Birth of the Self `thebir5` | 4.4@2 |
| `C4_4_6` | `4.4@2` | 2026-08-05T12:00:00+08:00 | 2026-08-25T15:00:00+08:00 | character | Cerydra `cery`, Anaxa `anax`, Aventurine `aven` | Moze `moze`, Hanya `hany`, Serval `serv` | 4.4@2 |

### 4.5

| code | versionInfo | 开始 | 结束 | 类型 | 5★（code） | 4★（code） | 覆盖阶段 |
|---|---|---|---|---|---|---|---|
| `C4_5_1` | `4.5@1` | 2026-08-26T11:00:00+08:00 | 2026-09-12T11:59:00+08:00 | character | Hyacine `hyac` | Dan Heng `dhen`, Qingque `qque`, Gallagher `gall` | 4.5@1 |
| `L4_5_1` | `4.5@1` | 2026-08-26T11:00:00+08:00 | 2026-09-12T11:59:00+08:00 | lightcone | Rise and Sing `risean3` | Dream's Montage `dreams2`, Geniuses' Greetings `geniusg`, A Little Getaway `alittl3` | 4.5@1 |
| `L4_5_2` | `4.5@1` | 2026-08-26T11:00:00+08:00 | 2026-09-12T11:59:00+08:00 | lightcone | Long May Rainbows Adorn the Sky `longma6` | Dream's Montage `dreams2`, Geniuses' Greetings `geniusg`, A Little Getaway `alittl3` | 4.5@1 |
| `C4_5_2` | `4.5@1` | 2026-08-26T11:00:00+08:00 | 2026-09-12T11:59:00+08:00 | character | Robin • Summeretto `robs` | Dan Heng `dhen`, Qingque `qque`, Gallagher `gall` | 4.5@1 |
| `C4_5_3` | `4.5@2` | 2026-09-12T12:00:00+08:00 | 2026-09-28T03:59:59+08:00 | character | Ashveil `ashv` | Sampo `samp`, Hook `hook`, Guinaifen `guin` | 4.5@2 |
| `L4_5_3` | `4.5@2` | 2026-09-12T12:00:00+08:00 | 2026-09-28T03:59:59+08:00 | lightcone | Summer Rides the Surf `summer4` | Only Silence Remains `onlysi3`, Perfect Timing `perfec2`, The Story's Next Page `thesto4` | 4.5@2 |
| `L4_5_4` | `4.5@2` | 2026-09-12T12:00:00+08:00 | 2026-09-28T03:59:59+08:00 | lightcone | The Finale of a Lie `thefin5` | Only Silence Remains `onlysi3`, Perfect Timing `perfec2`, The Story's Next Page `thesto4` | 4.5@2 |
| `C4_5_4` | `4.5@2` | 2026-09-12T12:00:00+08:00 | 2026-09-28T03:59:59+08:00 | character | Aventurine • Waveflair `avew` | Sampo `samp`, Hook `hook`, Guinaifen `guin` | 4.5@2 |

### 4.6

| code | versionInfo | 开始 | 结束 | 类型 | 5★（code） | 4★（code） | 覆盖阶段 |
|---|---|---|---|---|---|---|---|
| `C4_6_1` | `4.6@1` | 2026-09-28T11:00:00+08:00 | 2026-11-10T15:00:00+08:00 | character | Pearl `pear` | Qingque `qque`, Xueyi `xuey`, Misha `mish` | 4.6@1, 4.6@2 |
| `C4_6_2` | `4.6@2` | 2026-09-28T11:00:00+08:00 | 2026-11-10T15:00:00+08:00 | character | Pearl `pear` | Qingque `qque`, Xueyi `xuey`, Misha `mish` | 4.6@1, 4.6@2 |
| `L4_6_1` | `4.6@1` | 2026-09-28T11:00:00+08:00 | 2026-11-10T15:00:00+08:00 | lightcone | Colors for Tomorrow `colors3` | Post-Op Conversation `postop2`, Planetary Rendezvous `planet2`, Boundless Choreo `boundl2` | 4.6@1, 4.6@2 |
| `L4_6_2` | `4.6@2` | 2026-09-28T11:00:00+08:00 | 2026-11-10T15:00:00+08:00 | lightcone | Colors for Tomorrow `colors3` | Post-Op Conversation `postop2`, Planetary Rendezvous `planet2`, Boundless Choreo `boundl2` | 4.6@1, 4.6@2 |
| `L4_6_3` | `4.6@1` | 2026-09-28T11:00:00+08:00 | 2026-10-21T11:59:59+08:00 | lightcone | Until the Flowers Bloom Again `untilt5` | Post-Op Conversation `postop2`, Planetary Rendezvous `planet2`, Boundless Choreo `boundl2` | 4.6@1 |
| `C4_6_3` | `4.6@1` | 2026-09-28T11:00:00+08:00 | 2026-10-21T11:59:59+08:00 | character | Evanescia `evan` | Qingque `qque`, Xueyi `xuey`, Misha `mish` | 4.6@1 |
| `L4_6_4` | `4.6@2` | 2026-10-21T12:00:00+08:00 | 2026-11-10T14:59:59+08:00 | lightcone | Reforged in Hellfire `reforg3` | Post-Op Conversation `postop2`, Planetary Rendezvous `planet2`, Boundless Choreo `boundl2` | 4.6@2 |
| `C4_6_4` | `4.6@2` | 2026-10-21T12:00:00+08:00 | 2026-11-10T14:59:59+08:00 | character | Mortenax Blade `mbla` | Qingque `qque`, Xueyi `xuey`, Misha `mish` | 4.6@2 |

### 4.7

| code | versionInfo | 开始 | 结束 | 类型 | 5★（code） | 4★（code） | 覆盖阶段 |
|---|---|---|---|---|---|---|---|
| `C4_7_1` | `4.7@1` | 2026-11-11T11:00:00+08:00 | 2026-12-22T15:00:00+08:00 | character | Aeon ★ Aha `aaha` | Asta `asta`, Lynx `lynx`, Yukong `ykon` | 4.7@1, 4.7@2 |
| `C4_7_2` | `4.7@2` | 2026-11-11T11:00:00+08:00 | 2026-12-22T15:00:00+08:00 | character | Aeon ★ Aha `aaha` | Asta `asta`, Lynx `lynx`, Yukong `ykon` | 4.7@1, 4.7@2 |
| `L4_7_1` | `4.7@1` | 2026-11-11T11:00:00+08:00 | 2026-12-22T15:00:00+08:00 | lightcone | Upon the First Echo of "Aha" `uponth6` | Trend of the Universal Market `trendo5`, Geniuses' Repose `geniusr`, Shadowed by Night `shadow3` | 4.7@1, 4.7@2 |
| `L4_7_2` | `4.7@2` | 2026-11-11T11:00:00+08:00 | 2026-12-22T15:00:00+08:00 | lightcone | Upon the First Echo of "Aha" `uponth6` | Trend of the Universal Market `trendo5`, Geniuses' Repose `geniusr`, Shadowed by Night `shadow3` | 4.7@1, 4.7@2 |
| `L4_7_3` | `4.7@1` | 2026-11-11T11:00:00+08:00 | 2026-12-02T11:59:00+08:00 | lightcone | Welcome to the Cosmic City `welcom5`, Dazzled by a Flowery World `dazzle5`, When She Decided to See `whensh5` | Trend of the Universal Market `trendo5`, Geniuses' Repose `geniusr`, Shadowed by Night `shadow3` | 4.7@1 |
| `C4_7_3` | `4.7@1` | 2026-11-11T11:00:00+08:00 | 2026-12-02T11:59:00+08:00 | character | Silver Wolf LV.999 `swlv`, Sparxie `spax`, Yao Guang `ygua` | Asta `asta`, Lynx `lynx`, Yukong `ykon` | 4.7@1 |
| `L4_7_4` | `4.7@2` | 2026-12-02T12:00:00+08:00 | 2026-12-22T15:00:00+08:00 | lightcone | Along the Passing Shore `alongt4`, Brighter Than the Sun `bright4`, Before Dawn `before2` | Trend of the Universal Market `trendo5`, Geniuses' Repose `geniusr`, Shadowed by Night `shadow3` | 4.7@2 |
| `C4_7_4` | `4.7@2` | 2026-12-02T12:00:00+08:00 | 2026-12-22T15:00:00+08:00 | character | Acheron `ache`, Dan Heng • Imbibitor Lunae `dhil`, Jing Yuan `jyua` | Asta `asta`, Lynx `lynx`, Yukong `ykon` | 4.7@2 |

## 4. 说明

- `?` 不再出现；所有 code 已确认或按光锥规则推导。
- 光锥 11 个均按“前 6 个字母 + 单词数”得到 7 字符 code，与现有 86 个光锥 code 无冲突；若未来出现同码，按 `geniusr` 的方式加区分字母。
- `standard5`/`standard4` 来自 `{{Warp Pool}}` 的常驻池名单；角色池 Scommon 需要从 13 个常驻 5★ 中选 7 个，不能直接照搬。
- 角色 `character_5` 列表里包含部分限定 5★，**不能直接当 Scommon**；Scommon 需单独按标准池快照选 7 个。光锥 `lightcone_5` 的 7 项可直接作为标准光锥参考。
- 确认表另见 [code-confirmation.csv](staging/code-confirmation.csv)。
- 现有名称已映射到 AGHGC code；若某条映射不符合你的命名习惯，也在确认表中改。
- 已写入 `database.js` / `version.js`，未 commit/push。
