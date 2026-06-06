// 建立右鍵選單
chrome.runtime.onInstalled.addListener(() => {
  // 創建右鍵選單項目
  chrome.contextMenus.create({
    id: "openSidePanelMenu",
    title: "Prompt4Merry",
    contexts: ["all"]  // 在所有地方都顯示
  });
  
  console.log("右鍵選單已建立");
});

// 當選單被點擊時
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "openSidePanelMenu") {
    // 打開側邊欄
    chrome.sidePanel.open({ tabId: tab.id });
  }
});

// 設置側邊欄的預設狀態
chrome.sidePanel.setOptions({
  enabled: true,
  path: 'sidepanel.html'
});
