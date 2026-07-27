// Активация изолированного контура тестирования
function enableProxy() {
  chrome.storage.local.get(['proxyMode', 'pacScriptUrl', 'proxyHost', 'proxyPort'], (data) => {
    let config = {};
    const mode = data.proxyMode || 'pac';

    if (mode === 'pac' && data.pacScriptUrl) {
      config = {
        mode: "pac_script",
        pacScript: { url: data.pacScriptUrl }
      };
    } else if (mode === 'fixed' && data.proxyHost && data.proxyPort) {
      config = {
        mode: "fixed_servers",
        rules: {
          singleProxy: {
            host: data.proxyHost,
            port: parseInt(data.proxyPort, 10)
          }
        }
      };
    } else {
      return;
    }

    chrome.proxy.settings.set({ value: config, scope: "regular" }, () => {
      chrome.action.setBadgeText({ text: "ON" });
      chrome.action.setBadgeBackgroundColor({ color: "#00FF00" });
    });
  });
}

// Деактивация тестового контура и возврат к дефолтной среде
function disableProxy() {
  chrome.proxy.settings.clear({ scope: "regular" }, () => {
    chrome.action.setBadgeText({ text: "" });
  });
}

// Перехват управляющих триггеров от конфигуратора popup.js
chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "enable") {
    enableProxy();
  } else if (message.action === "disable") {
    disableProxy();
  }
});

// Проверка сохраненного состояния среды при инициализации сессии браузера
chrome.runtime.onStartup.addListener(() => {
  chrome.storage.local.get(['proxyEnabled'], (data) => {
    if (data.proxyEnabled) {
      enableProxy();
    } else {
      disableProxy();
    }
  });
});
