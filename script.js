const practiceTab = document.getElementById('practiceTab');
const manageTab = document.getElementById('manageTab');
const practicePage = document.getElementById('practicePage');
const managePage = document.getElementById('managePage');
const wordCard = document.getElementById('wordCard');
const cardWord = document.getElementById('cardWord');
const cardTranslation = document.getElementById('cardTranslation');
const cardPos = document.getElementById('cardPos');
const cardExample = document.getElementById('cardExample');
const cardRoot = document.getElementById('cardRoot');
const prevWordButton = document.getElementById('prevWord');
const nextWordButton = document.getElementById('nextWord');
const flipCardButton = document.getElementById('flipCard');
const inputWord = document.getElementById('inputWord');
const inputTranslation = document.getElementById('inputTranslation');
const inputPos = document.getElementById('inputPos');
const inputExample = document.getElementById('inputExample');
const inputRoot = document.getElementById('inputRoot');
const autoFillButton = document.getElementById('autoFill');
const saveWordButton = document.getElementById('saveWord');
const apiStatus = document.getElementById('apiStatus');
const wordListContainer = document.getElementById('wordList');
const inputGASUrl = document.getElementById('inputGASUrl');
const testGAS = document.getElementById('testGAS');
const gasStatus = document.getElementById('gasStatus');

let gasWebappUrl = localStorage.getItem('gasWebappUrl') || 'https://script.google.com/macros/s/AKfycbz0q-wZjuqn-0lpCvhu7pheAyOpZE26KcG65O-XzMjAxkoeun_mvKqbF9_q7GWu9DfRIA/exec';

if (inputGASUrl) {
  inputGASUrl.value = gasWebappUrl;
  gasStatus.textContent = gasWebappUrl ? '已設定' : '未設定';
  inputGASUrl.addEventListener('change', () => {
    gasWebappUrl = inputGASUrl.value.trim();
    localStorage.setItem('gasWebappUrl', gasWebappUrl);
    gasStatus.textContent = gasWebappUrl ? '已設定' : '未設定';
  });
}

if (testGAS) {
  testGAS.addEventListener('click', async () => {
    const url = gasWebappUrl || (inputGASUrl && inputGASUrl.value.trim());
    if (!url) {
      gasStatus.textContent = '請先設定 GAS URL';
      return;
    }
    gasStatus.textContent = '測試中…';
    try {
      const res = await fetch(`${url}?action=autofill&word=test`);
      const j = await res.json();
      gasStatus.textContent = j && j.ok ? '連線成功' : '連線失敗';
    } catch (err) {
      gasStatus.textContent = '連線錯誤';
    }
  });
}

let words = [];
let currentIndex = 0;
let isFlipped = false;

const defaultCards = [
  {
    word: 'journey',
    translation: '旅程；旅行',
    pos: 'noun',
    example: 'The journey was long but full of beautiful views.',
    root: 'journey (中古英語 journee，來自拉丁語 diurnus，意指「一天」)',
  },
  {
    word: 'discover',
    translation: '發現',
    pos: 'verb',
    example: 'She discovered a new café near her office.',
    root: 'dis- (分開) + cover (揭開)',
  },
  {
    word: 'creative',
    translation: '有創造力的',
    pos: 'adjective',
    example: 'He found a creative way to solve the problem.',
    root: 'create (創造) + -ive (形容詞字尾)',
  },
];

function loadWords() {
  const stored = localStorage.getItem('flashcards');
  if (stored) {
    try {
      words = JSON.parse(stored);
    } catch (error) {
      words = defaultCards;
    }
  } else {
    words = defaultCards;
  }
}

function saveWords() {
  localStorage.setItem('flashcards', JSON.stringify(words));
}

function renderCard(index = 0) {
  if (!words.length) {
    cardWord.textContent = '新增單字後開始練習';
    cardTranslation.textContent = '-';
    cardPos.textContent = '-';
    cardExample.textContent = '-';
    cardRoot.textContent = '-';
    return;
  }

  const item = words[index];
  cardWord.textContent = item.word;
  cardTranslation.textContent = item.translation || '-';
  cardPos.textContent = item.pos || '-';
  cardExample.textContent = item.example || '-';
  cardRoot.textContent = item.root || '-';
}

function renderList() {
  wordListContainer.innerHTML = '';
  if (!words.length) {
    wordListContainer.innerHTML = '<p>目前沒有單字，請新增一筆。</p>';
    return;
  }

  words.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'word-card';
    card.innerHTML = `
      <strong>${item.word}</strong>
      <div>翻譯：${item.translation || '—'}</div>
      <div>詞性：${item.pos || '—'}</div>
      <div>例句：${item.example || '—'}</div>
      <div>字根分析：${item.root || '—'}</div>
      <button type="button" data-index="${index}">當前練習</button>
    `;
    const selectButton = card.querySelector('button');
    selectButton.addEventListener('click', () => {
      currentIndex = index;
      renderCard(currentIndex);
      showPractice();
      flashCard(false);
    });
    wordListContainer.appendChild(card);
  });
}

function showPractice() {
  practiceTab.classList.add('active');
  manageTab.classList.remove('active');
  practicePage.classList.add('active');
  managePage.classList.remove('active');
}

function showManage() {
  practiceTab.classList.remove('active');
  manageTab.classList.add('active');
  practicePage.classList.remove('active');
  managePage.classList.add('active');
}

function flashCard(turnOn) {
  if (turnOn === undefined) {
    isFlipped = !isFlipped;
  } else {
    isFlipped = turnOn;
  }

  if (isFlipped) {
    wordCard.classList.add('flipped');
  } else {
    wordCard.classList.remove('flipped');
  }
}

function nextWord() {
  if (!words.length) return;
  currentIndex = (currentIndex + 1) % words.length;
  renderCard(currentIndex);
  flashCard(false);
}

function prevWord() {
  if (!words.length) return;
  currentIndex = (currentIndex - 1 + words.length) % words.length;
  renderCard(currentIndex);
  flashCard(false);
}

function generateRootHint(word) {
  const prefixes = ['un', 're', 'dis', 'pre', 'post', 'sub', 'inter', 'trans', 'over', 'under'];
  const suffixes = ['ing', 'ed', 'ful', 'less', 'able', 'ible', 'ive', 'tion', 'sion', 'ment'];
  let hint = '無法自動辨識字根。';

  for (const prefix of prefixes) {
    if (word.toLowerCase().startsWith(prefix) && word.length > prefix.length + 2) {
      hint = `可能包含前綴 ${prefix}，字根為 "${word.slice(prefix.length)}"`;
      break;
    }
  }

  if (hint.includes('無法')) {
    for (const suffix of suffixes) {
      if (word.toLowerCase().endsWith(suffix) && word.length > suffix.length + 2) {
        hint = `可能包含字尾 ${suffix}，字根為 "${word.slice(0, -suffix.length)}"`;
        break;
      }
    }
  }

  return hint;
}

async function autoFillFields() {
  const word = inputWord.value.trim();
  if (!word) {
    apiStatus.textContent = '請先輸入英文單字。';
    return;
  }

  apiStatus.textContent = '查詢中，請稍候…';
  autoFillButton.disabled = true;

  async function fallbackAutoFill(w) {
    try {
      const [dictionary, translation] = await Promise.all([
        fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(w)}`).then((res) => res.json()),
        fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(w)}&langpair=en|zh-CN`).then((res) => res.json()),
      ]);
      const dictEntry = Array.isArray(dictionary) ? dictionary[0] : null;
      const meaning = dictEntry?.meanings?.[0];
      const definition = meaning?.definitions?.[0];
      inputTranslation.value = translation.responseData?.translatedText || inputTranslation.value;
      inputPos.value = meaning?.partOfSpeech || inputPos.value;
      inputExample.value = definition?.example || inputExample.value || (definition?.definition ? `Definition: ${definition.definition}` : '');
      inputRoot.value = generateRootHint(w);
      apiStatus.textContent = '自動填入完成，請確認內容後儲存。';
    } catch (err) {
      apiStatus.textContent = '自動填入失敗，請稍後再試。';
    }
  }

  try {
    const url = gasWebappUrl || (inputGASUrl && inputGASUrl.value.trim());
    if (url) {
      try {
        const res = await fetch(`${url}?action=autofill&word=${encodeURIComponent(word)}`);
        const j = await res.json();
        if (j && j.ok) {
          inputTranslation.value = j.translation || inputTranslation.value;
          inputPos.value = j.pos || inputPos.value;
          inputExample.value = j.example || inputExample.value;
          inputRoot.value = j.rootHint || generateRootHint(word);
          apiStatus.textContent = '自動填入完成（GAS）。';
        } else {
          apiStatus.textContent = 'GAS 自動填入返回錯誤，嘗試本地查詢…';
          await fallbackAutoFill(word);
        }
      } catch (err) {
        apiStatus.textContent = 'GAS 連線失敗，改為本地查詢…';
        await fallbackAutoFill(word);
      }
    } else {
      await fallbackAutoFill(word);
    }
  } catch (error) {
    apiStatus.textContent = '自動填入失敗，請稍後再試。';
  } finally {
    autoFillButton.disabled = false;
  }
}

async function saveNewWord() {
  const word = inputWord.value.trim();
  if (!word) {
    apiStatus.textContent = '英文單字為必填欄位。';
    return;
  }

  const newItem = {
    word,
    translation: inputTranslation.value.trim(),
    pos: inputPos.value.trim(),
    example: inputExample.value.trim(),
    root: inputRoot.value.trim(),
  };

  // 儲存到本地清單
  const existingIndex = words.findIndex((item) => item.word.toLowerCase() === word.toLowerCase());
  if (existingIndex >= 0) {
    words[existingIndex] = newItem;
    apiStatus.textContent = '單字更新完成。';
  } else {
    words.push(newItem);
    apiStatus.textContent = '單字已新增。';
  }

  saveWords();
  renderList();
  renderCard(currentIndex);

  // 同步到 GAS (如果設定)
  const url = gasWebappUrl || (inputGASUrl && inputGASUrl.value.trim());
  if (url) {
    apiStatus.textContent = '儲存至 GAS 中…';
    try {
      const query = new URLSearchParams({
        action: 'save',
        word: newItem.word,
        translation: newItem.translation,
        pos: newItem.pos,
        example: newItem.example,
        root: newItem.root,
      });
      const res = await fetch(`${url}?${query.toString()}`);
      const j = await res.json();
      if (j && j.ok) {
        apiStatus.textContent = '已儲存至 Google 試算表（GAS）。';
      } else {
        apiStatus.textContent = 'GAS 儲存失敗。';
      }
    } catch (err) {
      apiStatus.textContent = '無法連線到 GAS，僅儲存在本地。';
    }
  }
}

practiceTab.addEventListener('click', showPractice);
manageTab.addEventListener('click', showManage);
wordCard.addEventListener('click', () => flashCard());
wordCard.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    flashCard();
  }
});
flipCardButton.addEventListener('click', () => flashCard());
prevWordButton.addEventListener('click', prevWord);
nextWordButton.addEventListener('click', nextWord);
autoFillButton.addEventListener('click', autoFillFields);
saveWordButton.addEventListener('click', saveNewWord);

loadWords();
renderCard(currentIndex);
renderList();
