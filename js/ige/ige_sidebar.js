// ige_sidebar.js

function toggleSideBarLayout() {
    if (window.innerWidth <= 768) {//移动端
        E_SideBar.style.display = "none";
        E_SideBarButton.style.display = "block";//显示按钮
    } else {//非移动端
        E_SideBar.style.display = "block";
        E_SideBarButton.style.display = "none";//隐藏按钮
    }
}
toggleSideBarLayout();

function hasSideBar() {
    if (E_SideBar.style.display === "none") {
        return false;
    } else {
        return true;
    }
}

function toggleSideBar() {
    if (window.innerWidth > 768) return;
    if (hasSideBar()) {//若有，则隐藏
        E_SideBar.style.display = "none";//隐藏侧边栏
        E_SideBarButton.innerHTML = "&#9776;";
    } else {
        E_SideBar.style.display = "block";//显示侧边栏
        E_SideBarButton.innerHTML = "&#10005;";
    }
}
toggleSideBar(); toggleSideBar();

E_SideBarButton.onclick = () => {
    toggleSideBar();
}

window.addEventListener('resize', function () {
    toggleSideBarLayout(); toggleSideBar(); toggleSideBar();
});



//E_IGE_Sidebar_Characters
function fillItemArea(classificationObj, itemArea) {
    itemArea.innerHTML = "";//清空
    for (let i = 0; i < classificationObj.classified.length; i++) {//对每一个类单独处理
        var itemGroup = document.createElement('div');
        itemGroup.classList.add('SidebarItemGroup');
        var itemGroupTitle = document.createElement('div');
        itemGroupTitle.classList.add('SidebarItemGroupTitle');
        itemGroupTitle.innerText = lang[LANGUAGE][classificationObj.standard][classificationObj.classified[i].classificationIdentifier];//分类标题
        itemGroup.appendChild(itemGroupTitle);
        itemGroup.appendChild(document.createElement('hr'));
        var gridArea = document.createElement('div');
        gridArea.classList.add('SidebarItemGrid');
        for (let j = 0; j < classificationObj.classified[i].content.length; j++) {//对每个类的每个元素处理
            const thisItem = findItem(classificationObj.classified[i].content[j]);
            let gridItem = document.createElement('div');
            gridItem.title = localizedName(thisItem) + " (" + lang[LANGUAGE]._Path[thisItem.path] + ")";
            gridItem.classList.add('SidebarItem');
            gridItem.onclick = () => {
                _IGE_Status.selectedItemCode = thisItem.code;
                if (isCharacter(thisItem)) {
                    _IGE_Status.selectedItemType = "Character";
                } else if (isLightcone(thisItem)) {
                    _IGE_Status.selectedItemType = "LightCone";
                }
                switchPage(thisItem.code);
            }
            if (thisItem.star == 4) gridItem.classList.add("Star4Item");
            if (thisItem.star == 5) gridItem.classList.add("Star5Item");
            let img = document.createElement('img');
            img.src = thisItem.icon;
            checkImageExists(img.src, (exists) => {//检查图片是否存在，不存在则替换为默认图片
                if (!exists) {
                    img.src = "img/func/unknown.png";
                    gridItem.title += "\u000a图片加载失败、不存在或丢失";
                }
            });
            gridItem.appendChild(img);
            gridArea.appendChild(gridItem);
        }
        itemGroup.appendChild(gridArea);
        itemArea.appendChild(itemGroup);
    }
}
fillItemArea(classifyCharacters("_Party"), E_IGE_Sidebar_Characters);
fillItemArea(classifyLightcones("_Path"), E_IGE_Sidebar_Lightcones);

function sidebarCharacterReclassify() {
    let select = document.getElementById("CharacterReclassify");
    let classification = select.value;
    fillItemArea(classifyCharacters(classification), E_IGE_Sidebar_Characters);
}

// 默认展示第一个可查询角色，避免初始页面只显示占位内容
{
    const firstCode = CHARACTER_CODES.filter(code => code !== "c000" && code !== "c001")[0];
    if (firstCode) {
        _IGE_Status.selectedItemCode = firstCode;
        switchPage(firstCode);
    }
}