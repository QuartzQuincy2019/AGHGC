/**
 * 
 * @param {string} dateStr - 日期字符串(YYYY-MM-dd)
 * @returns 简化儒略日(MJD)
 */
function dateStringToMJD(dateStr) {
    const [year, month, day] = dateStr.split('-').map(Number);
    let y = year;
    let m = month;

    // 处理月份为1月或2月的情况
    if (m < 3) {
        y -= 1;
        m += 12;
    }

    // 计算格里高利历的参数
    const a = Math.floor(y / 100);
    const b = 2 - a + Math.floor(a / 4);

    // 计算儒略日（JD）
    const jd = Math.floor(365.25 * (y + 4716))
        + Math.floor(30.6001 * (m + 1))
        + day + b - 1524.5;

    // 转换为简化儒略日（MJD）
    const mjd = jd - 2400000.5;
    return mjd;
}


/**
 * 游戏服务器时区：UTC+8（Asia/Shanghai）。
 */
const SERVER_UTC_OFFSET_MINUTES = 8 * 60;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function pad2(value) {
    return String(value).padStart(2, "0");
}

/**
 * 解析日期/时间字符串。
 * 支持 "YYYY-MM-DD"、"YYYY-MM-DD HH:mm[:ss]"、ISO 8601（带 Z 或 ±HH:mm）；
 * 不带时区时按服务器时间 UTC+8 解释。
 * @param {string} input
 * @returns {Date|null}
 */
function parseDateTimeString(input) {
    if (input == null) return null;
    const text = String(input).trim();
    const match = text.match(
        /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?(?:\s*(Z|[+-]\d{2}:?\d{2}))?$/
    );
    if (!match) {
        const fallback = new Date(text);
        return isNaN(fallback.getTime()) ? null : fallback;
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const hour = match[4] ? Number(match[4]) : 0;
    const minute = match[5] ? Number(match[5]) : 0;
    const second = match[6] ? Number(match[6]) : 0;
    let offsetMinutes = SERVER_UTC_OFFSET_MINUTES;
    if (match[7]) {
        if (match[7] === "Z") {
            offsetMinutes = 0;
        } else {
            const tz = match[7].match(/^([+-])(\d{2}):?(\d{2})$/);
            offsetMinutes = (tz[1] === "+" ? 1 : -1) * (Number(tz[2]) * 60 + Number(tz[3]));
        }
    }
    const utcMs = Date.UTC(year, month - 1, day, hour, minute, second) - offsetMinutes * 60000;
    return new Date(utcMs);
}

/**
 * 按服务器时区（UTC+8）格式化。
 * @param {Date} date
 * @param {boolean} withSeconds
 * @returns {string}
 */
function formatServerDateTime(date, withSeconds = false) {
    if (!date || isNaN(date.getTime())) return "—";
    const shifted = new Date(date.getTime() + SERVER_UTC_OFFSET_MINUTES * 60000);
    const y = shifted.getUTCFullYear();
    const mo = pad2(shifted.getUTCMonth() + 1);
    const d = pad2(shifted.getUTCDate());
    const h = pad2(shifted.getUTCHours());
    const mi = pad2(shifted.getUTCMinutes());
    const s = pad2(shifted.getUTCSeconds());
    return `${y}-${mo}-${d} ${h}:${mi}${withSeconds ? ":" + s : ""}`;
}

/**
 * 将毫秒差格式化为 "Xd HHh MMm SSs"。
 * @param {number} ms
 * @returns {string}
 */
function formatCountdown(ms) {
    const total = Math.floor(Math.abs(ms) / 1000);
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    return `${days}d ${pad2(hours)}h ${pad2(minutes)}m ${pad2(seconds)}s`;
}

/**
 * 
 * @param {Date} _date 
 * @returns 
 */
function dateToMJD(_date) {
    if (typeof _date == 'string') {
        // let reg = new RegExp("/\d{4}-\d{1,2}-\d{1,2}/gm");
        // if (reg.test(_date) == true) 
        return dateStringToMJD(_date);
    }
    // 以服务器时区（UTC+8）取日期，避免玩家本地时区导致“今天”错位
    return dateStringToMJD(formatServerDateTime(_date, false).slice(0, 10));
}

function MJDToDateString(mjd) {
    return new Date((mjd - 40587) * 86400000).toISOString().slice(0, 10);
}