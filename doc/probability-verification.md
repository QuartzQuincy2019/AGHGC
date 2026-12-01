# 概率实现验证记录

| 项目 | 内容 |
|---|---|
| 日期 | 2026-12-01 |
| 基线 | `d32bfc4` / `v2.4.14` |
| 环境 | Windows，Node.js v24.16.0 |
| 对象 | [js/prob.js](../js/prob.js)、[js/warp.js](../js/warp.js)、[js/predict.js](../js/predict.js) |
| 关联问题 | [known-issues.md](known-issues.md) 的 P-01 ~ P-05 |

## 1. 方法

- 用 `vm` 依次加载 `js/plugins/mjd.js`、`settings.js`、`lang.js`、`version.js`、`core.js`、`pool.js`、`database.js`、`warp.js`，再加载 `prob.js`。
- 为便于改参数，把 `prob.js` 中的 `0.78125` / `0.5625` 替换为全局 `G_L` / `G_C` 后再执行；正式代码未改动。
- 用独立递归实现同一模型，与 `getOverallProbability` 对比。
- 用 `warp.js` 的 `warpWithInfo` 跑 50 万抽，统计五星与 Up 占比。
- 用快速模拟（不经过 `warpWithInfo`）估算高目标达成率。

## 2. DP 算术正确性

独立递归（相同概率参数与保底状态机）与 DP 的对比：

| 场景 | DP | 独立递归 | 差 |
|---|---:|---:|---:|
| 角色 T=100，目标 1 | 0.679914909473 | 0.679914909473 | 5.55e-16 |
| 角色 T=100，目标 2 | 0.103875525430 | 0.103875525430 | 2.22e-16 |
| 角色 T=200，目标 3 | 0.183796757887 | 0.183796757887 | 1.94e-16 |

期望与概率表一致性（角色，目标 2）：

```
calculateExpectedPulls = 179.104830
Σ(1 - P(≥2 by t))      = 179.104830
差                     = 0.000000
```

结论：**递推与浮点没有问题**；问题在模拟器状态机、计算范围与工程实现。参数模型本身与外部综合概率一致，但缺少文档。

## 3. 模型对比与外部基准

`g` 有两种可能口径：

| 模型 | 单次非保底 5★ 的 Up 概率 | 长期 Up 占比 1/(2-g) | 综合 Up 概率（每抽） | 1 Up 期望 |
|---|---:|---:|---:|---:|
| 名义 50%/75% + 大保底 | 50% / 75% | 66.67% / 80.00% | 1.067% / 1.496% | 93.446 / 66.764 |
| 隐藏池 56.25%/78.125%（当前实现） | 56.25% / 78.125% | 69.57% / 82.05% | 1.113% / 1.534% | 89.552 / 65.095 |
| 外部基准（GachaData） | — | — | 1.113% / 1.534% | 89.8 / 65.2 |

- Fandom Warp 页面只写名义 50%/75%，不写综合 Up 概率；只看该页容易沿用名义模型。
- 5★ 综合概率仍为 1.6% / 1.87%（Fandom、官方跃迁详情一致）。
- GachaGuide 的推导：角色池 8 项（7 常驻 + 1 当期 Up），歪时仍可能抽到 Up，故 `0.5 + 0.5/8 = 56.25%`；光锥 `0.75 + 0.25/8 = 78.125%`。1500 万抽社区统计约 56%。
- GachaData 的 Featured 5★ per Warp 为 1.113% / 1.534%，平均 89.8 / 65.2 抽，与隐藏池模型一致。

结论：当前实现的 5★ 参数与外部综合概率一致，不是偏差；名义模型（93.446 / 66.764）只应作为敏感性对照。此前“偏低 4.2%”的表述作废。

## 4. 模拟器偏差（50 万抽，角色池）

| 指标 | 数值 |
|---|---:|
| 总抽数 | 500,000 |
| 五星数 | 8,029（1.606%） |
| 五星中 Up 占比 | **76.44%** |
| DP 模型长期 Up 占比 | 69.57% |
| 处于四星保底挂起状态的抽数 | 23.32% |
| 落在该状态的五星占全部五星 | 23.32% |

原因见 P-02：`RupSwitch` 被无条件用于任何品质的抽取，五星在四星保底挂起时被强制判为 Up。

## 5. 性能基准

DP 分配 `(T+1) × 90 × 2 × (target+1)`：

| 目标 | T | 单元数 | 耗时 | 堆增量 |
|---:|---:|---:|---:|---:|
| 1 | 500 | 180,360 | 46 ms | 10.1 MB |
| 3 | 500 | 360,720 | 68 ms | 4.0 MB |
| 7 | 1,000 | 1,441,440 | 276 ms | 26.7 MB |
| 20 | 3,000 | 11,343,780 | 2,124 ms | 182.5 MB |

按实测约 16.1 字节/单元外推：

| 目标 | T | 单元数 | 内存 | 时间 |
|---:|---:|---:|---:|---:|
| 65 | 6,000 | 71,280,000 | ≈ 1.15 GB | ≈ 13 s |
| 65 | 12,000 | 142,560,000 | ≈ 2.29 GB | ≈ 26 s+ |

## 6. 高目标触发翻倍

对目标 65、`g=0.5625` 的快速模拟（20,000 次）：

| 抽数 | 达成率 | 达成者平均抽数 |
|---:|---:|---:|
| 6,000 | 69.66% | 5,649 |
| 12,000 | 100.00% | 5,816 |

`predict()` 的条件是 `P < 0.99` 就翻倍，因此 6,000 抽必然进入 12,000 抽分支，对应上表约 2.3 GB 分配。

## 7. 布尔索引崩溃

```js
calculateExpectedPulls(1, new WarpStatus(false, false, 0, 0, 0), PoolType.Character)
```

`WarpStatus.SupSwitch` 为 `false`，`prob.js` 中 `dp[pity][guarantee]` 变成 `dp[pity][false]`（`undefined`），随后访问 `[upCount]`：

```
TypeError: Cannot read properties of undefined (reading '0')
```

`predict()` 传入的是 `Number(0/1)`，所以页面当前未触发；但函数本身不接受普通布尔状态。

## 8. 复现片段

加载并改造 `prob.js`（只替换常量，便于对比）：

```js
const fs = require('fs'), vm = require('vm');
const ctx = { console, navigator: { hardwareConcurrency: 8 }, process };
vm.createContext(ctx);
for (const f of ['js/plugins/mjd.js','js/settings.js','js/lang.js','js/version.js',
                 'js/core.js','js/pool.js','js/database.js','js/warp.js']) {
  vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
}
const prob = fs.readFileSync('js/prob.js', 'utf8')
  .replace(/0\.78125/g, 'G_L').replace(/0\.5625/g, 'G_C');
vm.runInContext('var G_C = 0.5625, G_L = 0.78125;', ctx);
vm.runInContext(prob, ctx, { filename: 'js/prob.js (instrumented)' });

vm.runInContext(`
function st() { return new WarpStatus(false, 0, 0, 0, 0); }
console.log(calculateExpectedPulls(1, st(), PoolType.Character));
`, ctx);
```

独立递归（同模型，角色）：

```js
function refProb(T, q, g) {
  const memo = new Map();
  function f(t, pity, guar, up) {
    if (up >= q) return 1;
    if (t >= T) return 0;
    const key = `${t}|${pity}|${guar}|${up}`;
    if (memo.has(key)) return memo.get(key);
    const p = pity < 73 ? 0.006 : (pity < 89 ? Math.min(0.006 + 0.06 * (pity - 72), 1) : 1);
    let r = 0;
    if (pity < 89) r += (1 - p) * f(t + 1, pity + 1, guar, up);
    if (guar === 0) {
      r += p * g * f(t + 1, 0, 0, up + 1);
      r += p * (1 - g) * f(t + 1, 0, 1, up);
    } else {
      r += p * f(t + 1, 0, 0, up + 1);
    }
    memo.set(key, r);
    return r;
  }
  return f(0, 0, 0, 0);
}
```

快速模拟（角色，目标 65）：

```js
function sim(T, target, g, trials) {
  let ok = 0, sum = 0;
  for (let n = 0; n < trials; n++) {
    let pity = 0, guar = 0, up = 0, t = 0;
    for (; t < T && up < target; t++) {
      const p = pity < 73 ? 0.006 : Math.min(0.006 + 0.06 * (pity - 72), 1);
      if (Math.random() < p) {
        if (guar === 1 || Math.random() < g) { up++; guar = 0; } else { guar = 1; }
        pity = 0;
      } else pity++;
    }
    if (up >= target) { ok++; sum += t; }
  }
  return { p: ok / trials, mean: sum / ok };
}
```

## 9. 前提与限制

- 名义 50%/75% 与隐藏池 56.25%/78.125% 是两种口径；外部综合 Up 概率（1.113% / 1.534%）与平均抽数（89.8 / 65.2）支持后者，因此本程序的 5★ 参数按“与外部一致”处理，名义模型只作敏感性对照。
- 本轮环境无法直连 Fandom，Wiki 内容来自检索快照与相关页面片段；外部基准来自 GachaData、GachaGuide 与社区统计。来源与摘录见 [external-rate-sources.md](external-rate-sources.md)。
- 所有 DP/模拟结论均为五星 Up 口径；四星未纳入（P-03）。模拟器里 4★ 提升概率仍复用 5★ 的 `g`，属 P-01/P-02 待修项。
- 基准数据来自本机 Node 运行，浏览器 JS 引擎与内存上限可能不同，OOM 阈值以实际标签页为准。
