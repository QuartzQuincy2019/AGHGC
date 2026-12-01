var LANGUAGE = (() => {
    try {
        const fromUrl = new URLSearchParams(location.search).get("lang");
        const stored = localStorage.getItem("aghgc-language");
        const code = fromUrl || stored || "en";
        return ["en", "zh-CN", "jp"].includes(code) ? code : "en";
    } catch (e) {
        return "en";
    }
})();
var testMaximum = 100000;

/**
 * 今天对应的简化儒略日(MJD)
 */
var TODAY = 0;
{
    let now = new Date();
    TODAY = dateToMJD(now);
}
// TODAY=60870;

const BOXED_COLUMN = 15;//每行展示的记录数
const PRECISION = 5; //概率显示精度(百分比小数点后x位)
const SIMULATION_TIMES = 10000; //模拟次数
const MAX_WORKERS = Math.min(navigator.hardwareConcurrency || 4, 10);