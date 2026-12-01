# 外部概率资料摘录

| 项目 | 内容 |
|---|---|
| 日期 | 2026-12-01 |
| 目的 | 核对 HSR Warp 的名义概率、综合概率与 56.25%/78.125% 口径 |
| 访问说明 | 本机无法直连 `honkai-star-rail.fandom.com`；Wiki 内容来自搜索引擎快照与相关页面片段，另用 GachaData、GachaGuide 交叉验证。 |

## 1. Fandom：Warp 页面

- URL：<https://honkai-star-rail.fandom.com/wiki/Warp>
- 定位：HSR 的抽卡系统总览，包含 Stellar Warp、Departure Warp、Character Event Warp、Light Cone Event Warp、Collaboration Warp 等。
- 页面结构（据快照）：Warps 定义 → Availability → 各卡池类型 → Rates → Rules（保底、Up、继承）。
- 页面给出的各卡池概率：

| 卡池 | 5★ 基础 | 5★ 含保底 | 4★ 基础 | 4★ 含保底 | 3★ 基础 | 3★ 含保底 |
|---|---:|---:|---:|---:|---:|---:|
| Character Event Warp | 0.6% | 1.6% | 5.1% | 13% | 94.3% | 85.4% |
| Light Cone Event Warp | 0.8% | 1.87% | 6.6% | 14.8% | 92.6% | 83.33% |
| Stellar Warp | 0.6% | 1.6% | 5.1% | 13% | 94.3% | 85.4% |
| Departure Warp | 0.6% | 2.08% | 5.1% | 12.16% | — | — |

- 规则（快照/相关页）：
  - 5★ 保底：角色 90 抽、光锥 80 抽、常驻 90 抽、始发 50 抽。
  - 4★ 保底：每 10 抽至少 4★ 或以上；触发保底时 4★ 概率约 99.4%（角色）/99.2%（光锥），5★ 概率 0.6%/0.8%。
  - 角色活动：5★ 有 50% 为当期 Up；歪了则下一次 5★ 必为 Up；最多 180 抽。
  - 光锥活动：5★ 有 75% 为当期 Up；歪了则下一次必为 Up；最多 160 抽。
  - 4★ 提升：角色池 50%，光锥池 75%；歪了则下一次 4★ 必为 Up。
  - 同类型卡池保底共享并继承；不同类型互相独立。

- **页面局限**：
  - 只给名义 50%/75% 与稀有度综合概率，不写“综合 Up 概率”1.113% / 1.534%，也不解释歪池的 8 项结构。
  - 社区维护，历史版本有出入：2023 年某版本曾写光锥 4★ 6% / 14.5%、3★ 93.3% / 83.65%，与当前 6.6% / 14.8%、92.6% / 83.33% 不同。
  - 不含逐抽概率曲线，soft pity 起点（74/66）也不是官方公布值。

## 2. Fandom：相关页面

- **Light Cone Event Warp**：<https://honkai-star-rail.fandom.com/wiki/Light_Cone_Event_Warp>
  - 5★ 0.8% / 1.87%；4★ 6.6% / 14.8%；3★ 92.6% / 83.33%。
  - 5★ 75% 为当期；4★ 75% 为当期；保底与继承规则同上。
- **Character Collaboration Warp**：<https://honkai-star-rail.fandom.com/wiki/Character_Collaboration_Warp>
  - 5★ 0.6% / 1.6%；4★ 5.1% / 13%；3★ 94.3% / 85.4%。
  - 5★ 50% 为当期；4★ 50% 为当期。
- **Stellar Warp**：<https://honkai-star-rail.fandom.com/wiki/Stellar_Warp>
  - 5★ 0.6% / 1.6%，无 Up；4★ 5.1% / 13%；5★ 90 抽保底。

## 3. 官方口径

- HoYoverse 支持页（角色/光锥保底）：
  - <https://support.hoyoverse.com/hc/en-us/articles/50913710696217-How-does-the-pity-system-work-for-different-banners-and-reruns>
  - <https://support.hoyoverse.com/hc/en-us/articles/50913708153625-How-does-the-guarantee-system-work-for-the-Light-Cone-Event-Warp-and-does-my-pity-carry-over>
  - 角色：90 抽保底，基础 0.600%，综合 1.600%；4★ 10 抽保底。
  - 光锥：80 抽保底，基础 0.800%；75% 为当期，未中则下次必中；4★ 10 抽保底，75% 为当期 4★。
- 游戏内「跃迁详情」（中文）：
  - 5★ 基础 0.600%，综合 1.600%，90 抽保底；4★ 对象基础 5.100%，综合 13.000%；5★ 有 50% 为当期，4★ 有 50% 为当期。
  - 未给出“综合 Up 概率”，也未解释歪池结构。

## 4. 综合 Up 概率与 56.25% / 78.125%

- **GachaData Warp Rates**：<https://gacha-data.com/honkai-star-rail/pull_rates/>
  - Character Event Warp：5★ 0.6% / 1.6%，Featured share 50%，**Featured 5★ per Warp 1.113%**，平均 **89.8** 抽。
  - Light Cone Event Warp：5★ 0.8% / 1.87%，Featured share 75%，**Featured 5★ per Warp 1.534%**，平均 **65.2** 抽。
  - 1/1.113% ≈ 89.85，1/1.534% ≈ 65.19，与表内平均抽数一致。
- **GachaGuide Probability Deep Dive**：<https://gachaguide.com/honkai_star_rail_probabilities_deep_dive>
  - 明确写“50% 是硬币面，56.25% 是综合结果”。
  - 解释：角色池 8 项（7 常驻 + 当期 Up），歪时均匀抽取，`0.5 + 0.5 × 1/8 = 56.25%`；光锥池同理 `0.75 + 0.25 × 1/8 = 78.125%`。
  - 称 1.113% / 1.534% 是同一面板公布的综合 Up 概率；用 56.25%/78.125% 才能复现，名义 50%/75% 会与之矛盾。
  - 附 1500 万抽社区分析作为测量依据。

## 5. 社区统计

- Bilibili《用 1500 万抽暴力破解星穹铁道抽卡系统》（2024-05-02）：<https://www.bilibili.com/video/BV1nt421w7FE/>
  - 大样本统计显示角色 Up 率约 56%，高于面板的 50%。
- 米游社《老米悄悄坦白了池子概率》（2025-04-01）：<https://www.miyoushe.com/bh3/article/63120770>
  - 称官方在“阮梅/罗刹免费送”的说明中确认：歪的 50% 里仍有 1/8 可能抽到 Up，即 56.25%；光锥类似。
- NGA 讨论：<https://ngabbs.com/read.php?tid=45168632>
  - 玩家侧同样给出 `50 + 50/8 = 56.25%` 的解释，并提到期望约 89 抽 1 个限定。

## 6. 与 AGHGC 的对应

- `js/prob.js` 的 `g = 0.5625 / 0.78125` 正是 `p + (1-p)/8`；DP 再叠加“大保底必 Up”，长期 Up 占比为 `1/(2-g)` = 69.57% / 82.05%。
- 换算综合 Up 概率：`1.6% × 69.57% = 1.113%`；`1.87% × 82.05% = 1.534%`，与 GachaData 一致。
- 本程序 1 Up 期望：89.552 / 65.095；GachaData：89.8 / 65.2，差异 <0.3%。
- 结论：**5★ 参数不是校准错误**；此前按名义 50%/75% 得到的 93.446 / 66.764 只是名义模型，不应作为“标准值”。
- 仍需注意：4★ 提升概率也复用了 `g`（官方为 50%/75%），见 `known-issues.md` P-01/P-02。

## 7. 来源可靠性评估

| 来源 | 可信度 | 说明 |
|---|---|---|
| 官方支持页/游戏内详情 | 高（名义概率、保底） | 不公布隐藏池结构，也不公布综合 Up 概率 |
| Fandom Warp/相关页 | 中高（规则、稀有度概率） | 社区维护，版本间有出入；只到名义 50%/75% |
| GachaData | 中高（综合 Up 1.113/1.534） | 第三方数据库，数值与平均抽数自洽 |
| GachaGuide | 中（模型推导） | 明确是拟合/推导，不是官方文本；但与 GachaData、社区统计一致 |
| 1500 万抽统计/社区帖 | 中（测量） | 大样本支持 56%，但非官方；存在选择偏差可能 |

## 8. 尚未解决

- 隐藏池机制目前主要依据“面板综合 Up 概率 + 社区大样本 + 官方说明转述”，尚未拿到 HoYo 官方原文的英文/中文直接链接。
- 4★ 的歪池结构（3 个当期 4★ 如何参与）没有资料，不能把 5★ 的 1/8 直接套到 4★。
- 光锥 8 项池的具体构成（7 常驻光锥 + 1 当期？）需以官方/数据挖掘确认。
