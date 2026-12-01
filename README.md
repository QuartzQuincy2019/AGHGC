# AGHGC
> Created: March 30th 2025    
> First Version: vβ1.0

***
[在线使用地址](https://quartzquincy2019.github.io/AGHGC/AGHGC.html)

## 维护状态

- **2026-12-01**：界面支持 English（默认）、简体中文、日本語，语言选择持久化；复刻卡池组拆为独立单 Up 池（共 300 池）；版本 v2.7.0。
- **2026-12-01**：M4 复合概率模块上线：m+n、四种策略、精确 DP、期望/中位数/P90/P95/P99 与成本换算；版本 v3.0.0。
- **2026-12-01**：补齐 10 个新角色 74×74 图标（`img/p40`），爬取脚本 `tools/crawl_character_icons.py` 与图片来源说明 `img/ATTRIBUTION.md`。
- **2026-12-01**：补齐全部新光锥 74×74 图标（`img/lc74`，含手工补入的 `uponth6`），新增 `tools/crawl_lightcone_icons.py`。
- **2026-12-01**：按 Fandom 页面重建 1.0–4.7 全部历史卡池，Rcommon 使用页面 `character_4 + lightcone_4`，Scommon 使用页面 available 5★；卡池改为对象并只保留一条跨阶段记录；版本号 v2.6.0。
- **2026-12-01**：IGE 卡池图鉴停止维护所有 IGE 独占图片资源（角色立绘、光锥立绘、透明立绘、特殊头像、媒体壁纸），相关目录及图片已从当前版本中移除。
- IGE 此后仅保留卡池数据查询功能：角色/光锥分类、专属光锥与对应角色、卡池记录、复刻次数与上次复刻时间。
- AGHGC 主页的概率计算与抽卡模拟不受影响，继续使用 40×40 头像、74×74 光锥图标及属性/命途小图标。

## 数据更新

后续版本卡池用 Fandom 爬虫生成：

```bash
python tools/crawl_warp_pools.py --version 4.8 \
  --proxy http://127.0.0.1:18746 \
  --out-dir doc/staging
```

输出 `canonical-4.8.json`（versions / pools / missing_items）和 `canonical-4.8.md`。详细说明见 [tools/README.md](tools/README.md)。

## 多语言

界面支持 English（默认）、简体中文、日本語；页面右上角下拉框切换，也可使用 `?lang=en` / `?lang=zh-CN` / `?lang=jp`。实现与新增语言步骤见 [doc/i18n.md](doc/i18n.md)。
