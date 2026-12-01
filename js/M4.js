// M4.js
// Exact joint probability for a character target and a signature Light Cone target.
// State: (5-star pity, guarantee, copies). Four strategies:
//   cfirst, lfirst, reserve-c(X), reserve-l(X).
// No 4-star items, no collaboration banners.

var M4 = {
    g: {
        [PoolType.Character]: 0.5625,
        [PoolType.LightCone]: 0.78125
    },
    pityMax: {
        [PoolType.Character]: 89,
        [PoolType.LightCone]: 79
    }
};

function m4Key(pity, guar, copies) {
    return pity + "|" + guar + "|" + copies;
}

function m4Add(map, key, value) {
    if (value === 0) return;
    map.set(key, (map.get(key) || 0) + value);
}

function m4Advance(states, type, target) {
    const out = new Map();
    let hit = 0;
    for (const [key, probability] of states) {
        const [pity, guar, copies] = key.split("|").map(Number);
        const p5 = calculateSProbability(pity, type);
        const upShare = guar ? 1 : M4.g[type];
        const upProb = probability * p5 * upShare;
        const missProb = probability * p5 * (1 - upShare);
        if (copies + 1 >= target) {
            hit += upProb;
        } else {
            m4Add(out, m4Key(0, 0, copies + 1), upProb);
        }
        if (missProb > 0) m4Add(out, m4Key(0, 1, copies), missProb);
        const noFive = probability * (1 - p5);
        if (noFive > 0) m4Add(out, m4Key(Math.min(pity + 1, M4.pityMax[type]), guar, copies), noFive);
    }
    return { states: out, hit: hit };
}

function m4BuildFirst(type, target, pity, guar, maxPulls, snapshotAt = null) {
    let states = new Map([[m4Key(pity, guar ? 1 : 0, 0), 1]]);
    const first = new Array(maxPulls + 1).fill(0);
    let snapshot = snapshotAt === 0 ? new Map(states) : null;
    for (let n = 1; n <= maxPulls; n++) {
        const step = m4Advance(states, type, target);
        states = step.states;
        first[n] = step.hit;
        if (n === snapshotAt) snapshot = new Map(states);
    }
    const cum = new Array(maxPulls + 1).fill(0);
    for (let n = 1; n <= maxPulls; n++) cum[n] = cum[n - 1] + first[n];
    return { first: first, cum: cum, snapshot: snapshot };
}

function m4FromStates(states, type, target, maxPulls) {
    let current = new Map(states);
    const first = new Array(maxPulls + 1).fill(0);
    for (let n = 1; n <= maxPulls; n++) {
        const step = m4Advance(current, type, target);
        current = step.states;
        first[n] = step.hit;
    }
    const cum = new Array(maxPulls + 1).fill(0);
    for (let n = 1; n <= maxPulls; n++) cum[n] = cum[n - 1] + first[n];
    return { first: first, cum: cum };
}

function m4Summary(completion, joint) {
    const total = joint > 0 ? joint : completion.reduce((a, b) => a + b, 0);
    if (total <= 0) return { joint: 0, expected: null, median: null, p90: null, p95: null, p99: null };
    let expected = 0;
    for (let n = 0; n < completion.length; n++) expected += n * completion[n];
    expected /= total;
    function percentile(q) {
        let acc = 0;
        for (let n = 0; n < completion.length; n++) {
            acc += completion[n];
            if (acc >= q * total) return n;
        }
        return completion.length - 1;
    }
    return {
        joint: total,
        expected: expected,
        median: percentile(0.5),
        p90: percentile(0.9),
        p95: percentile(0.95),
        p99: percentile(0.99)
    };
}

function m4CFirst(P, cTarget, cPity, cGuar, nTarget, lPity, lGuar) {
    const C = m4BuildFirst(PoolType.Character, cTarget, cPity, cGuar, P);
    if (nTarget === 0) {
        return { completion: C.first, joint: C.cum[P], mC: C.cum[P], mL: 0, strategy: "cfirst" };
    }
    const L = m4BuildFirst(PoolType.LightCone, nTarget, lPity, lGuar, P);
    const completion = new Array(P + 1).fill(0);
    for (let t = 1; t <= P; t++) {
        if (!C.first[t]) continue;
        for (let s = 1; t + s <= P; s++) {
            if (L.first[s]) completion[t + s] += C.first[t] * L.first[s];
        }
    }
    const joint = completion.reduce((a, b) => a + b, 0);
    return { completion: completion, joint: joint, mC: C.cum[P], mL: joint, strategy: "cfirst" };
}

function m4LFirst(P, cTarget, cPity, cGuar, nTarget, lPity, lGuar) {
    const L = m4BuildFirst(PoolType.LightCone, nTarget, lPity, lGuar, P);
    if (nTarget === 0) return m4CFirst(P, cTarget, cPity, cGuar, 0, lPity, lGuar);
    const C = m4BuildFirst(PoolType.Character, cTarget, cPity, cGuar, P);
    const completion = new Array(P + 1).fill(0);
    for (let t = 1; t <= P; t++) {
        if (!L.first[t]) continue;
        for (let s = 1; t + s <= P; s++) {
            if (C.first[s]) completion[t + s] += L.first[t] * C.first[s];
        }
    }
    const joint = completion.reduce((a, b) => a + b, 0);
    return { completion: completion, joint: joint, mC: joint, mL: L.cum[P], strategy: "lfirst" };
}

function m4ReserveC(P, X, cTarget, cPity, cGuar, nTarget, lPity, lGuar) {
    if (nTarget === 0) return m4CFirst(P, cTarget, cPity, cGuar, 0, lPity, lGuar);
    const cut = P - X;
    const L = m4BuildFirst(PoolType.LightCone, nTarget, lPity, lGuar, P, cut);
    const C = m4BuildFirst(PoolType.Character, cTarget, cPity, cGuar, P);
    const Lrest = m4FromStates(L.snapshot || new Map(), PoolType.LightCone, nTarget, X);
    const completion = new Array(P + 1).fill(0);
    let early = 0, late = 0;
    for (let t = 1; t <= cut; t++) {
        if (!L.first[t]) continue;
        for (let s = 1; t + s <= P; s++) {
            if (C.first[s]) completion[t + s] += L.first[t] * C.first[s];
        }
        early += L.first[t] * C.cum[P - t];
    }
    for (let t = 1; t <= X; t++) {
        if (!C.first[t]) continue;
        for (let r = 1; t + r <= X; r++) {
            if (Lrest.first[r]) completion[cut + t + r] += C.first[t] * Lrest.first[r];
        }
        late += C.first[t] * Lrest.cum[X - t];
    }
    const earlyCum = L.cum[cut];
    const joint = early + late;
    const mC = early + (1 - earlyCum) * C.cum[X];
    const mL = earlyCum + late;
    return { completion: completion, joint: joint, mC: mC, mL: mL, strategy: "reserve-c" };
}

function m4ReserveL(P, X, cTarget, cPity, cGuar, nTarget, lPity, lGuar) {
    if (nTarget === 0) return m4CFirst(P, cTarget, cPity, cGuar, 0, lPity, lGuar);
    const cut = P - X;
    const C = m4BuildFirst(PoolType.Character, cTarget, cPity, cGuar, P, cut);
    const L = m4BuildFirst(PoolType.LightCone, nTarget, lPity, lGuar, P);
    const Crest = m4FromStates(C.snapshot || new Map(), PoolType.Character, cTarget, X);
    const completion = new Array(P + 1).fill(0);
    let early = 0, late = 0;
    for (let t = 1; t <= cut; t++) {
        if (!C.first[t]) continue;
        for (let s = 1; t + s <= P; s++) {
            if (L.first[s]) completion[t + s] += C.first[t] * L.first[s];
        }
        early += C.first[t] * L.cum[P - t];
    }
    for (let t = 1; t <= X; t++) {
        if (!L.first[t]) continue;
        for (let r = 1; t + r <= X; r++) {
            if (Crest.first[r]) completion[cut + t + r] += L.first[t] * Crest.first[r];
        }
        late += L.first[t] * Crest.cum[X - t];
    }
    const earlyCum = C.cum[cut];
    const joint = early + late;
    const mL = early + (1 - earlyCum) * L.cum[X];
    const mC = earlyCum + late;
    return { completion: completion, joint: joint, mC: mC, mL: mL, strategy: "reserve-l" };
}

function m4Analyze(options) {
    const { P, m, n, cPity, cGuar, lPity, lGuar, strategy, X } = options;
    const cTarget = m + 1;
    const nTarget = n;
    let result;
    if (nTarget === 0) {
        result = m4CFirst(P, cTarget, cPity, cGuar, 0, lPity, lGuar);
    } else if (strategy === "cfirst") {
        result = m4CFirst(P, cTarget, cPity, cGuar, nTarget, lPity, lGuar);
    } else if (strategy === "lfirst") {
        result = m4LFirst(P, cTarget, cPity, cGuar, nTarget, lPity, lGuar);
    } else if (strategy === "reserve-c") {
        result = m4ReserveC(P, X, cTarget, cPity, cGuar, nTarget, lPity, lGuar);
    } else {
        result = m4ReserveL(P, X, cTarget, cPity, cGuar, nTarget, lPity, lGuar);
    }
    result.summary = m4Summary(result.completion, result.joint);
    result.curve = [];
    let acc = 0;
    for (let i = 0; i < result.completion.length; i++) {
        acc += result.completion[i];
        if (i === 0 || i === result.completion.length - 1 || i % Math.max(1, Math.ceil(P / 20)) === 0) {
            result.curve.push({ pulls: i, probability: acc });
        }
    }
    return result;
}

// ---------------------------------------------------------------------------
// DOM
// ---------------------------------------------------------------------------

function m4Number(id) { return Number(document.getElementById(id).value); }

function m4ReadInputs() {
    return {
        m: m4Number("M4_M_Input"),
        n: m4Number("M4_N_Input"),
        P: m4Number("M4_Investment"),
        cPity: m4Number("M4_C_Pity_Input"),
        cGuar: m4Number("M4_C_Guar_Input") === 1,
        lPity: m4Number("M4_L_Pity_Input"),
        lGuar: m4Number("M4_L_Guar_Input") === 1,
        strategy: document.getElementById("M4_Strategy_Input").value,
        X: m4Number("M4_Reserve_Input")
    };
}

function m4Validate(v) {
    if (!Number.isInteger(v.m) || v.m < 0) return "m must be a non-negative integer";
    if (!Number.isInteger(v.n) || v.n < 0) return "n must be a non-negative integer";
    if (!Number.isInteger(v.P) || v.P < 0) return "Pulls must be a non-negative integer";
    if (!Number.isInteger(v.cPity) || v.cPity < 0 || v.cPity > 89) return "Character pity must be 0–89";
    if (!Number.isInteger(v.lPity) || v.lPity < 0 || v.lPity > 79) return "Light Cone pity must be 0–79";
    if (["reserve-c", "reserve-l"].includes(v.strategy)) {
        if (!Number.isInteger(v.X) || v.X < 0 || v.X > v.P) return "Reserve X must be 0–P";
    }
    return null;
}

function m4Cost(pulls) {
    const jade = pulls * 160;
    return { jade: jade, rmb: jade / 10 };
}

function m4FormatPct(value) {
    return (value * 100).toFixed(4) + "%";
}

function m4FormatNum(value) {
    if (value === null || value === undefined) return "—";
    return Number(value).toFixed(2);
}

function executeM4() {
    const values = m4ReadInputs();
    const error = m4Validate(values);
    const resultEl = document.getElementById("M4_Result");
    if (error) {
        resultEl.innerHTML = "<p class=\"BoldRed\">" + t("m4Invalid") + " " + error + "</p>";
        return;
    }
    const result = m4Analyze(values);
    const s = result.summary;
    if (s.joint <= 0) {
        resultEl.innerHTML = "<p class=\"BoldRed\">" + t("m4NoSuccess") + "</p>";
        return;
    }
    const cost = m4Cost(s.expected);
    const rows = [
        [t("m4Joint"), m4FormatPct(s.joint)],
        [t("m4CharSuccess"), m4FormatPct(result.mC)],
        [t("m4LcSuccess"), m4FormatPct(result.mL)],
        [t("m4Expected"), m4FormatNum(s.expected) + " " + t("m4PullsSuffix")],
        [t("m4Median"), m4FormatNum(s.median) + " " + t("m4PullsSuffix")],
        [t("m4P90"), m4FormatNum(s.p90) + " " + t("m4PullsSuffix")],
        [t("m4P95"), m4FormatNum(s.p95) + " " + t("m4PullsSuffix")],
        [t("m4P99"), m4FormatNum(s.p99) + " " + t("m4PullsSuffix")],
        [t("m4Cost"), m4FormatNum(cost.jade) + " " + t("m4Jade") + " / " + m4FormatNum(cost.rmb) + " " + t("m4RmbUnit")]
    ];
    let html = "<div class=\"M4Result\"><h3>" + t("m4Results") + "</h3><table class=\"M4Table\">";
    for (const [label, value] of rows) {
        html += "<tr><th>" + label + "</th><td>" + value + "</td></tr>";
    }
    html += "</table><details><summary>" + t("m4Curve") + "</summary><table class=\"M4Table\"><tr><th>Pulls</th><th>P(success)</th></tr>";
    for (const point of result.curve) {
        html += "<tr><td>" + point.pulls + "</td><td>" + m4FormatPct(point.probability) + "</td></tr>";
    }
    html += "</table></details><p class=\"m4Assumption\">" + t("m4Assumption") + " " + t("m4Conditional") + "</p></div>";
    resultEl.innerHTML = html;
}

document.addEventListener("DOMContentLoaded", function () {
    const strategy = document.getElementById("M4_Strategy_Input");
    const reserve = document.getElementById("M4_Reserve_Input");
    function updateReserve() {
        const isReserve = strategy.value === "reserve-c" || strategy.value === "reserve-l";
        reserve.disabled = !isReserve;
        reserve.closest("label").classList.toggle("M4Disabled", !isReserve);
    }
    if (strategy && reserve) {
        strategy.addEventListener("change", updateReserve);
        updateReserve();
    }
});
