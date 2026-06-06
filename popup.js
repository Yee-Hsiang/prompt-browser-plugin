// 全局變數
let categoriesData = [];

// 在目標網頁中填充文本的函數
function fillTextarea(text) {
  let textarea = null;
  let sourceInfo = '';
  
  // 嘗試方法1: 查找 .chatMessage 下的 textarea 元素，class 是 .v-field__input
  const chatMessageContainer = document.querySelector('.chatMessage');
  if (chatMessageContainer) {
    textarea = chatMessageContainer.querySelector('textarea.v-field__input');
    if (textarea) {
      sourceInfo = '.chatMessage > textarea.v-field__input';
    }
  }
  
  // 嘗試方法2: 如果方法1失敗，查找 .sendBar 下的 textarea，class 是 .el-textarea__inner
  if (!textarea) {
    const sendBarContainer = document.querySelector('.sendBar');
    if (sendBarContainer) {
      textarea = sendBarContainer.querySelector('textarea.el-textarea__inner');
      if (textarea) {
        sourceInfo = '.sendBar > textarea.el-textarea__inner';
      }
    }
  }
  
  // 如果找到元素，則填入文本
  if (textarea) {
    // 保存原始值
    const originalValue = textarea.value;
    
    // 設置新值
    textarea.value = text;
    
    // 觸發輸入事件，確保任何監聽該輸入框變更的事件都能被觸發
    const inputEvent = new Event('input', { bubbles: true });
    textarea.dispatchEvent(inputEvent);
    
    // 觸發 change 事件
    const changeEvent = new Event('change', { bubbles: true });
    textarea.dispatchEvent(changeEvent);
    
    // 觸發 focus 事件
    textarea.focus();
    
    // 可視化反饋
    const originalBorder = textarea.style.border;
    textarea.style.border = '2px solid #00a0b0';
    setTimeout(() => {
      textarea.style.border = originalBorder;
    }, 1000);
    
    console.log(`成功在 ${sourceInfo} 中找到並填入 textarea`);
    return true; // 表示成功填入
  }
  
  console.log('找不到符合條件的 textarea 元素');
  return false; // 表示未找到元素
}

// DOM 加載完成後的初始化
document.addEventListener('DOMContentLoaded', function() {
  // 顯示載入中提示
  document.getElementById('categories-container').innerHTML = '<div class="loading">載入中...</div>';
  
  // 載入 prompts.json 檔案
  fetch('prompts.json')
    .then(response => {
      if (!response.ok) {
        throw new Error(`無法載入分類資料: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      categoriesData = data;
      // 初始加載分類清單
      displayCategories();
    })
    .catch(error => {
      console.error('載入分類數據時發生錯誤:', error);
      document.getElementById('categories-container').innerHTML = '<div class="error">載入資料失敗</div>';
    });

  // 綁定返回按鈕事件
  document.querySelector('.back-button').addEventListener('click', function() {
    // 隱藏項目列表，顯示分類列表
    document.getElementById('items-container').classList.add('hidden');
    document.getElementById('categories-container').classList.remove('hidden');
  });
});

// 顯示所有分類
function displayCategories() {
  const categoriesContainer = document.getElementById('categories-container');
  
  // 清空當前內容
  categoriesContainer.innerHTML = '';

  // 添加每個分類卡片
  categoriesData.forEach(category => {
    const categoryCard = document.createElement('div');
    categoryCard.className = 'category-card';
    categoryCard.dataset.categoryId = category.id;
    
    categoryCard.innerHTML = `
      <h3>${category.name}</h3>
    `;
    
    // 點擊分類時顯示項目
    categoryCard.addEventListener('click', function() {
      const categoryId = this.dataset.categoryId;
      displayItems(categoryId);
    });
    
    categoriesContainer.appendChild(categoryCard);
  });
}

// 顯示複製成功的提示
function showCopyNotification(element) {
  // 創建一個提示元素
  const notification = document.createElement('div');
  notification.className = 'copy-notification';
  notification.textContent = '已複製到剪貼簿！';
  
  // 放置到被點擊的元素旁邊
  element.appendChild(notification);
  
  // 顯示動畫
  setTimeout(() => {
    notification.classList.add('show');
  }, 10);
  
  // 兩秒後移除提示
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => {
      element.removeChild(notification);
    }, 300); // 動畫完成後移除元素
  }, 2000);
}

// 顯示特定分類的項目
function displayItems(categoryId) {
  // 查找選中的分類
  const selectedCategory = categoriesData.find(cat => cat.id === categoryId);
  if (!selectedCategory) return;
  
  // 設置分類標題
  document.getElementById('category-title').textContent = selectedCategory.name;
  
  // 獲取項目列表容器
  const itemsListContainer = document.getElementById('items-list');
  
  // 清空當前內容
  itemsListContainer.innerHTML = '';
  
  // 添加每個項目卡片
  selectedCategory.items.forEach(item => {
    const itemCard = document.createElement('div');
    itemCard.className = 'item-card';
    itemCard.dataset.itemId = item.id;
    itemCard.dataset.description = item.description;
    
    itemCard.innerHTML = `
      <h3>${item.name}</h3>
    `;
    
    // 點擊項目時複製描述到剪貼簿，且嘗試填充到特定網頁輸入框
    itemCard.addEventListener('click', function() {
      const description = this.dataset.description;
      
      // 首先複製到剪貼簿
      navigator.clipboard.writeText(description)
        .then(() => {
          // 顯示已複製的提示
          showCopyNotification(this);
          
          // 檢查當前頁面是否是目標網站
          chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            if (tabs[0] && tabs[0].url) {
              const url = new URL(tabs[0].url);
              
              // 檢查是否是目標網站
              if (url.hostname === 'portal2.merry.com.tw') {
                // 注入腳本到當前頁面來查找並填充輸入框
                chrome.scripting.executeScript({
                  target: {tabId: tabs[0].id},
                  function: fillTextarea,
                  args: [description]
                }).catch(err => {
                  console.error('無法執行腳本:', err);
                });
              }
            }
          });
        })
        .catch(err => {
          console.error('無法複製到剪貼簿:', err);
        });
    });
    
    itemsListContainer.appendChild(itemCard);
  });
  
  // 顯示項目容器，隱藏分類容器
  document.getElementById('categories-container').classList.add('hidden');
  document.getElementById('items-container').classList.remove('hidden');
}
