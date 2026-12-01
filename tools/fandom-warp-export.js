/*
 * AGHGC Fandom Warp Exporter
 * ---------------------------------------------------------------------------
 * 用法：
 *   1. 在浏览器打开任意 honkai-star-rail.fandom.com 页面（建议 /wiki/Warp/List）。
 *   2. F12 → Console，粘贴本文件全部内容并回车（若浏览器提示“允许粘贴”，先输入
 *      allow pasting 再粘贴）。
 *   3. 脚本会读取 Category:Character Event Warps / Light Cone Event Warps 等分类，
 *      批量读取页面 wikitext 和渲染后的 Up 名单，最后下载
 *      aghgc-fandom-warps-<timestamp>.json。
 *
 * 说明：
 *   - 使用同源 /api.php，不需要 CORS、代理或登录。
 *   - 只读；会串行/限速请求，默认 3 并发、每页约 120ms，约 250 页需 1~3 分钟。
 *   - 不抓图片；只取卡池名称、类型、版本、起止时间、5★/4★ Up 名单。
 *   - 输出供 AGHGC 的 VERSION_TIME_OVERRIDES / Pool.time 使用。
 * ---------------------------------------------------------------------------
 */
(async () => {
    "use strict";

    const API = "/api.php";
    const CATEGORIES = [
        "Category:Character Event Warps",
        "Category:Light Cone Event Warps",
        "Category:Character Collaboration Warps",
        "Category:Light Cone Collaboration Warps"
    ];
    const CONCURRENCY = 3;
    const DELAY_MS = 120;
    const BATCH_SIZE = 50;

    // 这些链接在 Up 小节里出现时不是角色/光锥名，过滤掉。
    const NON_ITEM_LINKS = new Set([
        "Character", "Characters", "Light Cone", "Light Cones",
        "Physical", "Fire", "Ice", "Lightning", "Wind", "Quantum", "Imaginary",
        "Destruction", "The Hunt", "Erudition", "Harmony", "Nihility",
        "Preservation", "Abundance", "Remembrance", "Elation",
        "Honkai: Star Rail", "Warp", "Warp/List"
    ]);

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    async function api(params) {
        const url = new URL(API, location.origin);
        const query = { format: "json", formatversion: "2", ...params };
        for (const [key, value] of Object.entries(query)) {
            if (value === undefined || value === null || value === "") continue;
            url.searchParams.set(key, String(value));
        }
        const response = await fetch(url.toString(), {
            credentials: "same-origin",
            headers: { "Accept": "application/json" }
        });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status} ${response.statusText} @ ${url}`);
        }
        const json = await response.json();
        if (json.error) {
            throw new Error(`API ${json.error.code}: ${json.error.info}`);
        }
        return json;
    }

    async function getCategoryMembers(category) {
        const titles = new Set();
        let continuation = null;
        do {
            const data = await api({
                action: "query",
                list: "categorymembers",
                cmtitle: category,
                cmtype: "page",
                cmlimit: "500",
                ...(continuation || {})
            });
            for (const member of data.query.categorymembers) {
                titles.add(member.title);
            }
            continuation = data.continue || null;
        } while (continuation);
        return [...titles];
    }

    async function getWikitextBatch(titles) {
        const data = await api({
            action: "query",
            prop: "revisions",
            rvslots: "main",
            rvprop: "content|ids|timestamp",
            titles: titles.join("|")
        });
        const result = {};
        for (const page of data.query.pages) {
            if (page.missing || !page.revisions || !page.revisions[0]) continue;
            const revision = page.revisions[0];
            const slot = revision.slots && revision.slots.main;
            if (!slot) continue;
            result[page.title] = {
                text: slot.content,
                revid: revision.revid,
                timestamp: revision.timestamp
            };
        }
        return result;
    }

    /**
     * 从 wikitext 中提取指定模板的完整 body（含模板名，去掉外层 {{ }}）。
     * 支持模板参数里的嵌套 {{...}} / [[...]]。
     */
    function extractTemplate(text, templateName) {
        const opener = new RegExp("\\{\\{\\s*" + templateName + "\\b", "i");
        const match = opener.exec(text);
        if (!match) return null;
        let index = match.index + match[0].length;
        let depth = 0;
        while (index < text.length) {
            if (text.startsWith("{{", index)) {
                depth += 1;
                index += 2;
                continue;
            }
            if (text.startsWith("}}", index)) {
                if (depth === 0) {
                    return text.slice(match.index + 2, index);
                }
                depth -= 1;
                index += 2;
                continue;
            }
            index += 1;
        }
        return null;
    }

    function splitTopLevel(text, separator) {
        const parts = [];
        let start = 0;
        let curly = 0;
        let square = 0;
        for (let i = 0; i < text.length; i++) {
            if (text.startsWith("{{", i)) { curly += 1; i += 1; continue; }
            if (text.startsWith("}}", i)) { curly -= 1; i += 1; continue; }
            if (text.startsWith("[[", i)) { square += 1; i += 1; continue; }
            if (text.startsWith("]]", i)) { square -= 1; i += 1; continue; }
            if (text[i] === separator && curly === 0 && square === 0) {
                parts.push(text.slice(start, i));
                start = i + 1;
            }
        }
        parts.push(text.slice(start));
        return parts;
    }

    function parseWarpTemplate(wikitext) {
        const body = extractTemplate(wikitext, "Warp");
        if (body === null) return null;
        const parts = splitTopLevel(body, "|");
        const params = {};
        for (let i = 1; i < parts.length; i++) {
            const part = parts[i];
            const eq = part.indexOf("=");
            if (eq < 0) continue;
            const key = part.slice(0, eq).trim();
            const value = part.slice(eq + 1).trim();
            if (key) params[key] = value;
        }
        return params;
    }

    async function getRenderedPage(title) {
        const data = await api({
            action: "parse",
            page: title,
            prop: "text",
            redirects: "1"
        });
        if (!data.parse || typeof data.parse.text !== "string") {
            throw new Error("parse.text missing");
        }
        return data.parse.text;
    }

    /**
     * 从渲染后的页面 HTML 中提取 5★ / 4★ Up 名单。
     * 依赖 "Drop Rate Boost: 5✦ Character" / "4✦ Characters" 小节里的链接。
     */
    function extractFeatured(html) {
        const doc = new DOMParser().parseFromString(html, "text/html");
        const result = { featured5: [], featured4: [] };
        const headings = [...doc.querySelectorAll("h2, h3, h4")];
        for (const heading of headings) {
            const label = (heading.textContent || "").replace(/\s+/g, " ").trim();
            const is5 = /Drop Rate Boost:\s*5/i.test(label);
            const is4 = /Drop Rate Boost:\s*4/i.test(label);
            if (!is5 && !is4) continue;
            const names = [];
            let node = heading.nextElementSibling;
            while (node && !/^H[1-6]$/.test(node.tagName)) {
                node.querySelectorAll('a[href^="/wiki/"]').forEach((anchor) => {
                    const title = (anchor.getAttribute("title") || "").trim();
                    if (!title) return;
                    if (title.includes(":")) return;
                    if (NON_ITEM_LINKS.has(title)) return;
                    names.push(title);
                });
                node = node.nextElementSibling;
            }
            const unique = [...new Set(names)];
            if (is5) result.featured5.push(...unique);
            if (is4) result.featured4.push(...unique);
        }
        result.featured5 = [...new Set(result.featured5)];
        result.featured4 = [...new Set(result.featured4)];
        return result;
    }

    function extractVersion(html) {
        const doc = new DOMParser().parseFromString(html, "text/html");
        const text = (doc.body && doc.body.textContent) || "";
        const match = text.match(/Version\s+(\d+\.\d+)/i);
        return match ? match[1] : null;
    }

    async function runPool(items, limit, worker) {
        let cursor = 0;
        const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
            while (true) {
                const index = cursor++;
                if (index >= items.length) return;
                await worker(items[index], index);
                await sleep(DELAY_MS);
            }
        });
        await Promise.all(runners);
    }

    function downloadJson(payload, filename) {
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
    }

    // ------------------------------------------------------------------
    console.log("[AGHGC] fetching categories...");
    const titleSet = new Set();
    for (const category of CATEGORIES) {
        const titles = await getCategoryMembers(category);
        console.log(`[AGHGC] ${category}: ${titles.length}`);
        titles.forEach((title) => titleSet.add(title));
    }
    const allTitles = [...titleSet].sort();
    console.log(`[AGHGC] unique pages: ${allTitles.length}`);

    console.log("[AGHGC] fetching wikitext...");
    const wikitextByTitle = {};
    for (let i = 0; i < allTitles.length; i += BATCH_SIZE) {
        const batch = allTitles.slice(i, i + BATCH_SIZE);
        const data = await getWikitextBatch(batch);
        Object.assign(wikitextByTitle, data);
        console.log(`[AGHGC] wikitext ${Math.min(i + BATCH_SIZE, allTitles.length)}/${allTitles.length}`);
    }

    console.log("[AGHGC] fetching rendered pages for featured lists...");
    const rows = [];
    const errors = [];
    let completed = 0;
    await runPool(allTitles, CONCURRENCY, async (title) => {
        try {
            const wikitext = wikitextByTitle[title];
            if (!wikitext) throw new Error("no wikitext");
            const params = parseWarpTemplate(wikitext.text);
            if (!params) throw new Error("no {{Warp}} template");
            const html = await getRenderedPage(title);
            const featured = extractFeatured(html);
            const version = extractVersion(html);
            rows.push({
                title,
                name: params.name || title.split("/")[0],
                type: params.type || null,
                duration: params.duration || null,
                version,
                time_start: params.time_start || null,
                time_start_offset: params.time_start_offset || null,
                time_end: params.time_end || null,
                time_end_offset: params.time_end_offset || null,
                time_known: params.time_known || null,
                featured5: featured.featured5,
                featured4: featured.featured4,
                revid: wikitext.revid,
                revision_timestamp: wikitext.timestamp,
                url: `${location.origin}/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`
            });
        } catch (error) {
            errors.push({ title, error: String(error && error.message || error) });
        } finally {
            completed += 1;
            if (completed % 10 === 0 || completed === allTitles.length) {
                console.log(`[AGHGC] pages ${completed}/${allTitles.length}`);
            }
        }
    });

    rows.sort((a, b) => String(a.time_start || "").localeCompare(String(b.time_start || "")));
    const payload = {
        generated_at: new Date().toISOString(),
        wiki: location.origin,
        categories: CATEGORIES,
        count: rows.length,
        errors,
        rows
    };
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    downloadJson(payload, `aghgc-fandom-warps-${stamp}.json`);
    console.log(`[AGHGC] done: ${rows.length} rows, ${errors.length} errors. JSON downloaded.`);
})().catch((error) => {
    console.error("[AGHGC] export failed:", error);
});
