const pacBlock = document.getElementById('pacBlock');
const fixedBlock = document.getElementById('fixedBlock');
const pacInput = document.getElementById('pacUrl');
const hostInput = document.getElementById('proxyHost');
const portInput = document.getElementById('proxyPort');
const userInput = document.getElementById('proxyUser');
const passInput = document.getElementById('proxyPass');
const saveBtn = document.getElementById('saveBtn');
const toggleBtn = document.getElementById('toggleBtn');
const statusDiv = document.getElementById('status');
const modeRadios = document.getElementsByName('proxyMode');

function updateVisibleBlocks(mode) {
  if (mode === 'pac') {
    pacBlock.style.display = 'block';
    fixedBlock.style.display = 'none';
  } else {
    pacBlock.style.display = 'none';
    fixedBlock.style.display = 'block';
  }
}

modeRadios.forEach(radio => {
  radio.addEventListener('change', (e) => {
    updateVisibleBlocks(e.target.value);
  });
});

chrome.storage.local.get(['pacScriptUrl', 'proxyHost', 'proxyPort', 'proxyUser', 'proxyPass', 'proxyMode', 'proxyEnabled'], (data) => {
  if (data.pacScriptUrl) pacInput.value = data.pacScriptUrl;
  if (data.proxyHost) hostInput.value = data.proxyHost;
  if (data.proxyPort) portInput.value = data.proxyPort;
  if (data.proxyUser) userInput.value = data.proxyUser;
  if (data.proxyPass) passInput.value = data.proxyPass;
  
  if (data.proxyMode) {
    for (let radio of modeRadios) {
      if (radio.value === data.proxyMode) {
        radio.checked = true;
        updateVisibleBlocks(data.proxyMode);
      }
    }
  }

  if (data.proxyEnabled) {
    toggleBtn.innerText = 'Среда: АКТИВНА';
    toggleBtn.classList.add('active');
    statusDiv.innerText = 'Контур отладки успешно запущен';
  } else {
    toggleBtn.innerText = 'Среда: ИЗОЛИРОВАНА';
    toggleBtn.classList.remove('active');
    statusDiv.innerText = 'Тестовый контур отключен';
  }
});

saveBtn.addEventListener('click', () => {
  const selectedMode = Array.from(modeRadios).find(r => r.checked).value;
  const settings = { proxyMode: selectedMode };

  if (selectedMode === 'pac') {
    const url = pacInput.value.trim();
    settings.pacScriptUrl = url;
    if (!url) statusDiv.innerText = 'Конфигурация удалена из реестра!';
    else statusDiv.innerText = 'URL манифеста успешно сохранен!';
  } else {
    const host = hostInput.value.trim();
    const port = portInput.value.trim();
    const user = userInput.value.trim();
    const pass = passInput.value.trim();
    
    settings.proxyHost = host;
    settings.proxyPort = port;
    settings.proxyUser = user;
    settings.proxyPass = pass;
    
    if (!host && !port) {
      settings.proxyUser = '';
      settings.proxyPass = '';
      userInput.value = '';
      passInput.value = '';
      statusDiv.innerText = 'Все параметры эндпоинта очищены!';
    } else if (!host || !port) {
      statusDiv.innerText = 'Ошибка: Заполните ОБА поля хоста (Хост и Порт) или очистите форму!';
      return;
    } else {
      statusDiv.innerText = 'Параметры отладки успешно сохранены!';
    }
  }

  chrome.storage.local.set(settings, () => {
    if ((selectedMode === 'pac' && !settings.pacScriptUrl) || (selectedMode === 'fixed' && !settings.proxyHost)) {
      chrome.storage.local.set({ proxyEnabled: false }, () => {
        toggleBtn.innerText = 'Среда: ИЗОЛИРОВАНА';
        toggleBtn.classList.remove('active');
        chrome.runtime.sendMessage({ action: "disable" });
      });
    } else {
      chrome.storage.local.get(['proxyEnabled'], (data) => {
        if (data.proxyEnabled) {
          chrome.runtime.sendMessage({ action: "enable" });
        }
      });
    }
  });
});

toggleBtn.addEventListener('click', () => {
  chrome.storage.local.get(['proxyEnabled', 'proxyMode', 'pacScriptUrl', 'proxyHost', 'proxyPort'], (data) => {
    const currentMode = data.proxyMode || 'pac';
    
    if (currentMode === 'pac' && !data.pacScriptUrl) { statusDiv.innerText = 'Нечего запускать! Пустая ссылка конфигурации.'; return; }
    if (currentMode === 'fixed' && (!data.proxyHost || !data.proxyPort)) { statusDiv.innerText = 'Нечего запускать! Поля хоста/порта пусты.'; return; }

    const newState = !data.proxyEnabled;
    chrome.storage.local.set({ proxyEnabled: newState }, () => {
      if (newState) {
        toggleBtn.innerText = 'Среда: АКТИВНА';
        toggleBtn.classList.add('active');
        statusDiv.innerText = 'Запуск изолированного контура...';
        chrome.runtime.sendMessage({ action: "enable" });
      } else {
        toggleBtn.innerText = 'Среда: ИЗОЛИРОВАНА';
        toggleBtn.classList.remove('active');
        statusDiv.innerText = 'Возврат к дефолтной системе...';
        chrome.runtime.sendMessage({ action: "disable" });
      }
    });
  });
});
