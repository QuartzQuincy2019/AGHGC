// ige.js

var E_SideBarButton = document.getElementById('SideBarButton');
var E_SideBar = document.getElementById('SideBar');
var E_IGE_Sidebar_Characters = document.getElementById('IGE_Sidebar_Characters');
var E_IGE_Sidebar_Lightcones = document.getElementById('IGE_Sidebar_Lightcones');

var E_IGE_Title = document.getElementById('IGE_Title');
var E_IGE_Frequency = document.getElementById('IGE_Frequency');
var E_IGE_Frequency_Detail = document.getElementById('IGE_Frequency_Detail');
var E_IGE_ExclusiveLc = document.getElementById('IGE_ExclusiveLc');
var E_IGE_EnglishName = document.getElementById('IGE_EnglishName');
var E_IGE_Path = document.getElementById('IGE_Path');
var E_IGE_InnerCode = document.getElementById('IGE_InnerCode');
var E_IGE_Timer = document.getElementById('IGE_Timer');

var _IGE_Status = {
    selectedItemCode: null
}

function calculateRerun() {
    var rerunCalculations = [];
    for (itemCode of ALL_ITEM_CODES.toRemoved("c000").toRemoved("c001").toRemoved("marH").toRemoved("l000000")) {
        var targetPool = null;
        for (pool in TOTAL_EVENT_WARPS) {
            if (TOTAL_EVENT_WARPS[pool].supCodes().includes(itemCode) || TOTAL_EVENT_WARPS[pool].contents()[2].includes(itemCode)) {
                targetPool = TOTAL_EVENT_WARPS[pool];//最近一次卡池
                break;
            }
        }
        if (targetPool == null) {
            rerunCalculations.push({
                code: itemCode,
                lastRerun: -1//不存在卡池
            });
            continue;
        }
        if (targetPool.getLastDateMjd() < TODAY) {
            rerunCalculations.push({
                code: itemCode,
                lastRerun: targetPool.getLastDateMjd()
            });
        } else {
            rerunCalculations.push({
                code: itemCode,
                lastRerun: 0//尚未到来或正在复刻
            });
        }
    }
    return rerunCalculations.sort((pre, next) => next.lastRerun - pre.lastRerun);
}

function generateItemButton(item) {
    var div = document.createElement('div');
    div.classList.add('SidebarItem', 'InlineItem');
    div.title = localizedName(item);
    if (item.star == 4) div.classList.add("Star4Item");
    if (item.star == 5) div.classList.add("Star5Item");
    let img = document.createElement('img');
    img.src = item.icon;
    checkImageExists(img.src, (exists) => {//检查图片是否存在，不存在则替换为默认图片
        if (!exists) {
            img.src = "img/func/unknown.png";
            div.title += "\u000a图片加载失败、不存在或丢失";
        }
    });
    div.appendChild(img);
    if (item.params.type == "placeholder") {//若item是占位符，则不赋予点击事件
        return div;
    }
    div.onclick = () => {
        _IGE_Status.selectedItemCode = item.code;
        switchPage(item.code);
    }
    return div;
}

function switchPage(code) {
    //清空显示
    E_IGE_ExclusiveLc.innerHTML = "";
    E_IGE_Path.innerText = "";
    E_IGE_InnerCode.innerText = "";
    E_IGE_EnglishName.innerText = "";
    //频率区域
    E_IGE_Frequency.innerText = "";
    E_IGE_Timer.innerHTML = "";
    E_IGE_Frequency_Detail.innerHTML = "";
    //填充显示
    let item = findItem(code);
    if (isCharacter(item)) {
        E_IGE_Path.innerText = lang[LANGUAGE]._Path[item.path] + " - " + lang[LANGUAGE]._CombatType[item.combatType];
        if (item.star == 5) {
            if (item.params.exclusiveLc) {
                let exclusiveLc = findItem(item.params.exclusiveLc);
                E_IGE_ExclusiveLc.innerHTML += lang[LANGUAGE].exclusive_lc + ": <span class='BoldBlue'>" + localizedName(exclusiveLc) + "</span>";
                E_IGE_ExclusiveLc.appendChild(generateItemButton(exclusiveLc));
            }
        }
    }
    if (isLightcone(item)) {
        E_IGE_Path.innerText = lang[LANGUAGE]._Path[item.path];
        if (item.star == 5) {
            let exclusiveCh = findItem(findExclusiveCharacterCode(item.code));
            if (exclusiveCh != null) {
                E_IGE_ExclusiveLc.innerHTML += lang[LANGUAGE].exclusive_ch + ": <span class='BoldBlue'>" + localizedName(exclusiveCh) + "</span>";
                E_IGE_ExclusiveLc.appendChild(generateItemButton(exclusiveCh));
            }
        }
    }
    var pools = [];
    for (pool in TOTAL_EVENT_WARPS) {
        if (TOTAL_EVENT_WARPS[pool].supCodes().includes(code) || TOTAL_EVENT_WARPS[pool].contents()[2].includes(code)) {
            pools.push(TOTAL_EVENT_WARPS[pool]);
        }
    }
    // 先看最新卡池，避免历史上已结束的复刻抢先显示“上次复刻”。
    pools.sort((a, b) => b.getStartDateTime().getTime() - a.getStartDateTime().getTime());
    for (var i = 0; i < pools.length; i++) {
        let li = document.createElement("div");
        li.innerHTML += "&nbsp;[" + (i + 1) + "]<br>";
        li.innerHTML += pools[i].getInfo();
        li.innerHTML += "<br>";
        for (const supCode of pools[i].supCodes()) {
            li.appendChild(generateItemButton(findItem(supCode)));
        }
        for (const rupCode of pools[i].contents()[2]) {
            li.appendChild(generateItemButton(findItem(rupCode)));
        }
        E_IGE_Frequency_Detail.append(li);
    }
    if (pools.length > 0) {
        const nowMs = Date.now();
        for (pool of pools) {
            if (pool.code == "C3_4_A-1" || pool.code == "C3_4_A-2" || pool.code == "L3_4_A-1" || pool.code == "L3_4_A-2") {
                continue;
            }
            const startMs = pool.getStartDateTime().getTime();
            const endMs = pool.getEndDateTime().getTime();
            if (pool.permanent || (VERSIONS_SET[pool.versionInfo] && VERSIONS_SET[pool.versionInfo].isPermanent)) {
                if (nowMs >= startMs) {
                    E_IGE_Timer.innerHTML = "<span class='BoldBlue'>" + lang[LANGUAGE].ige_currentlyRerunning + "</span> · " + t("permanent");
                } else {
                    E_IGE_Timer.innerHTML = t("startsIn") + " " + formatCountdown(startMs - nowMs);
                }
                break;
            }
            if (nowMs >= startMs && nowMs <= endMs) {
                E_IGE_Timer.innerHTML = "<span class='BoldBlue'>" + lang[LANGUAGE].ige_currentlyRerunning + "</span>"
                    + " · " + t("endsIn") + " " + formatCountdown(endMs - nowMs);
                break;
            }
            if (nowMs > endMs) {//今天在结束日期之后
                let diff = Math.floor((nowMs - endMs) / MS_PER_DAY);
                //上次复刻天数
                E_IGE_Timer.innerHTML = lang[LANGUAGE].lastRerun + ": <span class='BoldBlue'>" + diff + "</span> " + lang[LANGUAGE].daysAgo;
                break;
            }
            if (nowMs < startMs) {
                E_IGE_Timer.innerHTML = t("startsIn") + " " + formatCountdown(startMs - nowMs);
                break;
            }
        }
    }
    E_IGE_Frequency.innerText = lang[LANGUAGE].ige_frequency + ": " + pools.length;
    E_IGE_Title.innerText = localizedName(item);
    E_IGE_EnglishName.innerText = item.fullName["en"];
    E_IGE_InnerCode.innerText = item.code;
    E_IGE_InnerCode.dataset.label = t("codeInAghgc");
}

function classifyCharacters(mode) {
    var classifiedCharacters = [];
    var removedCharacters = CHARACTER_CODES.toRemoved("c000").toRemoved("c001").toRemoved("marH");
    switch (mode) {
        case "_Path": {
            for (const pathCode of Object.values(Path)) {
                let thisClass = removedCharacters.filter(code => findItem(code).path == pathCode);
                classifiedCharacters.push({
                    classificationIdentifier: pathCode,
                    content: thisClass
                });
            }
            break;
        }
        case "_CombatType": {
            for (const combatTypeCode of Object.values(CombatType)) {
                let thisClass = removedCharacters.filter(code => findItem(code).combatType == combatTypeCode);
                classifiedCharacters.push({
                    classificationIdentifier: combatTypeCode,
                    content: thisClass
                });
            }
            break;
        }
        case "_Party": {
            for (const partyCode of Object.values(Party)) {
                let thisClass = removedCharacters.filter(code => findItem(code).params.party == partyCode);
                classifiedCharacters.push({
                    classificationIdentifier: partyCode,
                    content: thisClass
                });
            }
            break;
        }
        default: throw new Error("Unknown classify mode: " + mode);
    }
    return {
        classified: classifiedCharacters,
        standard: mode
    };//分类对象
}

function classifyLightcones(mode) {
    var classifiedLightcones = [];
    var removedLightcones = LIGHTCONE_CODES.toRemoved("l000000").toRemoved("NOTAVAI");
    switch (mode) {
        case "_Path": {
            for (const pathCode of Object.values(Path)) {
                let thisClass = removedLightcones.filter(code => findItem(code).path == pathCode);
                classifiedLightcones.push({
                    classificationIdentifier: pathCode,
                    content: thisClass
                });
            }
            break;
        }
        default: throw new Error("Unknown classify mode: " + mode);
    }
    return {
        classified: classifiedLightcones,
        standard: mode
    };//分类对象
}

function switchIgeLanguage() {
    if (LANGUAGE == "en") {
        LANGUAGE = "jp";
    } else if (LANGUAGE == "jp") {
        LANGUAGE = "zh-CN";
    } else {
        LANGUAGE = "en";
    }
    sidebarCharacterReclassify();
    fillItemArea(classifyLightcones("_Path"), E_IGE_Sidebar_Lightcones);
    let code = _IGE_Status.selectedItemCode;
    if (code != null) switchPage(code);
}