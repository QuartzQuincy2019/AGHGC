// version.js
// Jul.30,2025改版


/**
 * 精确时间覆盖表（服务器时间 UTC+8）。
 * 键为 durationCode，例如 "4.7@1"；未登记的期间回退为“日期级”（00:00 ~ 23:59:59）。
 * 示例（来自 Fandom 卡池页 / 官方公告）：
 * "4.7@1": { start: "2026-11-11T11:00:00+08:00", end: "2026-12-02T11:59:59+08:00" },
 * "4.7@2": { start: "2026-12-02T12:00:00+08:00", end: "2026-12-22T15:00:00+08:00" },
 */
var VERSION_TIME_OVERRIDES = {};


class Duration {
    durationCode;//期间代号
    dateStart;
    last;
    isPermanent;
    startIso = null;
    endIso = null;
    phaseLabel = "";
    phaseIndex = 0;
    phaseCount = 0;
    /**
     * 
     * @param {string} _durationCode 
     * @param {number} _dateStart - 开始日期（MJD）
     * @param {number} _last - 持续时间（天）
     * @param {boolean} isPermanent - 是否为永久期限
     */
    constructor(_durationCode, _dateStart, _last, isPermanent = false) {
        this.durationCode = _durationCode;
        this.dateStart = _dateStart;
        this.last = _last;
        this.isPermanent = isPermanent;
    }

    /**
     * 获取期限的最后一天（MJD）
     */
    get lastDate() {
        return this.dateStart + this.last - 1;
    }

    get stringLastDate() {
        return MJDToDateString(this.lastDate);
    }

    get date() {
        return MJDToDateString(this.dateStart);
    }

    /**
     * 精确时间覆盖（若有）。
     * @returns {{start?: string, end?: string}|null}
     */
    get timeOverride() {
        return VERSION_TIME_OVERRIDES[this.durationCode] || null;
    }

    /**
     * 是否两个端点都有精确时间。
     */
    get hasExactTime() {
        if (this.startIso && (this.endIso || this.isPermanent)) return true;
        const o = this.timeOverride;
        return !!(o && o.start && o.end);
    }

    /**
     * 开始时间（Date，绝对时刻）。无精确数据时回退到日期 00:00（UTC+8）。
     */
    get startDateTime() {
        if (this.startIso) return parseDateTimeString(this.startIso);
        const o = this.timeOverride;
        if (o && o.start) return parseDateTimeString(o.start);
        return parseDateTimeString(this.date + " 00:00:00");
    }

    /**
     * 结束时间（Date，绝对时刻）。无精确数据时回退到日期 23:59:59（UTC+8）。
     * 永久期限返回 Date 最大值。
     */
    get endDateTime() {
        if (this.isPermanent) return new Date(8640000000000000);
        if (this.endIso) return parseDateTimeString(this.endIso);
        const o = this.timeOverride;
        if (o && o.end) return parseDateTimeString(o.end);
        return parseDateTimeString(this.stringLastDate + " 23:59:59");
    }

    get startTimeString() {
        return formatServerDateTime(this.startDateTime, false);
    }

    get endTimeString() {
        if (this.isPermanent) return "Permanent";
        return formatServerDateTime(this.endDateTime, false);
    }
}

class DurationManager {
    /**
     * 检查指定日期是否在某个期限内
     * @param {number} targetDate - 指定日期（MJD）
     * @param {Duration} duration - 期限对象的实例
     * @returns 
     */
    isDuring = function (targetDate, duration) {
        if (targetDate < duration.dateStart) {
            return false;
        } else if (duration.isPermanent) {
            return true;
        } else {
            return targetDate <= duration.lastDate;
        }
    }

    /**
     * 按照开始日期对多个期限正序排序
     * @param  {Array[Duration]} durations - 多个期限对象的实例
     * @returns 
     */
    sortDurationsByStart = function (durations) {
        return durations.sort((a, b) => a.dateStart - b.dateStart);
    }
}


class Version extends Duration {
    session;
    mainVersion;
    versionTitle = {};
    constructor(_versionCode, _session, _dateStart, _last, _isPermanent, _versionTitle = { "zh-CN": "??????", "en": "??????", "jp": "??????" }) {
        super("" + _versionCode + "@" + _session, dateStringToMJD(_dateStart), _last, _isPermanent);
        this.session = _session;
        this.mainVersion = _versionCode;
        this.versionTitle = _versionTitle;
    }

    static fromRecord(record) {
        const start = parseDateTimeString(record.start);
        const startDate = dateToMJD(start);
        const end = record.end ? parseDateTimeString(record.end) : null;
        const last = end ? (dateToMJD(end) - startDate + 1) : 0;
        const version = new Version(record.mainVersion, record.session, MJDToDateString(startDate), last, !!record.permanent, record.title);
        version.startIso = record.start;
        version.endIso = record.end || null;
        version.phaseLabel = record.phaseLabel || "";
        version.phaseIndex = record.phaseIndex || 0;
        version.phaseCount = record.phaseCount || 0;
        return version;
    }
}
// 上半卡池的结束当天应算作下半卡池的开始，例如
// 3.5@1的结束日期是2025-09-01，但实际交接时间是2025-09-02 11:59。
// 3.5@2的开始日期是2025-09-02，实际开始时间是2025-09-02 12:00。

var NORMAL_VERSIONS = {};

var SPECIAL_VERSIONS = {};

// Fandom-derived authoritative version phases. The legacy table above is kept
// only as a fallback for direct version.js use without canonical-data.js.
if (typeof CANONICAL_VERSIONS !== "undefined") {
    const normal = {}, special = {};
    for (const record of CANONICAL_VERSIONS) {
        const version = Version.fromRecord(record);
        if (record.permanent) special[version.durationCode] = version;
        else normal[version.durationCode] = version;
    }
    NORMAL_VERSIONS = normal;
    SPECIAL_VERSIONS = special;
}

class VersionManager extends DurationManager {

    /**
     * 
     * @param {number} mjd 
     * @param {array[Version]} references - 版本对象的实例的数组
     * @returns 
     */
    detectStage = function (mjd, references) {
        var output = [];
        for (const eachVersion of references) {
            if (this.isDuring(mjd, eachVersion)) {
                output.push(eachVersion);
            }
        }
        return output;
    }

    /**
     * 按绝对时间（毫秒）检测所处期间。
     * 有精确时间时按 UTC+8 的起止时刻判断；否则回退日期级 00:00 ~ 23:59:59。
     * @param {number} timestamp
     * @param {Array[Version]} references
     * @returns {Array[Version]}
     */
    detectStageByTime = function (timestamp, references) {
        var output = [];
        for (const eachVersion of references) {
            const start = eachVersion.startDateTime.getTime();
            const end = eachVersion.endDateTime.getTime();
            if (timestamp >= start && timestamp <= end) {
                output.push(eachVersion);
            }
        }
        return output;
    }

    /**
     * 获取当期版本的五星Up角色和光锥的内部代码
     * @param {string} durationCode 版本代号
     * @returns [角色内部代码[], 光锥内部代码[]]
     */
    sups = function (durationCode) {
        var c = getVersionSupCharacters(durationCode);
        var l = getVersionSupLightcones(durationCode);
        return [c, l];
    }
}

/**
 * 全部版本组成的对象，包括键值对
 */
var VERSIONS_SET = { ...NORMAL_VERSIONS, ...SPECIAL_VERSIONS };

var globalVersionManager = new VersionManager();
/**
 * 全部版本组成的数组，按由新到旧排序。
 * @type {Array[Version]}
 */
var ALL_VERSIONS = globalVersionManager.sortDurationsByStart(Object.values({ ...NORMAL_VERSIONS, ...SPECIAL_VERSIONS })).reverse();

var ALL_MAIN_VERSION_CODE = [...new Set(ALL_VERSIONS.map((eachVersion) => eachVersion.mainVersion))];


var OFFICIAL_VERSIONS_KEYS = Object.keys(VERSIONS_SET).sort((a, b) => VERSIONS_SET[b].dateStart - VERSIONS_SET[a].dateStart);

var CURRENT_STAGE = "";
