// i18n.js
// English is the default. UI strings are kept here; item/version names stay in
// the data objects (zh-CN / en / jp).

var SUPPORTED_LANGUAGES = ["en", "zh-CN", "jp"];

var I18N = {
    en: {
        languageName: "English",
        currentPhase: "Current phase",
        serverTime: "Server time",
        featuredCharacters: "Featured 5★ characters",
        featuredLightCones: "Featured 5★ Light Cones",
        poolCount: "Pools in database",
        noData: "Data does not cover the current date",
        endsIn: "Ends in",
        startsIn: "Starts in",
        ended: "Ended",
        ago: "ago",
        permanent: "Permanent",
        dateLevel: "date-level",
        poolCode: "Pool Code",
        codeInAghgc: "Code in AGHGC",
        version: "Version",
        up: "Up",
        fullVersion: "Full Version",
        upperLower: "Upper/Lower Half",
        singlePhase: "Single Phase",
        firstHalf: "First Half",
        secondHalf: "Second Half",
        phaseName: "Phase",
        m3VersionNotFound: "This version is not in the database, or does not exist.",
        m3QueriedVersion: "Queried version:",
        m3UpCharacters: "Featured 5★ characters this version:",
        m3UpLightcones: "Featured 5★ Light Cones this version:",
        m3VersionPast: "This version ended {days} day(s) ago. ({range})",
        m3VersionOngoing: "This version started {started} day(s) ago; {left} day(s) left.",
        m3VersionFuture: "{days} day(s) until this version. ({range})",
        m3InvalidTime: "Cannot parse this time.",
        m3TimeNotCovered: "This time is not covered by the database.",
        m3QueriedTime: "Queried time",
        m3RangeStarted: "This period has not started yet; starts in {time}. ({range})",
        m3RangeEnded: "This period ended {time} ago. ({range})",
        m3RangeOngoing: "This period is ongoing; {time} left. ({range})",
        predictTooMany: "Target quantity cannot exceed 65. Calculation may take up to 20 seconds; do not press Start again.",
        predictExceeded: "Target quantity exceeds the safe limit!",
        predictExpectation: "Expected pulls to reach the target:",
        confirmTooMany: "Total pulls exceeds the allowed maximum!",
        igeTotalFrequency: "Total Frequency",
        igeLastRerun: "Last Rerun",
        igeCurrentlyRerunning: "Currently Rerunning",
        igeDaysAgo: "day(s) ago",
        igeStartsIn: "Starts in",
        poolSelected: "Current selection:",
        poolSuffix: " pool",
        clickMember: "Click to move this member",
        filteredResults: "Filtered results (scroll right for more):",
        overview: "Overview (scroll right for more):",
        filterLabel: "Filter",
        language: "Language",
        m4Joint: "Joint success",
        m4CharSuccess: "Character success",
        m4LcSuccess: "Light Cone success",
        m4Expected: "Expected pulls",
        m4Median: "Median pulls",
        m4P90: "P90 pulls",
        m4P95: "P95 pulls",
        m4P99: "P99 pulls",
        m4Cost: "Expected cost",
        m4PullsSuffix: "pulls",
        m4Jade: "Stellar Jade",
        m4RmbUnit: "RMB",
        m4Results: "Results",
        m4PullsHeader: "Pulls",
        m4ProbHeader: "P(success)",
        m4Curve: "Probability curve",
        m4Assumption: "Exact DP. Assumes standard 5★ pity/guarantee, no 4★, no collaboration banners." ,
        m4Conditional: "Expected pulls, median and percentiles are conditional on success.",
        m4NoSuccess: "No success within this budget.",
        m4Invalid: "Invalid input:"
    },
    "zh-CN": {
        languageName: "简体中文",
        currentPhase: "当前版本阶段",
        serverTime: "服务器时间",
        featuredCharacters: "当前Up角色",
        featuredLightCones: "当前Up光锥",
        poolCount: "本程序记录在内的卡池总数量",
        noData: "数据不覆盖当前日期",
        endsIn: "结束还剩",
        startsIn: "开始还剩",
        ended: "已结束",
        ago: "前",
        permanent: "永久",
        dateLevel: "日期级",
        poolCode: "卡池代号",
        codeInAghgc: "AGHGC 代号",
        version: "版本",
        up: "Up",
        fullVersion: "全版本",
        upperLower: "上半/下半",
        singlePhase: "单期",
        firstHalf: "上半",
        secondHalf: "下半",
        phaseName: "第",
        m3VersionNotFound: "该版本不在程序数据库内，或不存在此版本。",
        m3QueriedVersion: "查询到的版本：",
        m3UpCharacters: "该版本UP五星角色：",
        m3UpLightcones: "该版本UP五星光锥：",
        m3VersionPast: "该版本已过去 {days} 天。（{range}）",
        m3VersionOngoing: "该版本已开始 {started} 天，还有 {left} 天结束。",
        m3VersionFuture: "距离该版本还有 {days} 天。（{range}）",
        m3InvalidTime: "无法解析该时间。",
        m3TimeNotCovered: "该时间不在程序数据库内。",
        m3QueriedTime: "查询时间",
        m3RangeStarted: "该期间尚未开始，还有 {time}。（{range}）",
        m3RangeEnded: "该期间已结束 {time}。（{range}）",
        m3RangeOngoing: "该期间进行中，剩余 {time}。（{range}）",
        predictTooMany: "“抽取目标数量”不允许多于65。对抽取过程进行计算，最多需要20秒钟。期间请勿再次按下“开始计算”按钮。",
        predictExceeded: "“抽取目标数量”超出安全值！",
        predictExpectation: "达成抽取目标的期望抽数：",
        confirmTooMany: "“抽取总次数”大于允许的最大值！",
        igeTotalFrequency: "总出现次数",
        igeLastRerun: "上次复刻",
        igeCurrentlyRerunning: "正在复刻",
        igeDaysAgo: "天前",
        igeStartsIn: "开始还剩",
        poolSelected: "当前选择：",
        poolSuffix: "卡池",
        clickMember: "点击可切换该成员位置",
        filteredResults: "筛选结果(向右滑动查看更多)：",
        overview: "获取总览(向右滑动查看更多)：",
        filterLabel: "筛选器",
        language: "语言",
        m4Joint: "联合成功率",
        m4CharSuccess: "角色成功率",
        m4LcSuccess: "光锥成功率",
        m4Expected: "期望抽数",
        m4Median: "中位数抽数",
        m4P90: "P90 抽数",
        m4P95: "P95 抽数",
        m4P99: "P99 抽数",
        m4Cost: "期望成本",
        m4PullsSuffix: "抽",
        m4Jade: "星琼",
        m4RmbUnit: "元",
        m4Results: "结果",
        m4PullsHeader: "抽数",
        m4ProbHeader: "成功概率",
        m4Curve: "概率曲线",
        m4Assumption: "精确 DP。假设标准 5★ 垫数/保底，不计 4★，不含联动卡池。" ,
        m4Conditional: "期望、中位数和分位数均为成功条件下的数值。",
        m4NoSuccess: "该预算内无法达成目标。",
        m4Invalid: "输入无效："
    },
    jp: {
        languageName: "日本語",
        currentPhase: "現在のバージョン",
        serverTime: "サーバー時間",
        featuredCharacters: "現在のPU星5キャラクター",
        featuredLightCones: "現在のPU星5光円錐",
        poolCount: "収録ガチャ数",
        noData: "現在の日付をカバーするデータがありません",
        endsIn: "終了まで",
        startsIn: "開始まで",
        ended: "終了",
        ago: "前",
        permanent: "常設",
        dateLevel: "日付単位",
        poolCode: "ガチャコード",
        codeInAghgc: "AGHGC コード",
        version: "バージョン",
        up: "PU",
        fullVersion: "全期間",
        upperLower: "前半/後半",
        singlePhase: "単期",
        firstHalf: "前半",
        secondHalf: "後半",
        phaseName: "第",
        m3VersionNotFound: "このバージョンはデータベースに存在しません。",
        m3QueriedVersion: "検索したバージョン：",
        m3UpCharacters: "このバージョンのPU星5キャラクター：",
        m3UpLightcones: "このバージョンのPU星5光円錐：",
        m3VersionPast: "このバージョンは {days} 日前に終了しました。（{range}）",
        m3VersionOngoing: "このバージョンは {started} 日前に開始し、残り {left} 日です。",
        m3VersionFuture: "このバージョンまであと {days} 日です。（{range}）",
        m3InvalidTime: "この時刻を解析できません。",
        m3TimeNotCovered: "この時刻はデータベースの範囲外です。",
        m3QueriedTime: "検索時刻",
        m3RangeStarted: "この期間は未開始です。開始まで {time}。（{range}）",
        m3RangeEnded: "この期間は {time} 前に終了しました。（{range}）",
        m3RangeOngoing: "この期間は進行中です。残り {time}。（{range}）",
        predictTooMany: "目標数は65を超えられません。計算には最大20秒かかります。再実行しないでください。",
        predictExceeded: "目標数が安全値を超えています！",
        predictExpectation: "目標達成に必要な平均ガチャ回数：",
        confirmTooMany: "合計回数が上限を超えています！",
        igeTotalFrequency: "総出現回数",
        igeLastRerun: "前回の復刻",
        igeCurrentlyRerunning: "現在復刻中",
        igeDaysAgo: "日前",
        igeStartsIn: "開始まで",
        poolSelected: "現在の選択：",
        poolSuffix: "ガチャ",
        clickMember: "クリックで位置を切り替え",
        filteredResults: "絞り込み結果（右へスクロール）：",
        overview: "取得一覧（右へスクロール）：",
        filterLabel: "フィルター",
        language: "言語",
        m4Joint: "同時達成率",
        m4CharSuccess: "キャラ達成率",
        m4LcSuccess: "光円錐達成率",
        m4Expected: "平均ガチャ回数",
        m4Median: "中央値",
        m4P90: "P90 回数",
        m4P95: "P95 回数",
        m4P99: "P99 回数",
        m4Cost: "平均コスト",
        m4PullsSuffix: "回",
        m4Jade: "星琼",
        m4RmbUnit: "元",
        m4Results: "結果",
        m4PullsHeader: "回数",
        m4ProbHeader: "達成率",
        m4Curve: "確率曲線",
        m4Assumption: "厳密 DP。標準の星5天井/確定のみを考慮し、星4とコラボは含みません。" ,
        m4Conditional: "平均・中央値・パーセンタイルは成功条件付きです。",
        m4NoSuccess: "この予算では目標を達成できません。",
        m4Invalid: "入力エラー："
    }
};

// Exact static text nodes. Keys are the source text (Chinese or mixed).
// Values are the three UI languages; en is the default.
var STATIC_TEXT = {
    "《崩坏：星穹铁道》抽卡计算器": {
        en: "Honkai: Star Rail Warp Calculator",
        "zh-CN": "《崩坏：星穹铁道》抽卡计算器",
        jp: "『崩壊：スターレイル』ガチャ計算機"
    },
    "目前支持部分角色和光锥卡池。其他卡池将于后续版本更新。受fandom更新频率影响，部分图片可能处于缺失状态。": {
        en: "Supports the available character and Light Cone warps. Future pools are added with later versions. Some images may be missing because of Fandom update delays.",
        "zh-CN": "目前支持部分角色和光锥卡池。其他卡池将于后续版本更新。受fandom更新频率影响，部分图片可能处于缺失状态。",
        jp: "現在利用可能なキャラクター・光円錐ガチャに対応しています。今後のガチャはバージョン更新時に追加されます。Fandomの更新状況により、一部画像が欠けている場合があります。"
    },
    "前往卡池图鉴(IGE)": { en: "Open Pool Database (IGE)", "zh-CN": "前往卡池图鉴(IGE)", jp: "ガチャ図鑑 (IGE) を開く" },
    "切换数据库语言": { en: "Switch database language", "zh-CN": "切换数据库语言", jp: "データベース言語を切り替え" },
    "IGE 已于 2026-12-01 停止维护独占图片资源，现仅保留卡池数据查询。": {
        en: "IGE stopped maintaining its exclusive image assets on 2026-12-01; only pool data queries remain.",
        "zh-CN": "IGE 已于 2026-12-01 停止维护独占图片资源，现仅保留卡池数据查询。",
        jp: "IGE は 2026-12-01 に独自画像リソースの保守を終了しました。現在はガチャデータ検索のみ提供しています。"
    },
    "当前卡池信息 - Current Pool Status": { en: "Current Pool Status", "zh-CN": "当前卡池信息", jp: "現在のガチャ情報" },
    "服务器时间（UTC+8）/ Server time:": { en: "Server time (UTC+8): ", "zh-CN": "服务器时间（UTC+8）：", jp: "サーバー時間（UTC+8）：" },
    "当前版本阶段 / Current phase:": { en: "Current phase: ", "zh-CN": "当前版本阶段：", jp: "現在のバージョン：" },
    "当前Up角色 / Featured 5★ characters:": { en: "Featured 5★ characters: ", "zh-CN": "当前Up角色：", jp: "現在のPU星5キャラクター：" },
    "当前Up光锥 / Featured 5★ Light Cones:": { en: "Featured 5★ Light Cones: ", "zh-CN": "当前Up光锥：", jp: "現在のPU星5光円錐：" },
    "卡池筛选和选择 - Pool Filter & Pool Selection": { en: "Pool Filter & Pool Selection", "zh-CN": "卡池筛选和选择", jp: "ガチャの絞り込みと選択" },
    "持续整个大版本的卡池只记录一条，并按时间关联到对应阶段（上半/下半或第几期）。": {
        en: "A full-version pool is stored once and linked to its phases by time (upper/lower half or phase N).",
        "zh-CN": "持续整个大版本的卡池只记录一条，并按时间关联到对应阶段（上半/下半或第几期）。",
        jp: "全期間のガチャは1件だけ保存し、時間で各フェーズ（前半/後半または第N期）に関連付けます。"
    },
    "为方便卡池搜索，此功能通过用户提供卡池关键词来实现卡池搜索。": {
        en: "This filter searches pools by user-supplied keywords.",
        "zh-CN": "为方便卡池搜索，此功能通过用户提供卡池关键词来实现卡池搜索。",
        jp: "ガチャ検索のため、ユーザーが入力したキーワードで絞り込みます。"
    },
    "网页全局通用该功能，并列关键词间以1个空格分隔，筛选出的卡池同时满足所给予的所有关键词。": {
        en: "The filter is global. Separate keywords with one space; a pool must match all keywords.",
        "zh-CN": "网页全局通用该功能，并列关键词间以1个空格分隔，筛选出的卡池同时满足所给予的所有关键词。",
        jp: "この機能はページ全体で共通です。キーワードは半角スペースで区切り、すべてに一致するガチャを表示します。"
    },
    "支持": { en: "Supports", "zh-CN": "支持", jp: "対応" },
    "：完整或不完整的中（简体）、英、日文名、别名、绰号，以及某些错拼。其他信息，如日期202X、202X-XX、202X-XX-XX，以及主版本号X.X，命途名称、属性名称": {
        en: ": full or partial Chinese (Simplified), English and Japanese names, aliases, nicknames and some misspellings. Also dates such as 202X, 202X-XX, 202X-XX-XX, major version X.X, Path and Combat Type names.",
        "zh-CN": "：完整或不完整的中（简体）、英、日文名、别名、绰号，以及某些错拼。其他信息，如日期202X、202X-XX、202X-XX-XX，以及主版本号X.X，命途名称、属性名称",
        jp: "：完全または部分的な中国語（簡体字）・英語・日本語名、別名、愛称、一部の誤記。日付 202X、202X-XX、202X-XX-XX、メジャーバージョン X.X、運命、戦闘属性名にも対応。"
    },
    "关键词输入 Keyword Input:": { en: "Keyword Input:", "zh-CN": "关键词输入：", jp: "キーワード入力：" },
    "全局卡池选择 Global Pool Selection:": { en: "Global Pool Selection:", "zh-CN": "全局卡池选择：", jp: "ガチャ全体選択：" },
    "概率分布模块 - Probability Distribution Calculation": { en: "Probability Distribution Calculation", "zh-CN": "概率分布模块", jp: "確率分布モジュール" },
    "展示投入不同票数后，能获得(至少)目标个数五星Up的的概率。": {
        en: "Shows the probability of obtaining at least the target number of featured 5★ items for a given number of pulls.",
        "zh-CN": "展示投入不同票数后，能获得(至少)目标个数五星Up的的概率。",
        jp: "投入するガチャ回数ごとに、目標数のPU星5を最低1個獲得できる確率を表示します。"
    },
    "说 明": { en: "Notes", "zh-CN": "说 明", jp: "説明" },
    "概率以表格形式呈现。如某角色卡池抽取目标数量为3，小保底，0垫数，则表格中计算值“203/19.36850%”表示“以小保底0五星垫数为起点，若向卡池投入203抽，则将有19.36850%的概率获得(至少)3个五星Up”": {
        en: "Probabilities are shown in a table. Example: target 3, 50/50, 0 pity; “203/19.36850%” means starting from 0 pity, 203 pulls give a 19.36850% chance of at least 3 featured 5★ items.",
        "zh-CN": "概率以表格形式呈现。如某角色卡池抽取目标数量为3，小保底，0垫数，则表格中计算值“203/19.36850%”表示“以小保底0五星垫数为起点，若向卡池投入203抽，则将有19.36850%的概率获得(至少)3个五星Up”",
        jp: "確率は表で表示されます。例：目標3、50/50、天井0；“203/19.36850%”は、天井0から203回でPU星5を3個以上獲得する確率が19.36850%であることを示します。"
    },
    "“达成抽取目标的期望抽数”表示达成抽取目标所需要的平均抽数。如小保底、0垫数，抽取3个五星Up的期望抽数是“268.65724”，则表示“以小保底0垫数为起点，平均需要268.65724抽就能抽出(至少)3个五星Up”": {
        en: "“Expected pulls” is the average number needed to reach the target. Example: 50/50, 0 pity, target 3 → 268.65724 means an average of 268.65724 pulls for at least 3 featured 5★ items.",
        "zh-CN": "“达成抽取目标的期望抽数”表示达成抽取目标所需要的平均抽数。如小保底、0垫数，抽取3个五星Up的期望抽数是“268.65724”，则表示“以小保底0垫数为起点，平均需要268.65724抽就能抽出(至少)3个五星Up”",
        jp: "「目標達成の平均ガチャ回数」は目標到達に必要な平均回数です。例：50/50、天井0、目標3 → 268.65724 は、平均268.65724回でPU星5を3個以上獲得できることを示します。"
    },
    "概率误差：±0.00001%": { en: "Probability error: ±0.00001%", "zh-CN": "概率误差：±0.00001%", jp: "確率誤差：±0.00001%" },
    "是否5星大保底（是：1；否：0）": { en: "5★ guaranteed? (1 = yes, 0 = no)", "zh-CN": "是否5星大保底（是：1；否：0）", jp: "星5確定ですか？（はい：1、いいえ：0）" },
    "已多少抽未出五星（若上一抽是5星，则为0，以此类推）": { en: "Pulls since last 5★ (0 if the previous pull was 5★)", "zh-CN": "已多少抽未出五星（若上一抽是5星，则为0，以此类推）", jp: "星5が出てからの回数（前回が星5なら0）" },
    "抽取目标数量：": { en: "Target quantity:", "zh-CN": "抽取目标数量：", jp: "目標数：" },
    "该卡池5星Up角色/光锥 x": { en: "Featured 5★ character / Light Cone ×", "zh-CN": "该卡池5星Up角色/光锥 x", jp: "このガチャのPU星5キャラ/光円錐 ×" },
    "开始计算": { en: "Calculate", "zh-CN": "开始计算", jp: "計算開始" },
    "抽卡模拟模块 - Simple Pull Simulation": { en: "Simple Pull Simulation", "zh-CN": "抽卡模拟模块", jp: "ガチャシミュレーション" },
    "抽取总次数：最大值": { en: "Total pulls: maximum ", "zh-CN": "抽取总次数：最大值", jp: "合計回数：最大" },
    "。": { en: ".", "zh-CN": "。", jp: "。" },
    "筛选器：仅查看选取的角色的抽取记录。": { en: "Filter: show only pulls for the selected character.", "zh-CN": "筛选器：仅查看选取的角色的抽取记录。", jp: "フィルター：選択したキャラの記録のみ表示。" },
    "垫数：在这一抽之前，有多少抽未出5星。即自上一次抽出5星到这一抽，未出5星总共的专票数。": {
        en: "Pity: pulls since the last 5★ before this pull.",
        "zh-CN": "垫数：在这一抽之前，有多少抽未出5星。即自上一次抽出5星到这一抽，未出5星总共的专票数。",
        jp: "天井：このガチャの前に、星5が出ていない回数。"
    },
    "考虑到设备性能，抽数大于": { en: "For device performance, above ", "zh-CN": "考虑到设备性能，抽数大于", jp: "端末性能のため、回数が" },
    "抽，不显示“获取总览”；大于": { en: " pulls the overview is hidden; above ", "zh-CN": "抽，不显示“获取总览”；大于", jp: "回を超えると一覧を非表示；" },
    "抽，不显示“筛选结果”，但": { en: " pulls filtered results are hidden, but ", "zh-CN": "抽，不显示“筛选结果”，但", jp: "回を超えると絞り込み結果を非表示。ただし" },
    "始终可以": { en: "you can always ", "zh-CN": "始终可以", jp: "常に" },
    "从“筛选器”中可以看到抽取到的角色数量。": { en: "see obtained character counts in the filter.", "zh-CN": "从“筛选器”中可以看到抽取到的角色数量。", jp: "フィルターで獲得キャラ数を確認できます。" },
    "♥ 星 缘 相 邀": { en: "♥ Celestial Invitation", "zh-CN": "♥ 星 缘 相 邀", jp: "♥ 星縁の誘い" },
    "注：在v3.2@1（2025年04月09日）及以后的版本，玩家能自选五星常驻角色。此模块能实现玩家常驻卡池的自选。": {
        en: "Note: from v3.2@1 (2025-04-09), players can select the standard 5★ pool. This module lets you configure that selection.",
        "zh-CN": "注：在v3.2@1（2025年04月09日）及以后的版本，玩家能自选五星常驻角色。此模块能实现玩家常驻卡池的自选。",
        jp: "注：v3.2@1（2025-04-09）以降、常設星5を選択できます。このモジュールで選択を再現できます。"
    },
    "横线上方": { en: "Above the line ", "zh-CN": "横线上方", jp: "線の上" },
    "是玩家选择": { en: "are the selected  ", "zh-CN": "是玩家选择", jp: "は選択した" },
    "能获取": { en: "obtainable ", "zh-CN": "能获取", jp: "獲得可能な" },
    "的5星常驻项目，可选数必须为": { en: "standard 5★ items; exactly ", "zh-CN": "的5星常驻项目，可选数必须为", jp: "常設星5。選択数は" },
    "7": { en: "7", "zh-CN": "7", jp: "7" },
    "，下方是未选择的5星常驻项目。": { en: " must be selected; below are the unselected standard 5★ items.", "zh-CN": "，下方是未选择的5星常驻项目。", jp: "個。下は未選択の常設星5です。" },
    "点击项目(而不是拖曳)可以切换其上下位置。": { en: "Click (do not drag) an item to move it up or down.", "zh-CN": "点击项目(而不是拖曳)可以切换其上下位置。", jp: "項目をクリック（ドラッグしない）で上下を切り替えます。" },
    "***已选中***": { en: "***Selected***", "zh-CN": "***已选中***", jp: "***選択済み***" },
    "***未选中***": { en: "***Not selected***", "zh-CN": "***未选中***", jp: "***未選択***" },
    "是否4星大保底（是：1；否：0）": { en: "4★ guaranteed? (1 = yes, 0 = no)", "zh-CN": "是否4星大保底（是：1；否：0）", jp: "星4確定ですか？（はい：1、いいえ：0）" },
    "已多少抽未出5星（若上一抽是5星，则为0，以此类推）": { en: "Pulls since last 5★ (0 if the previous pull was 5★)", "zh-CN": "已多少抽未出5星（若上一抽是5星，则为0，以此类推）", jp: "星5が出てからの回数（前回が星5なら0）" },
    "已多少抽未出4星（若上一抽是4星，则为0，以此类推）": { en: "Pulls since last 4★ (0 if the previous pull was 4★)", "zh-CN": "已多少抽未出4星（若上一抽是4星，则为0，以此类推）", jp: "星4が出てからの回数（前回が星4なら0）" },
    "抽取总次数：": { en: "Total pulls:", "zh-CN": "抽取总次数：", jp: "合計回数：" },
    "确认抽取": { en: "Start Simulation", "zh-CN": "确认抽取", jp: "シミュレーション開始" },
    "筛选器 Filter": { en: "Filter", "zh-CN": "筛选器", jp: "フィルター" },
    "筛选结果(向右滑动查看更多)：": { en: "Filtered results (scroll right for more):", "zh-CN": "筛选结果(向右滑动查看更多)：", jp: "絞り込み結果（右へスクロール）：" },
    "获取总览(向右滑动查看更多)：": { en: "Overview (scroll right for more):", "zh-CN": "获取总览(向右滑动查看更多)：", jp: "取得一覧（右へスクロール）：" },
    "版本查询模块 - Version Date Inquiry": { en: "Version Date Inquiry", "zh-CN": "版本查询模块", jp: "バージョン日付検索" },
    "版本日期查询": { en: "Version date query", "zh-CN": "版本日期查询", jp: "バージョン日付検索" },
    "在文本框中输入完整日期(如\"2025-02-01\"，": { en: "Enter a full date (e.g. \"2025-02-01\";", "zh-CN": "在文本框中输入完整日期(如\"2025-02-01\"，", jp: "完全な日付を入力（例 \"2025-02-01\"、" },
    "一定要补0": { en: "zero-padding is required", "zh-CN": "一定要补0", jp: "0埋め必須" },
    ")可查询对应版本；输入版本则查询对应日期。": { en: ") to find its version; enter a version to find its dates.", "zh-CN": ")可查询对应版本；输入版本则查询对应日期。", jp: "）でバージョンを検索。バージョン入力で日付を検索。" },
    "输入n个“+”则可查询": { en: "Enter n “+” to query", "zh-CN": "输入n个“+”则可查询", jp: "「+」をn個で" },
    "n个半版本之后的信息": { en: "n phases ahead", "zh-CN": "n个半版本之后的信息", jp: "nフェーズ後を検索" },
    "，n个“-”则相反。": { en: "; n “-” goes the opposite way.", "zh-CN": "，n个“-”则相反。", jp: "。「-」は逆方向。" },
    "查询到的结果中，": { en: "Results show", "zh-CN": "查询到的结果中，", jp: "検索結果では、" },
    "两期版本显示上半/下半，多于两期显示第1/2/3期": { en: "upper/lower half for two-phase versions, phase 1/2/3 for more phases", "zh-CN": "两期版本显示上半/下半，多于两期显示第1/2/3期", jp: "2フェーズは前半/後半、3フェーズ以上は第1/2/3期" },
    "未来的版本信息按照每期卡池持续21天推算，仅供参考，实际情况可能有所不同。": { en: "Future version dates assume 21 days per phase and are for reference only.", "zh-CN": "未来的版本信息按照每期卡池持续21天推算，仅供参考，实际情况可能有所不同。", jp: "将来のバージョン日付は各フェーズ21日で計算した参考値です。" },
    "卡池数据查询 - Pool Data Inquiry": { en: "Pool Data Inquiry", "zh-CN": "卡池数据查询", jp: "ガチャデータ検索" },
    "角色项目 - Character Items": { en: "Character Items", "zh-CN": "角色项目", jp: "キャラクター項目" },
    "按阵营分类": { en: "By faction", "zh-CN": "按阵营分类", jp: "陣営別" },
    "按属性分类": { en: "By Combat Type", "zh-CN": "按属性分类", jp: "戦闘属性別" },
    "按命途分类": { en: "By Path", "zh-CN": "按命途分类", jp: "運命別" },
    "光锥项目 - Lightcone Items": { en: "Light Cone Items", "zh-CN": "光锥项目", jp: "光円錐項目" },
    "IGE 已停止维护独占图片资源，现仅提供卡池数据查询。": { en: "IGE stopped maintaining exclusive images; only pool data queries remain.", "zh-CN": "IGE 已停止维护独占图片资源，现仅提供卡池数据查询。", jp: "IGE は独自画像の保守を終了し、ガチャデータ検索のみ提供しています。" },
    "维护公告 · 2026-12-01": { en: "Maintenance Notice · 2026-12-01", "zh-CN": "维护公告 · 2026-12-01", jp: "メンテナンス告知 · 2026-12-01" },
    "自即日起，IGE 停止维护全部 IGE 独占图片资源：角色立绘": { en: "From this date, IGE stops maintaining all IGE-exclusive images: character art", "zh-CN": "自即日起，IGE 停止维护全部 IGE 独占图片资源：角色立绘", jp: "本日より、IGE は独自画像の保守を終了します：キャラ立ち絵" },
    "、光锥立绘": { en: ", Light Cone art", "zh-CN": "、光锥立绘", jp: "、光円錐立ち絵" },
    "、 透明立绘": { en: ", transparent art", "zh-CN": "、 透明立绘", jp: "、透過立ち絵" },
    "、特殊头像": { en: ", special portraits", "zh-CN": "、特殊头像", jp: "、特殊アイコン" },
    "与媒体壁纸": { en: "and media wallpapers", "zh-CN": "与媒体壁纸", jp: "とメディア壁紙" },
    "。上述目录及图片已从当前版本中移除。": { en: ". These directories and images have been removed.", "zh-CN": "。上述目录及图片已从当前版本中移除。", jp: "。これらのディレクトリと画像は削除されました。" },
    "IGE 仅保留卡池数据查询功能：角色与光锥分类、专属光锥与对应角色、卡池记录、复刻次数与上次复刻时间。": {
        en: "IGE now provides pool data only: character/Light Cone categories, signature Light Cones and owners, pool history, rerun count and last rerun.",
        "zh-CN": "IGE 仅保留卡池数据查询功能：角色与光锥分类、专属光锥与对应角色、卡池记录、复刻次数与上次复刻时间。",
        jp: "IGE はガチャデータ検索のみ提供します：キャラ/光円錐分類、専属光円錐と対応キャラ、ガチャ履歴、復刻回数、前回復刻日。"
    },
    "AGHGC 主页不受影响：抽卡模拟与概率计算仍在使用的 40×40 头像、74×74 光锥图标及属性/命途小图标均保留。": {
        en: "The AGHGC main page is unaffected: 40×40 portraits, 74×74 Light Cone icons, and Combat Type/Path icons remain.",
        "zh-CN": "AGHGC 主页不受影响：抽卡模拟与概率计算仍在使用的 40×40 头像、74×74 光锥图标及属性/命途小图标均保留。",
        jp: "AGHGC 本体は影響を受けません：40×40 アイコン、74×74 光円錐アイコン、戦闘属性/運命アイコンは残ります。"
    },
    "标题": { en: "Title", "zh-CN": "标题", jp: "タイトル" },
    "返回主页": { en: "Back to Home", "zh-CN": "返回主页", jp: "ホームへ戻る" },
    "切换界面语言": { en: "Switch interface language", "zh-CN": "切换界面语言", jp: "表示言語を切り替え" },
    "Complex Probability (M4)": { en: "Complex Probability (M4)", "zh-CN": "复合概率模块（M4）", jp: "複合確率 (M4)" },
    "Exact joint probability for a character target and a signature Light Cone target.": { en: "Exact joint probability for a character target and a signature Light Cone target.", "zh-CN": "角色目标 + 专属光锥目标的精确联合概率。", jp: "キャラ目標と専用光円錐目標の同時達成確率を厳密計算します。" },
    "m = eidolons (m=0 means 1 character copy); n = signature Light Cone copies (n=0 means no Light Cone). 4★ and collaboration banners are excluded.": { en: "m = eidolons (m=0 means 1 character copy); n = signature Light Cone copies (n=0 means no Light Cone). 4★ and collaboration banners are excluded.", "zh-CN": "m = 命座数（m=0 表示 1 个角色本体）；n = 专属光锥数量（n=0 表示不抽光锥）。不计 4★，不含联动卡池。", jp: "m = 命の座（m=0 はキャラ本体1個）；n = 専用光円錐の個数（n=0 は光円錐なし）。星4とコラボは含みません。" },
    "Target": { en: "Target", "zh-CN": "目标", jp: "目標" },
    "Character eidolons m:": { en: "Character eidolons m:", "zh-CN": "角色命座 m：", jp: "キャラ命の座 m：" },
    "Signature Light Cone copies n:": { en: "Signature Light Cone copies n:", "zh-CN": "专属光锥数量 n：", jp: "専用光円錐の個数 n：" },
    "Current character state": { en: "Current character state", "zh-CN": "当前角色池状态", jp: "現在のキャラ状態" },
    "Character 5★ pity:": { en: "Character 5★ pity:", "zh-CN": "角色 5★ 垫数：", jp: "キャラ星5天井：" },
    "Character guaranteed:": { en: "Character guaranteed:", "zh-CN": "角色大保底：", jp: "キャラ確定：" },
    "Current Light Cone state": { en: "Current Light Cone state", "zh-CN": "当前光锥池状态", jp: "現在の光円錐状態" },
    "Light Cone 5★ pity:": { en: "Light Cone 5★ pity:", "zh-CN": "光锥 5★ 垫数：", jp: "光円錐星5天井：" },
    "Light Cone guaranteed:": { en: "Light Cone guaranteed:", "zh-CN": "光锥大保底：", jp: "光円錐確定：" },
    "Budget": { en: "Budget", "zh-CN": "预算", jp: "予算" },
    "Total pulls:": { en: "Total pulls:", "zh-CN": "总抽数：", jp: "合計回数：" },
    "Strategy": { en: "Strategy", "zh-CN": "策略", jp: "戦略" },
    "Strategy:": { en: "Strategy:", "zh-CN": "策略：", jp: "戦略：" },
    "Character first": { en: "Character first", "zh-CN": "先抽角色", jp: "キャラ優先" },
    "Light Cone first": { en: "Light Cone first", "zh-CN": "先抽光锥", jp: "光円錐優先" },
    "Reserve X pulls for character": { en: "Reserve X pulls for character", "zh-CN": "预留 X 抽给角色", jp: "キャラに X 回を確保" },
    "Reserve X pulls for Light Cone": { en: "Reserve X pulls for Light Cone", "zh-CN": "预留 X 抽给光锥", jp: "光円錐に X 回を確保" },
    "Reserve X pulls:": { en: "Reserve X pulls:", "zh-CN": "预留 X 抽：", jp: "確保 X 回：" },
    "Calculate": { en: "Calculate", "zh-CN": "开始计算", jp: "計算開始" },
    "No": { en: "No", "zh-CN": "否", jp: "いいえ" },
    "Yes": { en: "Yes", "zh-CN": "是", jp: "はい" }
,
    "1 pull = 160 Stellar Jade = 16 RMB. Expected pulls, median and percentiles are conditional on success.": { en: "1 pull = 160 Stellar Jade = 16 RMB. Expected pulls, median and percentiles are conditional on success.", "zh-CN": "1 抽 = 160 星琼 = 16 元。期望、中位数和分位数均为成功条件下的数值。", jp: "1回 = 160星琼 = 16元。平均・中央値・パーセンタイルは成功条件付きです。" }

};

function getInitialLanguage() {
    const params = new URLSearchParams(location.search);
    let code = params.get("lang") || localStorage.getItem("aghgc-language") || "en";
    if (!SUPPORTED_LANGUAGES.includes(code)) code = "en";
    return code;
}

function t(key, vars) {
    let table = I18N[LANGUAGE] || I18N.en;
    let text = (table && table[key] != null) ? table[key] : (I18N.en[key] != null ? I18N.en[key] : key);
    if (vars) {
        for (const [name, value] of Object.entries(vars)) {
            text = text.replaceAll("{" + name + "}", String(value));
        }
    }
    return text;
}

function phaseText(index, count) {
    const language = LANGUAGE === "zh-CN" ? "zh-CN" : (LANGUAGE === "jp" ? "jp" : "en");
    if (count <= 1) return I18N[language].singlePhase;
    if (count === 2) return index === 1 ? I18N[language].firstHalf : I18N[language].secondHalf;
    return language === "en" ? "Phase " + index : "第" + index + "期";
}

function localizedName(item) {
    if (!item) return "";
    return item.fullName[LANGUAGE] || item.fullName.en || item.fullName["zh-CN"] || item.fullName.jp || item.code;
}

function localizedTitle(version) {
    if (!version) return "";
    return version.versionTitle[LANGUAGE] || version.versionTitle.en || version.versionTitle["zh-CN"] || "";
}

function applyStaticI18n(root = document) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
            const parent = node.parentElement;
            if (!parent) return NodeFilter.FILTER_REJECT;
            if (["SCRIPT", "STYLE", "TEXTAREA"].includes(parent.tagName)) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
        }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
        const raw = node.nodeValue;
        const source = raw.replace(/\s+/g, " ").trim();
        if (!source || !STATIC_TEXT[source]) continue;
        const entry = STATIC_TEXT[source];
        const value = entry[LANGUAGE] || entry.en || entry["zh-CN"];
        if (value && value !== source) {
            const leading = raw.match(/^\s*/)[0];
            const trailing = raw.match(/\s*$/)[0];
            node.nodeValue = leading + value + trailing;
        }
    }
    for (const element of root.querySelectorAll("[title], [placeholder], [aria-label]")) {
        for (const attr of ["title", "placeholder", "aria-label"]) {
            const value = element.getAttribute(attr);
            if (!value || !STATIC_TEXT[value]) continue;
            const entry = STATIC_TEXT[value];
            element.setAttribute(attr, entry[LANGUAGE] || entry.en || value);
        }
    }
}

function setLanguage(code) {
    if (!SUPPORTED_LANGUAGES.includes(code)) code = "en";
    localStorage.setItem("aghgc-language", code);
    const url = new URL(location.href);
    url.searchParams.set("lang", code);
    location.href = url.toString();
}

function bootI18n() {
    document.documentElement.lang = LANGUAGE;
    try { localStorage.setItem("aghgc-language", LANGUAGE); } catch (e) { /* file:// privacy mode */ }
    applyStaticI18n(document);
    const select = document.getElementById("LanguageSelect");
    if (select) {
        select.value = LANGUAGE;
        select.setAttribute("aria-label", t("language"));
    }
    const adv = document.getElementById("Form_AdvPoolFilter");
    if (adv) {
        adv.placeholder = {
            en: 'e.g. "2025 2.7 Fugue"  "Tingyun"  "Memory 3.2"  "phainon"  "Quantum 3.1"  "Toward the Inaccessible"  "2025-04-26"',
            "zh-CN": '如："2025 2.7 忘归"  "大停云"  "记忆 3.2"  "phainon"  "量子 3.1"  "向着不可"  "2025-04-26"',
            jp: '例："2025 2.7 帰忘"  "停雲"  "記憶 3.2"  "phainon"  "量子 3.1"  "向着不可"  "2025-04-26"'
        }[LANGUAGE] || '';
    }
    const m3 = document.getElementById("M3_Input");
    if (m3) {
        m3.placeholder = {
            en: 'e.g. "v3.3 first half", "3.3@1", "v3.3#1", "3.3 1", "++", "-----"',
            "zh-CN": '形如"v3.3上半"、"3.3@1"、"v3.3#1"、"3.3 1"等格式，或"++"、"-----"皆被允许',
            jp: '例："v3.3前半"、"3.3@1"、"v3.3#1"、"3.3 1"、"++"、"-----"'
        }[LANGUAGE] || '';
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootI18n);
} else {
    bootI18n();
}
