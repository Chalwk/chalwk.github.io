// Copyright (c) 2024-2026. Jericho Crosby (Chalwk). All Rights Reserved.

(() => {
  'use strict';

  const SYMBOLS_URL = 'symbols.txt';

  const LS = {
    symbolsKey: 'cb.symbols',
    settingsKey: 'cb.settings',
    voiceKey: 'cb.voice',
    categoriesKey: 'cb.categories',
    themeKey: 'cb.theme',
    volumeKey: 'cb.volume',
    categoryKey: 'cb.categoryIndex'
  };

  const SITE_THEME_KEY = 'theme';

  const THEMES = {
    auto: 'Auto',
    light: 'Light',
    dark: 'Dark',
    'high-contrast': 'High contrast'
  };

  const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
  const MAX_PHRASE_HISTORY = 50;
  const DEFAULT_FALLBACK_CATEGORY = 'Basic Communication';

  const defaultCategories = [
    'Activities & Play', 'Basic Communication', 'Body & Health', 'Common Actions',
    'Feelings & Emotions', 'Food & Drink', 'Needs & Wants', 'People & Pronouns',
    'Places', 'Questions', 'Sensory Needs', 'Time & Schedule', 'Descriptors'
  ];

  const state = {
    symbols: [],
    currentPhrase: [],
    phraseHistory: [],
    isEditMode: false,
    currentEditingSymbol: null,
    settings: {
      gridSize: 'auto',
      theme: 'auto',
      volume: 0.6,
      autoSpeak: false
    },
    categoriesOrdered: [],
    currentCategoryIndex: 0,
    isAnimating: false,

    swipeActivePointerId: null,
    swipeStartX: 0,
    swipeStartY: 0,
    swipeStartTime: 0,

    phraseDrag: null,

    toastVisibleTimer: null,
    toastHideTimer: null,

    modalStack: []
  };

  const store = {
    get(key) {
      try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
      try { localStorage.setItem(key, value); return true; } catch { return false; }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch { /* storage can be blocked */ }
    }
  };

  const $ = (id) => document.getElementById(id);

  const hmo = $('hmo');
  const modeNote = $('modeNote');
  const board = $('board');
  const boardWrap = $('boardWrap');
  const phraseDisplay = $('phraseDisplay');
  const speakBtn = $('speakBtn');
  const clearBtn = $('clearBtn');
  const undoBtn = $('undoBtn');
  const copyBtn = $('copyBtn');
  const toast = $('toast');

  const settingsToggle = $('settingsToggle');
  const settingsMenu = $('settingsMenu');
  const addSymbolBtn = $('addSymbolBtn');
  const editModeBtn = $('editModeBtn');
  const editModeIcon = $('editModeIcon');
  const editModeLabel = $('editModeLabel');
  const saveBtn = $('saveBtn');
  const exportBtn = $('exportBtn');
  const importBtn = $('importBtn');
  const importFile = $('importFile');
  const manageCategoriesBtn = $('manageCategoriesBtn');
  const openSettingsPanelBtn = $('openSettingsPanelBtn');
  const infoToggle = $('infoToggle');

  const editModal = $('editModal');
  const closeModalBtn = $('closeModal');
  const symbolForm = $('symbolForm');
  const deleteBtn = $('deleteBtn');
  const cancelEditBtn = $('cancelEdit');
  const symbolTextInput = $('symbolText');
  const symbolImageInput = $('symbolImage');
  const symbolImageFile = $('symbolImageFile');
  const symbolColorInput = $('symbolColor');
  const symbolCategoryInput = $('symbolCategory');

  const categoriesModal = $('categoriesModal');
  const closeCategoriesModal = $('closeCategoriesModal');
  const closeCategoriesBtn = $('closeCategoriesBtn');
  const categoriesList = $('categoriesList');
  const newCategoryName = $('newCategoryName');
  const addCategoryBtn = $('addCategoryBtn');

  const settingsModal = $('settingsModal');
  const closeSettingsModal = $('closeSettingsModal');
  const closeSettingsBtn = $('closeSettingsBtn');
  const settingsThemeSelect = $('settingsThemeSelect');
  const settingsVolumeSelect = $('settingsVolumeSelect');
  const settingsVoiceSelect = $('settingsVoiceSelect');
  const settingsGridSizeSelect = $('settingsGridSizeSelect');
  const settingsAutoSpeakSelect = $('settingsAutoSpeakSelect');

  const infoModal = $('infoModal');
  const closeInfoModal = $('closeInfoModal');
  const closeInfoBtn = $('closeInfoBtn');

  const categoryIndicator = $('categoryIndicator');
  const categoryDropdown = $('categoryDropdown');
  const categoryList = $('categoryList');
  const boardPrevBtn = $('boardPrevBtn');
  const boardNextBtn = $('boardNextBtn');

  function isUrl(str) {
    if (!str) return false;
    if (str.startsWith('data:')) return true;

    try {
      const u = new URL(str);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
      return false;
    }
  }

  function isImageSource(str) {
    if (!str) return false;
    return str.startsWith('data:image/') || isUrl(str);
  }

  function icon(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', '#i-' + name);
    svg.appendChild(use);
    return svg;
  }

  function readableText(color) {
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color || '');
    if (!m) return '';

    let hex = m[1];
    if (hex.length === 3) hex = hex.replace(/./g, (c) => c + c);

    const n = parseInt(hex, 16);
    const lin = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    const lum = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);

    const withWhite = 1.05 / (lum + 0.05);
    const withDark = (lum + 0.05) / 0.0592;
    return withWhite > withDark ? '#ffffff' : '#111827';
  }

  function showToast(msg, timeout = 2200) {
    if (!toast || !msg) return;

    if (state.toastVisibleTimer) clearTimeout(state.toastVisibleTimer);
    if (state.toastHideTimer) clearTimeout(state.toastHideTimer);

    toast.textContent = msg;
    toast.style.opacity = '1';
    toast.style.visibility = 'visible';

    state.toastVisibleTimer = setTimeout(() => {
      toast.style.opacity = '0';
      state.toastHideTimer = setTimeout(() => {
        toast.style.visibility = 'hidden';
        state.toastVisibleTimer = state.toastHideTimer = null;
      }, 300);
    }, timeout);
  }

  const modalClosers = new Map();

  function registerModalCloser(modal, closer) {
    modalClosers.set(modal, closer);
  }

  function openModal(modal, focusSelector) {
    if (!modal) return;
    const prevFocus = document.activeElement;
    state.modalStack.push({ modal, prevFocus });
    modal.setAttribute('aria-hidden', 'false');

    setTimeout(() => {
      const target = (focusSelector && modal.querySelector(focusSelector))
        || modal.querySelector('input:not([type="hidden"]), select, textarea, button');
      if (target && typeof target.focus === 'function') target.focus();
    }, 40);
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'true');

    const idx = state.modalStack.findIndex((m) => m.modal === modal);
    if (idx !== -1) {
      const { prevFocus } = state.modalStack.splice(idx, 1)[0];
      if (prevFocus && typeof prevFocus.focus === 'function') {
        try { prevFocus.focus(); } catch { /* noop */ }
      }
    }
  }

  function closeTopModal() {
    if (!state.modalStack.length) return false;
    const top = state.modalStack[state.modalStack.length - 1].modal;
    const closer = modalClosers.get(top);
    if (closer) {
      closer();
      return true;
    }
    return false;
  }

  function trapFocus(e) {
    if (e.key !== 'Tab' || !state.modalStack.length) return;

    const modal = state.modalStack[state.modalStack.length - 1].modal;
    const focusables = [...modal.querySelectorAll(
      'button, [href], input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])'
    )].filter((el) => el.offsetParent !== null && !el.disabled);

    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function setupModalBackdrops() {
    [editModal, categoriesModal, settingsModal, infoModal].forEach((modal) => {
      let downOnBackdrop = false;

      modal.addEventListener('pointerdown', (e) => {
        downOnBackdrop = (e.target === modal);
      });

      modal.addEventListener('click', (e) => {
        if (e.target === modal && downOnBackdrop) closeTopModal();
        downOnBackdrop = false;
      });
    });
  }

  function saveSymbols(silent = false) {
    const ok = store.set(LS.symbolsKey, JSON.stringify(state.symbols));
    if (!ok) {
      showToast('Save failed. Storage may be full.');
      return false;
    }
    if (!silent) showToast('Symbols saved');
    return true;
  }

  async function loadSymbolsFromFile() {
    try {
      const response = await fetch(SYMBOLS_URL);
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const body = await response.text();

      return body
        .split(/\r?\n/)
        .filter((line) => line.trim())
        .map((line, i) => {
          const [text, image, color, category] = line.split(';').map((s) => s.trim());
          return { id: i + 1, text, image, color, category };
        })
        .filter((s) => s.text && s.image && s.color && s.category);
    } catch {
      showToast('Could not load symbols.txt. Starting with an empty board.');
      return [];
    }
  }

  async function loadSymbols() {
    let stored = null;
    try {
      const raw = store.get(LS.symbolsKey);
      stored = raw ? JSON.parse(raw) : null;
    } catch {
      stored = null;
    }

    if (Array.isArray(stored)) {
      state.symbols = stored;
      return;
    }

    state.symbols = await loadSymbolsFromFile();

    if (state.symbols.length) saveSymbols(true);
  }

  function saveSettings() {
    store.set(LS.settingsKey, JSON.stringify(state.settings));
    store.set(LS.volumeKey, String(state.settings.volume));
    store.set(LS.themeKey, state.settings.theme);
  }

  function loadSettings() {
    try {
      const raw = store.get(LS.settingsKey);
      if (raw) Object.assign(state.settings, JSON.parse(raw));
    } catch { /* keep the defaults */ }

    const savedVolume = store.get(LS.volumeKey);
    if (savedVolume) state.settings.volume = parseFloat(savedVolume) || 0.6;

    const savedTheme = store.get(LS.themeKey);
    if (savedTheme) state.settings.theme = savedTheme;
  }

  function getCategories() {
    try {
      const raw = store.get(LS.categoriesKey);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCategories(categories) {
    store.set(LS.categoriesKey, JSON.stringify(categories));
  }

  function applyTheme(theme) {
    const root = document.documentElement;
    const chosen = THEMES[theme] ? theme : 'auto';

    if (chosen === 'high-contrast') root.dataset.contrast = 'high';
    else delete root.dataset.contrast;

    if (chosen === 'light' || chosen === 'dark') {
      root.dataset.theme = chosen;
    } else if (chosen === 'high-contrast') {
      root.dataset.theme = 'dark';
    } else {
      const site = store.get(SITE_THEME_KEY);
      if (site === 'light' || site === 'dark') root.dataset.theme = site;
      else delete root.dataset.theme;
    }
  }

  function saveTheme(theme) {
    state.settings.theme = theme;
    saveSettings();
    applyTheme(theme);
    showToast(`Theme set to ${THEMES[theme] || theme}`);
  }

  function refreshOrderedCategories() {
    state.categoriesOrdered = [...getCategories()];

    if (state.categoriesOrdered.length && state.currentCategoryIndex >= state.categoriesOrdered.length) {
      state.currentCategoryIndex = 0;
    }

    updateCategoryIndicator();

    if (!categoryDropdown.hidden) populateCategoryDropdown();
  }

  function updateCategoryIndicator() {
    if (categoryIndicator && state.categoriesOrdered.length) {
      categoryIndicator.textContent = state.categoriesOrdered[state.currentCategoryIndex] || '';
    }
  }

  function persistCategoryIndex() {
    store.set(LS.categoryKey, String(state.currentCategoryIndex));
  }

  function addCategory(name) {
    name = (name || '').trim();
    if (!name) {
      showToast('Please enter a category name');
      return false;
    }

    const categories = getCategories();
    if (categories.includes(name)) {
      showToast('Category already exists');
      return false;
    }

    categories.push(name);
    saveCategories(categories);
    refreshOrderedCategories();
    updateCategorySelects();
    showToast(`Category "${name}" added`);
    return true;
  }

  function renameCategory(oldName, newName) {
    newName = (newName || '').trim();
    if (!newName) {
      showToast('Please enter a category name');
      return false;
    }

    const categories = getCategories();
    if (categories.includes(newName) && newName !== oldName) {
      showToast('Category already exists');
      return false;
    }

    const idx = categories.indexOf(oldName);
    if (idx !== -1) categories[idx] = newName;
    saveCategories(categories);

    let changed = 0;
    state.symbols.forEach((s) => {
      if (s.category === oldName) {
        s.category = newName;
        changed++;
      }
    });

    if (changed) saveSymbols(true);

    refreshOrderedCategories();
    updateCategorySelects();
    renderBoard();
    showToast(`Category renamed to "${newName}"`);
    return true;
  }

  function deleteCategory(name) {
    if (!name) return false;

    const categories = getCategories();
    const count = state.symbols.filter((s) => s.category === name).length;

    let fallback = DEFAULT_FALLBACK_CATEGORY;
    if (name === fallback) {
      const others = categories.filter((c) => c !== name);
      fallback = others.length ? others[0] : DEFAULT_FALLBACK_CATEGORY;
    } else if (!categories.includes(fallback)) {
      const others = categories.filter((c) => c !== name);
      fallback = others.includes(DEFAULT_FALLBACK_CATEGORY)
        ? DEFAULT_FALLBACK_CATEGORY
        : (others[0] || DEFAULT_FALLBACK_CATEGORY);
    }

    if (count > 0 && !confirm(
      `This category contains ${count} symbol(s). Deleting it will move them to "${fallback}". Continue?`
    )) return false;

    state.symbols.forEach((s) => {
      if (s.category === name) s.category = fallback;
    });

    if (count > 0) saveSymbols(true);

    const idx = categories.indexOf(name);
    if (idx !== -1) categories.splice(idx, 1);

    if (!categories.includes(fallback)) categories.push(fallback);

    saveCategories(categories);

    refreshOrderedCategories();
    updateCategorySelects();
    renderBoard();
    showToast(`Category "${name}" deleted`);
    return true;
  }

  function updateCategorySelects(preserveValue) {
    if (!symbolCategoryInput) return;

    const categories = getCategories();
    const current = preserveValue !== undefined ? preserveValue : symbolCategoryInput.value;

    symbolCategoryInput.innerHTML = '';

    categories.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = opt.textContent = cat;
      symbolCategoryInput.appendChild(opt);
    });

    if (current && categories.includes(current)) {
      symbolCategoryInput.value = current;
    }
  }

  function toggleCategoryDropdown() {
    if (categoryDropdown.hidden) openCategoryDropdown();
    else closeCategoryDropdown();
  }

  function openCategoryDropdown() {
    populateCategoryDropdown();
    categoryDropdown.hidden = false;
  }

  function closeCategoryDropdown() {
    categoryDropdown.hidden = true;
  }

  function populateCategoryDropdown() {
    categoryList.innerHTML = '';

    state.categoriesOrdered.forEach((cat, idx) => {
      const li = document.createElement('li');
      li.textContent = cat;
      li.tabIndex = 0;
      if (idx === state.currentCategoryIndex) li.classList.add('active');

      li.addEventListener('click', (e) => {
        e.stopPropagation();
        closeCategoryDropdown();
        if (idx !== state.currentCategoryIndex) animateCategoryChange(idx);
      });

      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          li.click();
        }
      });

      categoryList.appendChild(li);
    });
  }

  function chosenVoice() {
    const name = store.get(LS.voiceKey);
    if (!name || !('speechSynthesis' in window)) return null;
    return speechSynthesis.getVoices().find((v) => v.name === name) || null;
  }

  function speakPhrase() {
    if (!state.currentPhrase.length) return;

    const phraseText = state.currentPhrase.map((s) => s.text).join(' ');

    if (!('speechSynthesis' in window)) {
      alert(phraseText);
      return;
    }

    speechSynthesis.cancel();

    const ut = new SpeechSynthesisUtterance(phraseText);
    ut.rate = 0.95;
    ut.pitch = 1;
    ut.volume = state.settings.volume;

    const voice = chosenVoice();
    if (voice) ut.voice = voice;

    ut.onerror = (event) => {
      if (event.error === 'interrupted') return;
      console.error('Speech synthesis error:', event);
      showToast('Speech error. Trying the default voice.');

      if (store.get(LS.voiceKey)) {
        store.remove(LS.voiceKey);
        const fallback = new SpeechSynthesisUtterance(phraseText);
        fallback.rate = 0.95;
        fallback.volume = state.settings.volume;
        speechSynthesis.speak(fallback);
      }
    };

    speechSynthesis.speak(ut);
  }

  function previewSpeak(symbol) {
    if (!symbol || !symbol.text || !('speechSynthesis' in window)) return;

    speechSynthesis.cancel();

    const ut = new SpeechSynthesisUtterance(symbol.text);
    ut.volume = state.settings.volume;

    const voice = chosenVoice();
    if (voice) ut.voice = voice;

    speechSynthesis.speak(ut);
  }

  function backupPhrase() {
    state.phraseHistory.push(JSON.stringify(state.currentPhrase));
    if (state.phraseHistory.length > MAX_PHRASE_HISTORY) {
      state.phraseHistory.shift();
    }
  }

  function undo() {
    if (!state.phraseHistory.length) {
      showToast('Nothing to undo');
      return;
    }

    try {
      state.currentPhrase = JSON.parse(state.phraseHistory.pop());
      updatePhraseDisplay();
      showToast('Undo');
    } catch {
      showToast('Undo failed');
    }
  }

  function addToPhrase(symbol) {
    if (!symbol) return;

    backupPhrase();
    state.currentPhrase.push(symbol);
    updatePhraseDisplay();

    if (state.settings.autoSpeak) previewSpeak(symbol);
  }

  function clearPhrase() {
    if (!state.currentPhrase.length) return;

    backupPhrase();
    state.currentPhrase = [];
    updatePhraseDisplay();
  }

  async function copyPhrase() {
    if (!state.currentPhrase.length) {
      showToast('Nothing to copy');
      return;
    }

    const text = state.currentPhrase.map((s) => s.text).join(' ');

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        showToast('Phrase copied');
        return;
      }
    } catch { }

    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'absolute';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();

    try {
      document.execCommand('copy');
      showToast('Phrase copied');
    } catch {
      showToast('Copy failed');
    }

    ta.remove();
  }

  function computePhraseInsertIndex(clientX) {
    const items = [...phraseDisplay.querySelectorAll('.phrase-item:not(.dragging)')];

    for (let i = 0; i < items.length; i++) {
      const box = items[i].getBoundingClientRect();
      if (clientX < box.left + box.width / 2) return i;
    }

    return items.length;
  }

  function setupPhraseItemDrag(item, index) {
    item.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      state.phraseDrag = {
        item,
        index,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        moved: false
      };

      try { item.setPointerCapture(e.pointerId); } catch { /* noop */ }
    });

    item.addEventListener('pointermove', (e) => {
      if (!state.phraseDrag || state.phraseDrag.pointerId !== e.pointerId) return;

      const dx = e.clientX - state.phraseDrag.startX;
      const dy = e.clientY - state.phraseDrag.startY;

      if (!state.phraseDrag.moved && Math.hypot(dx, dy) > 6) {
        state.phraseDrag.moved = true;
        state.phraseDrag.item.classList.add('dragging');
        phraseDisplay.classList.add('drag-active');
      }

      if (state.phraseDrag.moved) e.preventDefault();
    });

    item.addEventListener('pointerup', (e) => {
      if (!state.phraseDrag || state.phraseDrag.pointerId !== e.pointerId) return;

      const drag = state.phraseDrag;
      state.phraseDrag = null;

      const insertIdx = drag.moved ? computePhraseInsertIndex(e.clientX) : -1;

      drag.item.classList.remove('dragging');
      phraseDisplay.classList.remove('drag-active');

      try { drag.item.releasePointerCapture(e.pointerId); } catch { /* noop */ }

      backupPhrase();
      if (drag.moved) {
        const [moved] = state.currentPhrase.splice(drag.index, 1);
        state.currentPhrase.splice(insertIdx, 0, moved);
      } else {
        state.currentPhrase.splice(drag.index, 1);
      }
      updatePhraseDisplay();
    });

    item.addEventListener('pointercancel', (e) => {
      if (!state.phraseDrag || state.phraseDrag.pointerId !== e.pointerId) return;

      state.phraseDrag.item.classList.remove('dragging');
      phraseDisplay.classList.remove('drag-active');

      try { state.phraseDrag.item.releasePointerCapture(e.pointerId); } catch { /* noop */ }
      state.phraseDrag = null;
    });
  }

  function updatePhraseDisplay() {
    phraseDisplay.innerHTML = '';
    phraseDisplay.classList.remove('drag-active');

    if (!state.currentPhrase.length) {
      const el = document.createElement('span');
      el.className = 'empty-message';
      el.textContent = 'Select symbols to build your phrase';
      phraseDisplay.appendChild(el);
      return;
    }

    state.currentPhrase.forEach((symbol, index) => {
      const item = document.createElement('div');
      item.className = 'phrase-item';
      item.setAttribute('role', 'listitem');
      item.setAttribute('tabindex', '0');
      item.dataset.index = String(index);
      item.title = 'Tap to remove. Drag to reorder.';

      if (isImageSource(symbol.image)) {
        const img = document.createElement('img');
        img.src = symbol.image;
        img.alt = '';
        img.draggable = false;
        item.appendChild(img);
      } else {
        const emoji = document.createElement('span');
        emoji.className = 'phrase-emoji';
        emoji.textContent = symbol.image || '';
        item.appendChild(emoji);
      }

      const txt = document.createElement('span');
      txt.textContent = symbol.text;
      item.appendChild(txt);

      setupPhraseItemDrag(item, index);

      item.addEventListener('keydown', (e) => {
        if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          e.stopPropagation();
          backupPhrase();
          state.currentPhrase.splice(index, 1);
          updatePhraseDisplay();
        } else if (e.key === 'ArrowLeft' && index > 0) {
          e.preventDefault();
          e.stopPropagation();
          backupPhrase();
          [state.currentPhrase[index - 1], state.currentPhrase[index]] =
            [state.currentPhrase[index], state.currentPhrase[index - 1]];
          updatePhraseDisplay();
          const items = phraseDisplay.querySelectorAll('.phrase-item');
          if (items[index - 1]) items[index - 1].focus();
        } else if (e.key === 'ArrowRight' && index < state.currentPhrase.length - 1) {
          e.preventDefault();
          e.stopPropagation();
          backupPhrase();
          [state.currentPhrase[index + 1], state.currentPhrase[index]] =
            [state.currentPhrase[index], state.currentPhrase[index + 1]];
          updatePhraseDisplay();
          const items = phraseDisplay.querySelectorAll('.phrase-item');
          if (items[index + 1]) items[index + 1].focus();
        }
      });

      phraseDisplay.appendChild(item);
    });
  }

  function openEditModal(symbol = null) {
    if (symbol && symbol.category) {
      const cats = getCategories();
      if (!cats.includes(symbol.category)) {
        cats.push(symbol.category);
        saveCategories(cats);
        refreshOrderedCategories();
      }
    }

    updateCategorySelects();

    if (symbol && symbol.id) {
      state.currentEditingSymbol = symbol;
      symbolTextInput.value = symbol.text || '';
      symbolImageInput.value = symbol.image || '';
      symbolColorInput.value = /^#[0-9a-f]{6}$/i.test(symbol.color || '') ? symbol.color : '#4a86e8';
      symbolCategoryInput.value = symbol.category || DEFAULT_FALLBACK_CATEGORY;
      deleteBtn.style.display = 'inline-flex';
    } else {
      state.currentEditingSymbol = null;
      symbolForm.reset();
      const current = state.categoriesOrdered[state.currentCategoryIndex];
      if (current) symbolCategoryInput.value = current;
      deleteBtn.style.display = 'none';
    }

    document.getElementById('modalTitle').textContent = state.currentEditingSymbol ? 'Edit symbol' : 'Add symbol';
    openModal(editModal, '#symbolText');
  }

  function closeEditModal() {
    closeModal(editModal);
    state.currentEditingSymbol = null;
    symbolForm.reset();
  }

  async function saveSymbolChanges(e) {
    e.preventDefault();

    const text = symbolTextInput.value.trim();
    let image = symbolImageInput.value.trim();
    const color = symbolColorInput.value;
    const category = symbolCategoryInput.value || DEFAULT_FALLBACK_CATEGORY;

    if (!text) {
      alert('Please enter text');
      return;
    }

    const file = symbolImageFile.files && symbolImageFile.files[0];
    if (file) {
      if (file.size > MAX_IMAGE_BYTES) {
        alert(`Image too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum is ${MAX_IMAGE_BYTES / 1024 / 1024} MB.`);
        return;
      }

      try {
        image = await compressImage(file);
      } catch {
        alert('Could not read the image file.');
        return;
      }
    }

    if (!image) image = text.charAt(0) || '?';

    if (state.currentEditingSymbol && state.currentEditingSymbol.id) {
      const idx = state.symbols.findIndex((s) => s.id === state.currentEditingSymbol.id);
      if (idx !== -1) {
        const updated = { ...state.symbols[idx], text, image, color, category };
        state.symbols[idx] = updated;

        let phraseChanged = false;
        state.currentPhrase = state.currentPhrase.map((p) => {
          if (p && p.id === updated.id) {
            phraseChanged = true;
            return updated;
          }
          return p;
        });
        if (phraseChanged) updatePhraseDisplay();
      }
    } else {
      const newId = state.symbols.length ? Math.max(...state.symbols.map((s) => s.id)) + 1 : 1;
      state.symbols.push({ id: newId, text, image, color, category });
    }

    saveSymbols(true);
    refreshOrderedCategories();
    renderBoard();
    closeEditModal();
    showToast('Symbol saved');
  }

  function deleteSymbol() {
    if (!state.currentEditingSymbol || !state.currentEditingSymbol.id) return;
    if (!confirm('Delete this symbol?')) return;

    const deletedId = state.currentEditingSymbol.id;
    state.symbols = state.symbols.filter((s) => s.id !== deletedId);

    const beforeLen = state.currentPhrase.length;
    state.currentPhrase = state.currentPhrase.filter((p) => !p || p.id !== deletedId);
    if (state.currentPhrase.length !== beforeLen) updatePhraseDisplay();

    saveSymbols(true);
    refreshOrderedCategories();
    renderBoard();
    closeEditModal();
    showToast('Symbol deleted');
  }

  function compressImage(file, maxDim = 512, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('File read error'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Image decode error'));
        img.onload = () => {
          let { width, height } = img;
          if (!width || !height) {
            reject(new Error('Bad image dimensions'));
            return;
          }

          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.max(1, Math.round(width * ratio));
            height = Math.max(1, Math.round(height * ratio));
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');

          const keepsAlpha = file.type === 'image/png' || file.type === 'image/webp';

          try {
            if (keepsAlpha) {
              ctx.clearRect(0, 0, width, height);
              ctx.drawImage(img, 0, 0, width, height);
              resolve(canvas.toDataURL('image/png'));
            } else {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, width, height);
              ctx.drawImage(img, 0, 0, width, height);
              resolve(canvas.toDataURL('image/jpeg', quality));
            }
          } catch (err) {
            reject(err);
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function animateCategoryChange(newIndex) {
    if (state.isAnimating || !state.categoriesOrdered.length || newIndex === state.currentCategoryIndex) return;

    state.isAnimating = true;
    board.style.transition = 'opacity 0.15s ease';
    board.style.opacity = '0';

    setTimeout(() => {
      state.currentCategoryIndex = newIndex;
      persistCategoryIndex();
      updateCategoryIndicator();
      renderBoard();
      board.style.opacity = '1';

      setTimeout(() => {
        state.isAnimating = false;
      }, 150);
    }, 150);
  }

  function renderBoard() {
    board.innerHTML = '';

    const currentCat = state.categoriesOrdered[state.currentCategoryIndex] || '';
    const filtered = state.symbols.filter((s) => s.category === currentCat);

    filtered.forEach((symbol, index) => {
      const node = document.createElement('div');
      node.className = 'symbol' + (state.isEditMode ? ' editing' : '');
      node.setAttribute('role', 'listitem');
      node.setAttribute('tabindex', '0');
      node.setAttribute('aria-label', `${symbol.text}. Symbol ${index + 1} of ${filtered.length}.`);

      if (symbol.color) {
        node.style.backgroundColor = symbol.color;
        const text = readableText(symbol.color);
        if (text) node.style.color = text;
      }

      const numSpan = document.createElement('span');
      numSpan.className = 'symbol-number';
      numSpan.textContent = String(index + 1);
      node.appendChild(numSpan);

      if (state.isEditMode) {
        const badge = document.createElement('span');
        badge.className = 'symbol-edit';
        badge.appendChild(icon('edit'));
        node.appendChild(badge);
      }

      if (isImageSource(symbol.image)) {
        const img = document.createElement('img');
        img.src = symbol.image;
        img.alt = symbol.text;
        img.loading = 'lazy';
        img.draggable = false;
        node.appendChild(img);
      } else {
        const emojiSpan = document.createElement('span');
        emojiSpan.className = 'symbol-emoji';
        emojiSpan.textContent = symbol.image || '?';
        node.appendChild(emojiSpan);
      }

      const textSpan = document.createElement('span');
      textSpan.className = 'symbol-label';
      textSpan.textContent = symbol.text;
      node.appendChild(textSpan);

      let pressTimer = null;
      let suppressClick = false;
      let startX = 0;
      let startY = 0;

      const clearPressTimer = () => {
        if (pressTimer) {
          clearTimeout(pressTimer);
          pressTimer = null;
        }
      };

      node.addEventListener('click', () => {
        if (suppressClick) {
          suppressClick = false;
          return;
        }
        if (state.isEditMode) openEditModal(symbol);
        else addToPhrase(symbol);
      });

      node.addEventListener('pointerdown', (e) => {
        if (state.isEditMode) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;

        suppressClick = false;
        startX = e.clientX;
        startY = e.clientY;
        clearPressTimer();

        pressTimer = setTimeout(() => {
          pressTimer = null;
          suppressClick = true;
          previewSpeak(symbol);
        }, 550);
      });

      node.addEventListener('pointermove', (e) => {
        if (!pressTimer) return;
        if (Math.hypot(e.clientX - startX, e.clientY - startY) > 12) clearPressTimer();
      });

      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) =>
        node.addEventListener(ev, clearPressTimer)
      );

      node.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          if (state.isEditMode) openEditModal(symbol);
          else addToPhrase(symbol);
        } else if (ev.key === 'e' && state.isEditMode) {
          openEditModal(symbol);
        }
      });

      board.appendChild(node);
    });

    applyGridSetting();
  }

  function applyGridSetting() {
    board.classList.remove('grid-3x4', 'grid-4x6', 'grid-6x8', 'fixed-grid');

    if (state.settings.gridSize && state.settings.gridSize !== 'auto') {
      board.classList.add('fixed-grid', `grid-${state.settings.gridSize}`);
    }
  }

  function setSettingsMenuOpen(open) {
    settingsMenu.parentElement.classList.toggle('active', open);
    settingsToggle.setAttribute('aria-expanded', String(open));
  }

  function closeSettingsMenu() {
    setSettingsMenuOpen(false);
  }

  function toggleSettingsMenu() {
    setSettingsMenuOpen(!settingsMenu.parentElement.classList.contains('active'));
  }

  function openSettingsModal() {
    settingsThemeSelect.value = THEMES[state.settings.theme] ? state.settings.theme : 'auto';
    settingsVolumeSelect.value = String(state.settings.volume);
    settingsGridSizeSelect.value = state.settings.gridSize;
    settingsAutoSpeakSelect.value = state.settings.autoSpeak ? 'on' : 'off';

    populateSettingsVoices();
    openModal(settingsModal, '#settingsThemeSelect');
    closeSettingsMenu();
  }

  function closeSettingsModalHandler() {
    closeModal(settingsModal);
  }

  function populateSettingsVoices(showAvailabilityToast = false) {
    if (!('speechSynthesis' in window)) return;

    const voices = speechSynthesis.getVoices();
    settingsVoiceSelect.innerHTML = '';

    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Default voice';

    const stored = store.get(LS.voiceKey);
    defaultOption.selected = !stored;
    settingsVoiceSelect.appendChild(defaultOption);

    let foundStored = false;

    voices.forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v.name;
      opt.textContent = `${v.name}${v.lang ? ` (${v.lang})` : ''}`;

      if (stored && stored === v.name) {
        opt.selected = true;
        foundStored = true;
      }

      settingsVoiceSelect.appendChild(opt);
    });

    if (!foundStored && voices.length && stored) {
      store.remove(LS.voiceKey);
      if (showAvailabilityToast) showToast('Previous voice not available. Using the default.');
    }
  }

  function openCategoriesModal() {
    renderCategoriesList();
    openModal(categoriesModal, '#newCategoryName');
    closeSettingsMenu();
  }

  function closeCategoriesModalHandler() {
    closeModal(categoriesModal);
    newCategoryName.value = '';
  }

  function renderCategoriesList() {
    const categories = getCategories();
    categoriesList.innerHTML = '';

    categories.forEach((cat) => {
      const div = document.createElement('div');
      div.className = 'category-item';

      const input = document.createElement('input');
      input.type = 'text';
      input.value = cat;
      input.className = 'category-name-input';
      input.setAttribute('aria-label', `Category name: ${cat}`);

      const actions = document.createElement('div');
      actions.className = 'category-actions';

      const renameBtn = document.createElement('button');
      renameBtn.type = 'button';
      renameBtn.className = 'btn btn-secondary';
      renameBtn.textContent = 'Rename';
      renameBtn.addEventListener('click', () => {
        if (renameCategory(cat, input.value.trim())) renderCategoriesList();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => {
        if (deleteCategory(cat)) renderCategoriesList();
      });

      actions.appendChild(renameBtn);
      actions.appendChild(delBtn);
      div.appendChild(input);
      div.appendChild(actions);
      categoriesList.appendChild(div);
    });
  }

  function openInfoModal() {
    openModal(infoModal, '#closeInfoBtn');
  }

  function closeInfoModalHandler() {
    closeModal(infoModal);
  }

  function exportJSON() {
    const payload = {
      symbols: state.symbols,
      settings: state.settings,
      categories: getCategories()
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = 'hear-me-out-export.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    closeSettingsMenu();
  }

  function importJSONFile(evt) {
    const file = evt.target.files && evt.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        if (typeof reader.result !== 'string') throw new Error('bad file');

        const parsed = JSON.parse(reader.result);

        if (parsed.symbols && Array.isArray(parsed.symbols)) {
          const existingIds = new Set(state.symbols.map((s) => s.id));
          let nextId = state.symbols.length ? Math.max(...state.symbols.map((s) => s.id)) + 1 : 1;

          parsed.symbols.forEach((s) => {
            const copy = { ...s };
            if (!copy.id || existingIds.has(copy.id)) copy.id = nextId++;
            state.symbols.push(copy);
          });

          saveSymbols(true);
        }

        if (parsed.settings && typeof parsed.settings === 'object') {
          state.settings = { ...state.settings, ...parsed.settings };
          saveSettings();
          applyTheme(state.settings.theme);
        }

        const cats = getCategories();
        const imported = Array.isArray(parsed.categories) ? parsed.categories : [];
        const symbolCats = state.symbols.map((s) => s.category).filter(Boolean);
        const merged = [...new Set([...cats, ...imported, ...symbolCats])];
        saveCategories(merged);

        refreshOrderedCategories();
        state.currentCategoryIndex = 0;
        persistCategoryIndex();
        updateCategoryIndicator();
        updateCategorySelects();
        renderBoard();
        showToast('Import complete');
      } catch (err) {
        console.error(err);
        alert('Import failed: this is not a valid HearMeOut export file.');
      }
    };

    reader.readAsText(file);
    evt.target.value = '';
    closeSettingsMenu();
  }

  function setupSwipeNavigation() {
    function handleSwipePointerDown(e) {
      if (e.pointerType !== 'touch') return;
      if (state.swipeActivePointerId !== null) return;

      state.swipeActivePointerId = e.pointerId;
      state.swipeStartX = e.clientX;
      state.swipeStartY = e.clientY;
      state.swipeStartTime = Date.now();
    }

    function handleSwipePointerMove(e) {
      if (e.pointerType !== 'touch' || e.pointerId !== state.swipeActivePointerId) return;

      const dx = e.clientX - state.swipeStartX;
      const dy = e.clientY - state.swipeStartY;

      if (Math.abs(dx) > 25 && Math.abs(dx) > Math.abs(dy)) e.preventDefault();
    }

    function handleSwipePointerUp(e) {
      if (e.pointerType !== 'touch' || e.pointerId !== state.swipeActivePointerId) return;

      const dx = e.clientX - state.swipeStartX;
      const dy = e.clientY - state.swipeStartY;
      const dt = Date.now() - state.swipeStartTime;

      if (dt < 300 && Math.abs(dx) > 25 && Math.abs(dy) < 50 && state.categoriesOrdered.length) {
        closeCategoryDropdown();

        const count = state.categoriesOrdered.length;
        if (dx > 0) animateCategoryChange((state.currentCategoryIndex - 1 + count) % count);
        else animateCategoryChange((state.currentCategoryIndex + 1) % count);
      }

      resetSwipe();
    }

    function handleSwipePointerCancel(e) {
      if (e.pointerId === state.swipeActivePointerId) resetSwipe();
    }

    function resetSwipe() {
      state.swipeActivePointerId = null;
      state.swipeStartX = 0;
      state.swipeStartY = 0;
      state.swipeStartTime = 0;
    }

    boardWrap.addEventListener('pointerdown', handleSwipePointerDown);
    boardWrap.addEventListener('pointermove', handleSwipePointerMove, { passive: false });
    boardWrap.addEventListener('pointerup', handleSwipePointerUp);
    boardWrap.addEventListener('pointercancel', handleSwipePointerCancel);
  }

  function toggleEditMode() {
    state.isEditMode = !state.isEditMode;
    hmo.classList.toggle('edit-mode', state.isEditMode);
    modeNote.hidden = !state.isEditMode;

    editModeIcon.setAttribute('href', state.isEditMode ? '#i-exit' : '#i-edit');
    editModeLabel.textContent = state.isEditMode ? 'Exit edit mode' : 'Edit mode';

    renderBoard();
    closeSettingsMenu();
  }

  function speakCardNumber(key, ctrlKey, altKey) {
    const currentCat = state.categoriesOrdered[state.currentCategoryIndex] || '';
    const filtered = state.symbols.filter((s) => s.category === currentCat);

    let cardIndex = -1;
    let offset = 0;

    if (ctrlKey && altKey) offset = 30;
    else if (altKey) offset = 20;
    else if (ctrlKey) offset = 10;

    if (key === '0') cardIndex = 9 + offset;
    else if (key >= '1' && key <= '9') cardIndex = (parseInt(key, 10) - 1) + offset;

    if (cardIndex >= 0 && cardIndex < filtered.length) {
      previewSpeak(filtered[cardIndex]);
      return true;
    }

    return false;
  }

  function setupWiring() {
    registerModalCloser(editModal, closeEditModal);
    registerModalCloser(categoriesModal, closeCategoriesModalHandler);
    registerModalCloser(settingsModal, closeSettingsModalHandler);
    registerModalCloser(infoModal, closeInfoModalHandler);

    setupModalBackdrops();
    setupSwipeNavigation();

    boardWrap.addEventListener('contextmenu', (e) => e.preventDefault());
    boardWrap.addEventListener('selectstart', (e) => e.preventDefault());
    phraseDisplay.addEventListener('contextmenu', (e) => e.preventDefault());
    phraseDisplay.addEventListener('selectstart', (e) => e.preventDefault());

    speakBtn.addEventListener('click', speakPhrase);
    clearBtn.addEventListener('click', clearPhrase);
    undoBtn.addEventListener('click', undo);
    copyBtn.addEventListener('click', copyPhrase);

    editModeBtn.addEventListener('click', toggleEditMode);
    saveBtn.addEventListener('click', () => {
      saveSymbols();
      closeSettingsMenu();
    });

    addSymbolBtn.addEventListener('click', () => {
      if (!state.isEditMode) toggleEditMode();
      openEditModal(null);
    });
    closeModalBtn.addEventListener('click', closeEditModal);
    symbolForm.addEventListener('submit', saveSymbolChanges);
    deleteBtn.addEventListener('click', deleteSymbol);
    cancelEditBtn.addEventListener('click', closeEditModal);

    exportBtn.addEventListener('click', exportJSON);
    importBtn.addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', importJSONFile);

    manageCategoriesBtn.addEventListener('click', openCategoriesModal);
    closeCategoriesModal.addEventListener('click', closeCategoriesModalHandler);
    closeCategoriesBtn.addEventListener('click', closeCategoriesModalHandler);

    addCategoryBtn.addEventListener('click', () => {
      if (addCategory(newCategoryName.value)) {
        newCategoryName.value = '';
        renderCategoriesList();
      }
    });

    newCategoryName.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addCategoryBtn.click();
      }
    });

    openSettingsPanelBtn.addEventListener('click', openSettingsModal);
    closeSettingsModal.addEventListener('click', closeSettingsModalHandler);
    closeSettingsBtn.addEventListener('click', closeSettingsModalHandler);

    settingsThemeSelect.addEventListener('change', () => saveTheme(settingsThemeSelect.value));

    settingsVolumeSelect.addEventListener('change', () => {
      state.settings.volume = parseFloat(settingsVolumeSelect.value);
      saveSettings();
      showToast(`Volume set to ${Math.round(state.settings.volume * 100)}%`);
    });

    settingsGridSizeSelect.addEventListener('change', () => {
      state.settings.gridSize = settingsGridSizeSelect.value;
      saveSettings();
      applyGridSetting();
    });

    settingsAutoSpeakSelect.addEventListener('change', () => {
      state.settings.autoSpeak = settingsAutoSpeakSelect.value === 'on';
      saveSettings();
      showToast(`Speak as I build ${state.settings.autoSpeak ? 'on' : 'off'}`);
    });

    settingsVoiceSelect.addEventListener('change', () => {
      const selected = settingsVoiceSelect.value;
      if (selected) {
        store.set(LS.voiceKey, selected);
        showToast(`Voice set to ${selected}`);
      } else {
        store.remove(LS.voiceKey);
        showToast('Using the default voice');
      }
    });

    settingsToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSettingsMenu();
    });

    infoToggle.addEventListener('click', openInfoModal);
    closeInfoModal.addEventListener('click', closeInfoModalHandler);
    closeInfoBtn.addEventListener('click', closeInfoModalHandler);

    boardPrevBtn.addEventListener('click', () => {
      const count = state.categoriesOrdered.length;
      if (!count) return;
      closeCategoryDropdown();
      animateCategoryChange((state.currentCategoryIndex - 1 + count) % count);
    });

    boardNextBtn.addEventListener('click', () => {
      const count = state.categoriesOrdered.length;
      if (!count) return;
      closeCategoryDropdown();
      animateCategoryChange((state.currentCategoryIndex + 1) % count);
    });

    categoryIndicator.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleCategoryDropdown();
    });

    categoryIndicator.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleCategoryDropdown();
      }
    });

    document.addEventListener('click', (e) => {
      if (!settingsMenu.parentElement.contains(e.target)) closeSettingsMenu();

      if (!categoryDropdown.hidden && !categoryDropdown.contains(e.target) && e.target !== categoryIndicator) {
        closeCategoryDropdown();
      }
    });

    document.addEventListener('keydown', (e) => {
      trapFocus(e);

      const tag = (e.target.tagName || '').toLowerCase();
      const isFormControl = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;

      if (e.key === 'Escape') {
        if (state.modalStack.length) {
          e.preventDefault();
          closeTopModal();
          return;
        }
        closeSettingsMenu();
        closeCategoryDropdown();
        return;
      }

      if (isFormControl || state.modalStack.length) return;

      const inPhraseItem = e.target && e.target.closest && e.target.closest('.phrase-item');
      if (inPhraseItem) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        boardPrevBtn.click();
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        boardNextBtn.click();
        return;
      }

      if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        undo();
        return;
      }

      if (e.key === 'e' || e.key === 'E') {
        if (!e.ctrlKey && !e.metaKey && !e.altKey) {
          toggleEditMode();
          closeSettingsMenu();
        }
        return;
      }

      if (/^[0-9]$/.test(e.key) && !e.metaKey) {
        e.preventDefault();
        speakCardNumber(e.key, e.ctrlKey, e.altKey);
      }
    });
  }

  async function init() {
    loadSettings();
    applyTheme(state.settings.theme);
    await loadSymbols();

    const existingCategories = getCategories();
    const symbolCategories = [...new Set(state.symbols.map((s) => s.category).filter(Boolean))];
    const mergedCategories = [...new Set([...existingCategories, ...symbolCategories])];

    if (!mergedCategories.length) {
      mergedCategories.push(...defaultCategories);
    }

    saveCategories(mergedCategories);
    refreshOrderedCategories();
    updateCategorySelects();

    const savedIdx = parseInt(store.get(LS.categoryKey) || '0', 10);
    state.currentCategoryIndex =
      Number.isFinite(savedIdx) && savedIdx >= 0 && savedIdx < state.categoriesOrdered.length
        ? savedIdx
        : 0;

    updateCategoryIndicator();
    updateCategorySelects();
    renderBoard();
    updatePhraseDisplay();
    applyGridSetting();

    const loadVoices = () => {
      if (!('speechSynthesis' in window)) return;
      if (speechSynthesis.getVoices().length) {
        populateSettingsVoices(true);
      } else {
        setTimeout(() => {
          if (speechSynthesis.getVoices().length) populateSettingsVoices(true);
        }, 500);
      }
    };

    loadVoices();

    if ('speechSynthesis' in window && speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = loadVoices;
    }

    setTimeout(loadVoices, 1000);
  }

  setupWiring();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
