var E_M3_Input = document.getElementById("M3_Input");
var E_M3_Result = document.getElementById("M3_E_Result");
const reg_Date = /\d{4}-\d{2}-\d{2}/g;
const reg_Version = /\d\.\d/g
const reg_SpecialVersion_Plus = /(\+)/g
const reg_SpecialVersion_Minus = /(-)/g
var test_Date;
var test_Version;
var test_SpecialVersion;
{
    let vm = new VersionManager();
    var thisStage = vm.detectStage(TODAY, Object.values(NORMAL_VERSIONS))[0];
}

E_M3_Input.addEventListener("input", () => {
    var getValue = E_M3_Input.value;
    // 带时间的输入：`YYYY-MM-DD HH:mm[:ss]`，按绝对时刻查询
    const dateTimeMatch = getValue.trim().match(/^(\d{4}-\d{1,2}-\d{1,2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (dateTimeMatch) {
        E_M3_Result.innerHTML = "";
        startM3DateTimeCalculation(getValue.trim());
        return;
    }
    getValue = getValue.replaceAll(/#/g, "@")
        .replaceAll(/(^v)/g, "")
        .replaceAll(/\s+/g, "@")
        .replaceAll(/(年)|(月)/g, "-")
        .replaceAll(/(日)/g, "");
    getValue = getValue.replaceAll(/(?<=\d)(?=上|下)/g, "@")
        .replaceAll(/(上半)|(上)/g, "1")
        .replaceAll(/(下半)|(下)/g, "2");
    test_Date = getValue.search(reg_Date);
    test_Version = getValue.search(reg_Version);
    let pluses = 0, minuses = 0;
    getValue.match(reg_SpecialVersion_Plus) == null ? pluses = 0 : pluses = getValue.match(reg_SpecialVersion_Plus).length;
    getValue.match(reg_SpecialVersion_Minus) == null ? minuses = 0 : minuses = getValue.match(reg_SpecialVersion_Minus).length;
    test_SpecialVersion = pluses - minuses;
    // console.log(test_Date, test_Version, test_SpecialVersion);
    E_M3_Result.innerHTML = "";
    startM3Calculation(getValue);
})
function startM3Calculation(getValue) {
    var vm = new VersionManager();
    const err = "<span class='BoldRed'>" + t("m3VersionNotFound") + "</span>";
    const d1 = t("m3QueriedVersion") + "<span class='EmphasisBlue'>";
    const d2 = "</span><br>";
    if (test_Date == 0) {
        console.log(getValue);
        var foundVersion = vm.detectStage(dateStringToMJD(getValue), Object.values(NORMAL_VERSIONS))[0];
        if (foundVersion) {
            E_M3_Result.innerHTML += d1 + foundVersion.durationCode + "&nbsp;&nbsp;" + phaseText(foundVersion.phaseIndex, foundVersion.phaseCount) + "&nbsp;&nbsp;" + localizedTitle(foundVersion) + d2;
            presentVersionSups(foundVersion);
            presentVersionWith(foundVersion.dateStart, foundVersion.lastDate);
        } else {
            E_M3_Result.innerHTML = err;
        }
        return;
    }
    if (test_Version == 0) {
        var foundVersion = VERSIONS_SET[getValue];
        if (foundVersion) {
            E_M3_Result.innerHTML += d1 + foundVersion.durationCode + "&nbsp;&nbsp;" + phaseText(foundVersion.phaseIndex, foundVersion.phaseCount) + "&nbsp;&nbsp;" + localizedTitle(foundVersion) + d2;
            presentVersionSups(foundVersion);
            presentVersionWith(foundVersion.dateStart, foundVersion.lastDate);
        } else {
            E_M3_Result.innerHTML = err;
        }
        return;
    }
    if (test_SpecialVersion != 0) {
        var currentCodeIndex = OFFICIAL_VERSIONS_KEYS.indexOf(thisStage.durationCode);
        var foundVersion = VERSIONS_SET[OFFICIAL_VERSIONS_KEYS[currentCodeIndex - test_SpecialVersion]];
        // console.log(currentCodeIndex + test_SpecialVersion);
        if (foundVersion) {
            E_M3_Result.innerHTML += d1 + foundVersion.durationCode + "&nbsp;&nbsp;" + phaseText(foundVersion.phaseIndex, foundVersion.phaseCount) + "&nbsp;&nbsp;" + localizedTitle(foundVersion) + d2;
            presentVersionSups(foundVersion);
            presentVersionWith(foundVersion.dateStart, foundVersion.lastDate);
        } else {
            E_M3_Result.innerHTML = err;
        }
        return;
    }
}

function presentVersionSups(foundVersion) {
    var vm = new VersionManager();
    var sups = vm.sups(foundVersion.durationCode);
    var str1 = "";
    var str2 = "";
    if (sups[0].length > 0) {
        for (var i = 0; i < sups[0].length; i++) {
            str1 += localizedName(findItem(sups[0][i])) + "&nbsp;&nbsp;&nbsp;&nbsp;";
        }
        E_M3_Result.innerHTML += t("m3UpCharacters") + "<span class='EmphasisPurple'>" + str1 + "</span><br>";
    }
    if (sups[1].length > 0) {
        for (var i = 0; i < sups[1].length; i++) {
            str2 += localizedName(findItem(sups[1][i])) + "&nbsp;&nbsp;&nbsp;&nbsp;";
        }
        E_M3_Result.innerHTML += t("m3UpLightcones") + "<span class='EmphasisPurple'>" + str2 + "</span><br>";
    }
}


function presentVersionWith(dateStart, dateEnd) {
    if (ofPeriod(TODAY, dateStart, dateEnd) == 1) {
        E_M3_Result.innerHTML += t("m3VersionPast", {days: TODAY - dateEnd, range: MJDToDateString(dateStart) + " ~ " + MJDToDateString(dateEnd)});
    }
    if (ofPeriod(TODAY, dateStart, dateEnd) == 0) {
        E_M3_Result.innerHTML += t("m3VersionOngoing", {started: TODAY - dateStart, left: dateEnd - TODAY});
    }
    if (ofPeriod(TODAY, dateStart, dateEnd) == -1) {
        E_M3_Result.innerHTML += t("m3VersionFuture", {days: dateStart - TODAY, range: MJDToDateString(dateStart) + " ~ " + MJDToDateString(dateEnd)});
    }
}

/**
 * 按绝对时间查询版本/期间。
 * @param {string} value - `YYYY-MM-DD HH:mm[:ss]`
 */
function startM3DateTimeCalculation(value) {
    const target = parseDateTimeString(value);
    if (!target) {
        E_M3_Result.innerHTML = "<span class='BoldRed'>" + t("m3InvalidTime") + "</span>";
        return;
    }
    const vm = new VersionManager();
    const targetMs = target.getTime();
    const foundVersion = vm.detectStageByTime(targetMs, Object.values(NORMAL_VERSIONS))[0];
    if (!foundVersion) {
        E_M3_Result.innerHTML = "<span class='BoldRed'>" + t("m3TimeNotCovered") + "</span>";
        return;
    }
    E_M3_Result.innerHTML += t("m3QueriedTime") + ": <span class='EmphasisBlue'>" + formatServerDateTime(target, false)
        + "</span> (UTC+8)<br>";
    E_M3_Result.innerHTML += t("m3QueriedVersion") + " <span class='EmphasisBlue'>"
        + foundVersion.durationCode + "</span>&nbsp;&nbsp;" + phaseText(foundVersion.phaseIndex, foundVersion.phaseCount) + "&nbsp;&nbsp;" + localizedTitle(foundVersion) + "<br>";
    presentVersionSups(foundVersion);
    presentVersionWithTime(foundVersion, targetMs);
}

/**
 * 输出时间查询对应的期间起止与剩余时间。
 * @param {Version} version
 * @param {number} targetMs
 */
function presentVersionWithTime(version, targetMs) {
    const startMs = version.startDateTime.getTime();
    const endMs = version.endDateTime.getTime();
    const range = version.startTimeString + " ~ " + version.endTimeString + " (UTC+8)"
        + (version.hasExactTime ? "" : " [date-level]");
    if (targetMs < startMs) {
        E_M3_Result.innerHTML += t("m3RangeStarted", {time: formatCountdown(startMs - targetMs), range: range});
    } else if (targetMs > endMs) {
        E_M3_Result.innerHTML += t("m3RangeEnded", {time: formatCountdown(targetMs - endMs), range: range});
    } else {
        E_M3_Result.innerHTML += t("m3RangeOngoing", {time: formatCountdown(endMs - targetMs), range: range});
    }
}
