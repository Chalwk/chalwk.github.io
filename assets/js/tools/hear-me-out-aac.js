// Copyright (c) 2024-2026. Jericho Crosby (Chalwk). All Rights Reserved.

(() => {
  'use strict';

  const APP_VERSION = '2.0.0';
  const SYMBOLS_URL = 'symbols.txt';
  const SCHEMA_VERSION = 2;
  const EXPORT_SCHEMA = 4;

  const LEGAL_LINKS = [
    {
      title: 'Privacy Policy',
      subtitle: 'No data is collected. Here is the detail.',
      url: 'https://chalwk.github.io/policies/HearMeOut-AAC/PRIVACY/'
    },
    {
      title: 'End User Licence Agreement',
      subtitle: 'Terms that apply to the app.',
      url: 'https://chalwk.github.io/policies/HearMeOut-AAC/EULA/'
    }
  ];

  const LS = {
    symbolsKey: 'cb.symbols',
    settingsKey: 'cb.settings',
    categoriesKey: 'cb.categories',
    categoryKey: 'cb.categoryIndex',
    categoryNameKey: 'cb.categoryName',
    predictionsKey: 'cb.predictions',
    schemaKey: 'cb.schema',
    vocabOfferKey: 'cb.vocabOffer',
    voiceKey: 'cb.voice',
    themeKey: 'cb.theme',
    volumeKey: 'cb.volume'
  };

  const SITE_THEME_KEY = 'theme';

  const THEMES = {
    auto: 'Auto',
    light: 'Light',
    dark: 'Dark',
    'high-contrast': 'High contrast'
  };

  const GRID_SIZES = ['auto', '3x4', '4x6', '6x8'];
  const KEYBOARD_LAYOUTS = ['qwerty', 'abc'];

  const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
  const MAX_PHRASE_HISTORY = 50;
  const MAX_SPELL_LENGTH = 40;
  const MAX_SPELL_MATCHES = 8;
  const MAX_SUGGESTIONS = 6;
  const LONG_PRESS_MS = 450;
  const DRAG_SLOP_PX = 8;
  const DEFAULT_FALLBACK_CATEGORY = 'Core Words/Social Words';

  const FALLBACK_CATEGORIES = [
    'Core Words/Social Words',
    'Core Words/Responses',
    'Core Words/Requests & Commands',
    'Phrases/Greetings & Farewells',
    'Feelings/Positive',
    'Feelings/Negative',
    'Food & Drink/Drinks',
    'Places/Home'
  ];

  const COLOR_PRESETS = [
    '#4A86E8', '#4285F4', '#1A73E8', '#0F9D58', '#34A853',
    '#FBBC04', '#F9AB00', '#EA4335', '#E74C3C', '#DB4437',
    '#9C27B0', '#8E44AD', '#673AB7', '#3F51B5', '#00BCD4',
    '#009688', '#FF9800', '#FF5722', '#795548', '#607D8B'
  ];

  const DEFAULT_SETTINGS = Object.freeze({
    theme: 'auto',
    volume: 0.6,
    speechRate: 0.95,
    pitch: 1,
    voiceName: null,
    autoSpeak: false,
    gridSize: 'auto',
    predictiveTextEnabled: true,
    speakOnDrop: true,
    keyboardLayout: 'qwerty',
    speakOnKeyPress: false,
    revealHiddenInEdit: true
  });

  const KEY_ROWS = {
    qwerty: [
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
      ['Z', 'X', 'C', 'V', 'B', 'N', 'M']
    ],
    abc: [
      ['A', 'B', 'C', 'D', 'E', 'F'],
      ['G', 'H', 'I', 'J', 'K', 'L'],
      ['M', 'N', 'O', 'P', 'Q', 'R'],
      ['S', 'T', 'U', 'V', 'W', 'X'],
      ['Y', 'Z']
    ]
  };

  const state = {
    symbols: [],
    categories: [],
    currentCategoryIndex: 0,
    viewFilter: 'none',

    currentPhrase: [],
    phraseHistory: [],

    isEditMode: false,
    currentEditingSymbol: null,

    isSpellMode: false,
    spellTyped: '',
    spellMatches: [],

    suggestions: [],

    settings: { ...DEFAULT_SETTINGS },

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
      try { localStorage.removeItem(key); } catch { }
    }
  };

  const el = {};
  [
    'hmo', 'modeNote', 'exitEditBtn',
    'settingsToggle', 'settingsMenu', 'addSymbolBtn', 'editModeBtn', 'editModeIcon', 'editModeLabel',
    'saveBtn', 'exportBtn', 'importBtn', 'importFile', 'manageCategoriesBtn', 'openSettingsPanelBtn',
    'aboutBtn', 'infoToggle',
    'updateBanner', 'updateAddBtn', 'updateDismissBtn',
    'phraseDisplay', 'speakBtn', 'undoBtn', 'copyBtn', 'clearBtn',
    'autoSpeakBtn', 'spellBtn', 'favFilterBtn', 'favCount', 'coreFilterBtn',
    'suggestionsBar', 'suggestionsList',
    'boardWrap', 'boardScroll', 'boardPrevBtn', 'boardNextBtn', 'categoryIndicator', 'categoryDropdown',
    'categoryList', 'folderGrid', 'board', 'boardEmpty', 'boardEmptyText',
    'spellScreen', 'spellExitBtn', 'spellTyped', 'spellClearBtn', 'spellMatches', 'spellKeyboard',
    'editModal', 'modalTitle', 'closeModal', 'symbolForm', 'symbolPreview', 'symbolText', 'symbolImage',
    'symbolImageFile', 'symbolColor', 'symbolColorHex', 'colorPresets', 'colorDetails', 'colorWheel',
    'colorBrightness', 'colorBrightnessOut', 'colorR', 'colorG', 'colorB', 'colorROut', 'colorGOut',
    'colorBOut', 'symbolCategory', 'categoryOptions', 'symbolCore', 'symbolHidden', 'deleteBtn', 'cancelEdit',
    'categoriesModal', 'closeCategoriesModal', 'closeCategoriesBtn', 'categoriesList', 'categoriesCount',
    'newCategoryName', 'addCategoryBtn',
    'settingsModal', 'closeSettingsModal', 'closeSettingsBtn', 'settingsThemeSelect', 'settingsVolume',
    'settingsVolumeOut', 'settingsRate', 'settingsRateOut', 'settingsPitch', 'settingsPitchOut',
    'settingsVoiceSelect', 'testVoiceBtn', 'settingsAutoSpeak', 'settingsKeyboardLayout',
    'settingsSpeakOnKeyPress', 'settingsPredictive', 'settingsSpeakOnDrop', 'settingsRevealHidden',
    'clearPredictionsBtn', 'settingsGridSizeSelect', 'restoreDefaultsBtn',
    'infoModal', 'closeInfoModal', 'closeInfoBtn',
    'aboutModal', 'closeAboutModal', 'closeAboutBtn', 'aboutVersion', 'aboutLinks',
    'restoreModal', 'closeRestoreModal', 'restoreSymReplace', 'restoreSymAdd', 'restoreSymKeep',
    'restoreCategories', 'restoreSettings', 'cancelRestoreBtn', 'confirmRestoreBtn',
    'importModal', 'closeImportModal', 'importSummary', 'importReplaceBtn', 'importMergeBtn', 'importCancelBtn',
    'confirmModal', 'confirmTitle', 'confirmMessage', 'confirmCancel', 'confirmOk',
    'toast'
  ].forEach((id) => { el[id] = document.getElementById(id); });

  const hasSpeech = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const reducedMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function clampNum(value, min, max, fallback) {
    const n = typeof value === 'number' ? value : parseFloat(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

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

  function symbolGlyph(symbol, className) {
    if (isImageSource(symbol.image)) {
      const img = document.createElement('img');
      img.src = symbol.image;
      img.alt = '';
      img.draggable = false;
      if (className) img.className = className;
      return img;
    }
    const span = document.createElement('span');
    span.className = className || 'glyph-emoji';
    span.textContent = symbol.image || '';
    return span;
  }

  function haptic(ms = 8) {
    try {
      if (navigator.vibrate && !(reducedMotion && reducedMotion.matches)) navigator.vibrate(ms);
    } catch { }
  }

  function showToast(msg, timeout = 2200) {
    if (!el.toast || !msg) return;

    if (state.toastVisibleTimer) clearTimeout(state.toastVisibleTimer);
    if (state.toastHideTimer) clearTimeout(state.toastHideTimer);

    el.toast.textContent = msg;
    el.toast.style.opacity = '1';
    el.toast.style.visibility = 'visible';

    state.toastVisibleTimer = setTimeout(() => {
      el.toast.style.opacity = '0';
      state.toastHideTimer = setTimeout(() => {
        el.toast.style.visibility = 'hidden';
        state.toastVisibleTimer = state.toastHideTimer = null;
      }, 300);
    }, timeout);
  }

  function normaliseHex(input) {
    let s = String(input || '').trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(s)) s = s.replace(/./g, (c) => c + c);
    if (/^[0-9a-f]{8}$/i.test(s)) s = s.slice(2);
    if (!/^[0-9a-f]{6}$/i.test(s)) return null;
    return '#' + s.toLowerCase();
  }

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbToHex(r, g, b) {
    const h = (v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0');
    return '#' + h(r) + h(g) + h(b);
  }

  function rgbToHsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;

    if (d !== 0) {
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }

    return { h, s: max === 0 ? 0 : d / max, v: max };
  }

  function hsvToRgb(h, s, v) {
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r = 0, g = 0, b = 0;

    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }

    return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
  }

  function readableText(color) {
    const hex = normaliseHex(color);
    if (!hex) return '';

    const n = parseInt(hex.slice(1), 16);
    const lin = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    const lum = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);

    const withWhite = 1.05 / (lum + 0.05);
    const withDark = (lum + 0.05) / 0.0592;
    return withWhite > withDark ? '#ffffff' : '#111827';
  }

  const modalClosers = new Map();
  const ALL_MODALS = [
    el.editModal, el.categoriesModal, el.settingsModal, el.infoModal, el.aboutModal,
    el.restoreModal, el.importModal, el.confirmModal
  ];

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
        try { prevFocus.focus(); } catch { }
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
      'button, [href], input:not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])'
    )].filter((node) => node.offsetParent !== null && !node.disabled);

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
    ALL_MODALS.forEach((modal) => {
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

  let pendingConfirm = null;

  function resolveConfirm(value) {
    if (!pendingConfirm) return;
    const done = pendingConfirm;
    pendingConfirm = null;
    closeModal(el.confirmModal);
    done(value);
  }

  function confirmDialog({ title = 'Are you sure?', message = '', okLabel = 'OK', danger = true } = {}) {
    if (pendingConfirm) resolveConfirm(false);

    return new Promise((resolve) => {
      pendingConfirm = resolve;
      el.confirmTitle.textContent = title;
      el.confirmMessage.textContent = message;
      el.confirmOk.textContent = okLabel;
      el.confirmOk.classList.toggle('btn-danger', danger);
      openModal(el.confirmModal, '#confirmCancel');
    });
  }

  function normaliseCategoryName(name) {
    return String(name || '')
      .split('/')
      .map((part) => part.trim().replace(/\s+/g, ' '))
      .filter(Boolean)
      .join('/');
  }

  const CategoryTree = {
    isFolder(category, all) {
      const prefix = category + '/';
      return all.some((c) => c.startsWith(prefix));
    },

    childrenOf(parent, all) {
      const prefix = parent + '/';
      return all.filter((c) => c.startsWith(prefix) && c.length > prefix.length && !c.slice(prefix.length).includes('/'));
    },

    leafName(category) {
      return category.slice(category.lastIndexOf('/') + 1);
    },

    displayPath(category) {
      return category.split('/').join(' › ');
    },

    depth(category) {
      return category.split('/').length - 1;
    },

    inSubtree(category, root) {
      return category === root || category.startsWith(root + '/');
    },

    withAncestors(all) {
      const seen = new Set();
      const ordered = [];

      all.forEach((raw) => {
        const cat = normaliseCategoryName(raw);
        if (!cat) return;
        const parts = cat.split('/');
        let prefix = '';
        parts.forEach((part, i) => {
          prefix = i === 0 ? part : prefix + '/' + part;
          if (!seen.has(prefix)) {
            seen.add(prefix);
            ordered.push(prefix);
          }
        });
      });

      const children = new Map();
      const roots = [];
      ordered.forEach((cat) => {
        const i = cat.lastIndexOf('/');
        if (i === -1) {
          roots.push(cat);
        } else {
          const parent = cat.slice(0, i);
          if (!children.has(parent)) children.set(parent, []);
          children.get(parent).push(cat);
        }
      });

      const out = [];
      const visit = (cat) => {
        out.push(cat);
        (children.get(cat) || []).forEach(visit);
      };
      roots.forEach(visit);
      return out;
    }
  };

  function parseSymbolsText(content) {
    const out = [];
    let id = 1;

    String(content).split(/\r?\n/).forEach((raw) => {
      const line = raw.trim();
      if (!line) return;

      const p = line.split(';').map((s) => s.trim());
      if (p.length < 4) return;

      const [text, image, color, category] = p;
      if (!text || !image || !color || !category) return;

      out.push({
        id: id++,
        text,
        image,
        color: normaliseHex(color) || '#4a86e8',
        category: normaliseCategoryName(category),
        favorite: p[4] === 'true',
        core: p[5] === 'true',
        hidden: p[6] === 'true'
      });
    });

    return out;
  }

  function sanitiseSymbol(raw, stats) {
    if (!raw || typeof raw !== 'object') return null;

    const text = typeof raw.text === 'string' ? raw.text.trim() : '';
    if (!text) return null;

    let image = typeof raw.image === 'string' ? raw.image.trim() : '';
    if (image.startsWith('file:')) {
      image = '';
      if (stats) stats.droppedImages++;
    }
    if (!image) image = text.charAt(0).toUpperCase() || '?';

    const category = normaliseCategoryName(raw.category) || DEFAULT_FALLBACK_CATEGORY;

    return {
      id: Number.isFinite(Number(raw.id)) ? Number(raw.id) : 0,
      text,
      image,
      color: normaliseHex(raw.color) || '#4a86e8',
      category,
      favorite: raw.favorite === true,
      core: raw.core === true,
      hidden: raw.hidden === true
    };
  }

  function sanitiseSymbolList(list, stats, takenIds = new Set()) {
    const out = [];
    const used = new Set(takenIds);
    let next = 1;
    used.forEach((id) => { if (id >= next) next = id + 1; });

    (Array.isArray(list) ? list : []).forEach((raw) => {
      const sym = sanitiseSymbol(raw, stats);
      if (!sym) return;
      if (!sym.id || sym.id < 1 || used.has(sym.id)) sym.id = 0;
      out.push(sym);
      if (sym.id) {
        used.add(sym.id);
        if (sym.id >= next) next = sym.id + 1;
      }
    });

    out.forEach((sym) => {
      if (!sym.id) {
        sym.id = next++;
        used.add(sym.id);
      }
    });

    return out;
  }

  function symbolKey(s) {
    return `${s.text.toLowerCase()}|${s.image}|${s.color}|${s.category}`;
  }

  function nextSymbolId() {
    return state.symbols.reduce((max, s) => Math.max(max, s.id), 0) + 1;
  }

  function symbolById(id) {
    return state.symbols.find((s) => s.id === id) || null;
  }

  function sanitiseSettings(raw) {
    const s = { ...DEFAULT_SETTINGS };
    if (!raw || typeof raw !== 'object') return s;

    if (THEMES[raw.theme]) s.theme = raw.theme;
    s.volume = clampNum(raw.volume, 0, 1, s.volume);
    s.speechRate = clampNum(raw.speechRate, 0.5, 2, s.speechRate);
    s.pitch = clampNum(raw.pitch, 0.5, 2, s.pitch);
    if (typeof raw.voiceName === 'string' && raw.voiceName.trim()) s.voiceName = raw.voiceName;
    if (typeof raw.autoSpeak === 'boolean') s.autoSpeak = raw.autoSpeak;
    if (GRID_SIZES.includes(raw.gridSize)) s.gridSize = raw.gridSize;
    if (typeof raw.predictiveTextEnabled === 'boolean') s.predictiveTextEnabled = raw.predictiveTextEnabled;
    if (typeof raw.speakOnDrop === 'boolean') s.speakOnDrop = raw.speakOnDrop;
    if (KEYBOARD_LAYOUTS.includes(raw.keyboardLayout)) s.keyboardLayout = raw.keyboardLayout;
    if (typeof raw.speakOnKeyPress === 'boolean') s.speakOnKeyPress = raw.speakOnKeyPress;
    if (typeof raw.revealHiddenInEdit === 'boolean') s.revealHiddenInEdit = raw.revealHiddenInEdit;

    return s;
  }

  function saveSettings() {
    store.set(LS.settingsKey, JSON.stringify(state.settings));
    store.set(LS.volumeKey, String(state.settings.volume));
    store.set(LS.themeKey, state.settings.theme);
  }

  function loadSettings() {
    let raw = null;
    try {
      const text = store.get(LS.settingsKey);
      raw = text ? JSON.parse(text) : null;
    } catch {
      raw = null;
    }

    if (!raw || typeof raw !== 'object') raw = {};
    const legacyVolume = store.get(LS.volumeKey);
    const legacyTheme = store.get(LS.themeKey);
    const legacyVoice = store.get(LS.voiceKey);
    if (raw.volume === undefined && legacyVolume) raw.volume = parseFloat(legacyVolume);
    if (raw.theme === undefined && legacyTheme) raw.theme = legacyTheme;
    if (raw.voiceName === undefined && legacyVoice) raw.voiceName = legacyVoice;

    state.settings = sanitiseSettings(raw);
    if (legacyVoice) store.remove(LS.voiceKey);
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

  function applyGridSetting() {
    el.board.classList.remove('grid-3x4', 'grid-4x6', 'grid-6x8', 'fixed-grid');

    if (state.settings.gridSize && state.settings.gridSize !== 'auto') {
      el.board.classList.add('fixed-grid', `grid-${state.settings.gridSize}`);
    }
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

  function saveCategories() {
    store.set(LS.categoriesKey, JSON.stringify(state.categories));
  }

  function persistCategoryIndex() {
    store.set(LS.categoryKey, String(state.currentCategoryIndex));
    store.set(LS.categoryNameKey, currentCategory());
  }

  function currentCategory() {
    return state.categories[state.currentCategoryIndex] || '';
  }

  let seedCache = null;

  async function loadSeed() {
    if (seedCache) return seedCache;

    try {
      const response = await fetch(SYMBOLS_URL);
      if (!response.ok) throw new Error('HTTP ' + response.status);
      seedCache = parseSymbolsText(await response.text());
      return seedCache;
    } catch {
      return null;
    }
  }

  function seedCopy(seed) {
    return seed.map((s) => ({ ...s }));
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
      const stats = { droppedImages: 0 };
      state.symbols = sanitiseSymbolList(stored, stats);

      const schema = parseInt(store.get(LS.schemaKey) || '0', 10);
      if (schema < SCHEMA_VERSION) {
        saveSymbols(true);
        store.set(LS.schemaKey, String(SCHEMA_VERSION));
        if (store.get(LS.vocabOfferKey) !== 'dismissed') store.set(LS.vocabOfferKey, 'pending');
      }
      return;
    }

    const seed = await loadSeed();
    if (seed && seed.length) {
      state.symbols = seedCopy(seed);
      saveSymbols(true);
      store.set(LS.schemaKey, String(SCHEMA_VERSION));
    } else {
      state.symbols = [];
      showToast('Could not load symbols.txt. Starting with an empty board.');
    }
  }

  function loadCategories() {
    let stored = [];
    try {
      const raw = store.get(LS.categoriesKey);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) stored = parsed.filter((c) => typeof c === 'string');
    } catch {
      stored = [];
    }

    const merged = CategoryTree.withAncestors([...stored, ...state.symbols.map((s) => s.category)]);
    state.categories = merged.length ? merged : CategoryTree.withAncestors(FALLBACK_CATEGORIES);
    saveCategories();
  }

  function ensureCategory(name) {
    const cat = normaliseCategoryName(name);
    if (!cat || state.categories.includes(cat)) return cat;

    const currentName = currentCategory();
    state.categories = CategoryTree.withAncestors([...state.categories, cat]);
    const idx = state.categories.indexOf(currentName);
    state.currentCategoryIndex = idx === -1 ? 0 : idx;
    saveCategories();
    return cat;
  }

  function mergeBuiltIns(seed) {
    const have = new Set(state.symbols.map(symbolKey));
    let id = nextSymbolId();
    let added = 0;

    seed.forEach((s) => {
      if (have.has(symbolKey(s))) return;
      state.symbols.push({ ...s, id: id++ });
      added++;
    });

    const currentName = currentCategory();
    state.categories = CategoryTree.withAncestors([
      ...state.categories,
      ...seed.map((s) => s.category)
    ]);
    const idx = state.categories.indexOf(currentName);
    state.currentCategoryIndex = idx === -1 ? 0 : idx;

    saveSymbols(true);
    saveCategories();
    return added;
  }

  const Predict = (() => {
    const SCHEMA = 2;
    const LAMBDA_TRIGRAM = 0.55;
    const LAMBDA_BIGRAM = 0.30;
    const LAMBDA_UNIGRAM = 0.15;
    const SCORE_EPSILON = 1e-6;
    const MIN_WEIGHT = 0.05;
    const HALF_LIFE_MS = 30 * 24 * 60 * 60 * 1000;
    const DECAY_MIN_INTERVAL_MS = 60 * 60 * 1000;
    const PERSIST_DEBOUNCE_MS = 400;

    const REPEATABLE = new Set(['more', 'again', 'please', 'very', 'no', 'yes', 'stop']);

    let unigrams = new Map();
    let bigrams = new Map();
    let trigrams = new Map();
    let lastUsed = new Map();
    let categoryTransitions = new Map();
    let positionSum = new Map();
    let positionCount = new Map();
    let lastDecay = 0;
    let phraseCount = 0;
    let uniTotal = 0;
    let uniDirty = true;
    let persistTimer = null;

    function normalise(text) {
      const t = String(text || '').trim().toLowerCase();
      let end = t.length;
      while (end > 0 && ' ?!.,;:'.includes(t[end - 1])) end--;
      return t.slice(0, end);
    }

    const bump = (map, key, by = 1) => map.set(key, (map.get(key) || 0) + by);

    function row(map, key) {
      let r = map.get(key);
      if (!r) {
        r = new Map();
        map.set(key, r);
      }
      return r;
    }

    function sum(map) {
      let total = 0;
      map.forEach((v) => { total += v; });
      return total;
    }

    function ensureUniTotal() {
      if (uniDirty) {
        uniTotal = sum(unigrams);
        uniDirty = false;
      }
      return uniTotal;
    }

    const CAT_GREETING = ['Phrases/Greetings', 'Communication/Greetings'];
    const CAT_QUESTION = ['Questions', 'Phrases/Questions', 'Phrases/Conversation Questions', 'Core Words/Question Words'];
    const CAT_REQUEST = ['Needs & Wants', 'Phrases/Wants & Needs', 'Self-Care'];
    const CAT_FEELING = ['Feelings & Emotions', 'Feelings'];

    function inferIntent(phrase) {
      let greeting = false, question = false, request = false, feeling = false;
      const starts = (c, list) => list.some((p) => c.startsWith(p));

      phrase.forEach((s) => {
        const c = s.category || '';
        if (starts(c, CAT_GREETING)) greeting = true;
        else if (starts(c, CAT_QUESTION)) question = true;
        else if (starts(c, CAT_REQUEST)) request = true;
        else if (starts(c, CAT_FEELING)) feeling = true;
      });

      if (greeting) return 'greeting';
      if (question) return 'question';
      if (request) return 'request';
      if (feeling) return 'feeling';
      return 'none';
    }

    const INTENT_BOOST = {
      greeting: ['Communication/About Me', 'About Me', 'Core Words/Pronouns', 'People/Pronouns',
        'Communication/Greetings', 'Phrases/Greetings'],
      question: ['Communication/Responses', 'Core Words/Responses', 'Feelings', 'Core Words/Pronouns',
        'People/Pronouns'],
      request: ['Food & Drink', 'Activities & Play', 'Play & Leisure', 'Needs & Wants',
        'Phrases/Wants & Needs', 'Self-Care', 'Places'],
      feeling: ['Feelings', 'Needs & Wants/Comfort', 'Self-Regulation', 'Core Words/Pronouns', 'People/Pronouns'],
      none: []
    };

    const t = (text) => ({ text: normalise(text), prefixes: null });
    const c = (...prefixes) => ({ text: null, prefixes });

    const FOOD = c('Food & Drink');
    const PLAY = c('Activities & Play', 'Play & Leisure');
    const NEEDS = c('Needs & Wants', 'Phrases/Wants & Needs', 'Self-Care');
    const BODY = c('Body & Health');
    const PLACES = c('Places');
    const FEELINGS = c('Feelings & Emotions', 'Feelings');
    const ABOUT_ME = c('Communication/About Me', 'About Me');

    const CURATED = new Map();
    const rule = (context, ...targets) => CURATED.set(normalise(context), targets);

    rule('hello', t('my name is'), t('how are you?'), t('good morning'), ABOUT_ME);
    rule('hi', t('how are you?'), t('my name is'));
    rule('good morning', t('how are you?'), t("i'm ready"), FOOD);
    rule('good afternoon', t('how are you?'), t("i'm ready"), FOOD);
    rule('good evening', t('good night'), t('rest'), FOOD);
    rule('good night', t('sleep'), t('rest'), t('i love you'));
    rule('goodbye', t('see you later'), t('take care'), t('thank you'));
    rule('see you later', t('take care'), t('thank you'));
    rule('please', t('help'), t('wait'), t('thank you'), t('more'));
    rule('thank you', t('please'), t("you're welcome"));
    rule('sorry', t('please'), t('excuse me'), t('help'));
    rule('excuse me', t('please'), t('sorry'), t('help'));
    rule('welcome', t('thank you'), t('hello'));

    rule('yes', t('please'), t('thank you'), t('ok'));
    rule('no', t('thanks'), t('stop'), t("i don't want"));
    rule('maybe', t("i don't know"), t('wait'), t('please'));
    rule('ok', t('thank you'), t('please'));
    rule('help', t('please'), t('now'), t('i need'));
    rule('stop', t('please'), t('now'), t('help'));
    rule('wait', t('please'), t('now'), t('soon'));
    rule('finished', t('thank you'), t('all done now'), t('break'));
    rule('more', t('please'), t('water'), t('food'), FOOD, PLAY);

    rule('i want', FOOD, PLAY, NEEDS, PLACES);
    rule('i need', NEEDS, BODY, c('People/Helpers'));
    rule('want', FOOD, PLAY, NEEDS);
    rule('need', NEEDS, BODY);
    rule("i don't want", t('stop'), t('space'), t('break'));
    rule("i don't understand", t('please'), t('again'), t('help'));
    rule("i don't know", t('sorry'), t('help'), t('maybe'));
    rule('i understand', t('thank you'), t('ok'), t('yes'));
    rule('i love you', t('hug'), t('thank you'));
    rule("i'm here", t('hello'), t('please'));
    rule("i'm ready", t('yes'), t('please'));
    rule('i miss you', t('hug'), t('love'));

    rule('toilet', t('please'), t('now'), t('help'));
    rule('water', t('please'), t('more'), t('thank you'));
    rule('food', t('please'), t('more'), t('thank you'));
    rule('hungry', t('food'), t('please'), t('eat'));
    rule('thirsty', t('water'), t('please'), t('drink'));
    rule('tired', t('rest'), t('sleep'), t('break'));

    rule('pain', t('help'), t('doctor'), t('medicine'), BODY);
    rule('medicine', t('please'), t('now'), t('thank you'));
    rule('headache', t('medicine'), t('rest'), t('help'));
    rule('stomach ache', t('medicine'), t('toilet'), t('help'));
    rule('sick', t('medicine'), t('rest'), t('help'));

    rule('happy', t('thank you'), t('love'));
    rule('sad', t('hug'), t('help'), t('i need'));
    rule('angry', t('space'), t('break'), t('alone'));
    rule('scared', t('hug'), t('help'), t('safe'));
    rule('lonely', t('hug'), t('friend'), t('i miss you'));
    rule('overwhelmed', t('space'), t('quiet'), t('break'));

    rule('hug', t('please'), t('thank you'), t('more'));
    rule('space', t('please'), t('now'), t('alone'));
    rule('break', t('please'), t('now'), t('soon'));
    rule('rest', t('please'), t('now'), t('sleep'));

    rule('how are you?', t('happy'), t('sad'), t('tired'));
    rule('what?', t("i don't understand"), t('please'), t('again'));
    rule('where?', t('home'), t('toilet'), t('outside'));
    rule('when?', t('now'), t('later'), t('soon'));
    rule('why?', t("i don't know"), t('please'), t('tell me'));
    rule('who?', t('me'), t('you'), t('mum'), t('dad'));
    rule('what next?', t('play'), t('eat'), t('home'));
    rule('how long?', t('soon'), t('wait'), t('now'));

    rule('i', c('Actions'), FEELINGS, NEEDS);
    rule('my', c('People/Family'), ABOUT_ME);
    rule('your', c('People'), c('Descriptors', 'Core Words/Describing Words'));
    rule('go', PLACES);
    rule('go to', PLACES);
    rule('to', PLACES, c('Actions'));
    rule('can i', PLAY, FOOD, PLACES);
    rule('can you', c('Actions'));
    rule('do you', PLAY, FEELINGS);

    function matchesTarget(targets, key, category) {
      for (const target of targets) {
        if (target.text && target.text === key) return true;
        if (target.prefixes && target.prefixes.some((p) => category.startsWith(p))) return true;
      }
      return false;
    }

    function record(phrase, now) {
      if (!phrase.length) return;
      maybeDecay(now);

      phrase.forEach((s) => lastUsed.set(normalise(s.text), now));

      phrase.forEach((s, idx) => {
        const key = normalise(s.text);
        if (!key) return;
        bump(positionSum, key, idx);
        bump(positionCount, key, 1);
      });

      const unique = new Set(phrase.map((s) => normalise(s.text)).filter(Boolean));
      unique.forEach((key) => bump(unigrams, key, 1));
      uniDirty = true;

      for (let i = 0; i < phrase.length - 1; i++) {
        const a = normalise(phrase[i].text);
        const b = normalise(phrase[i + 1].text);
        if (!a || !b) continue;
        bump(row(bigrams, a), b);

        const ca = phrase[i].category;
        const cb = phrase[i + 1].category;
        if (ca && cb) bump(row(categoryTransitions, ca), cb);
      }

      for (let i = 0; i < phrase.length - 2; i++) {
        const a = normalise(phrase[i].text);
        const b = normalise(phrase[i + 1].text);
        const d = normalise(phrase[i + 2].text);
        if (!a || !b || !d) continue;
        bump(row(row(trigrams, a), b), d);
      }

      phraseCount++;
      schedulePersist();
    }

    function rank(phrase, candidates, now, limit = MAX_SUGGESTIONS, allowRepetition = false) {
      if (!candidates.length) return [];

      const c1 = phrase.length ? normalise(phrase[phrase.length - 1].text) : null;
      const c2 = phrase.length >= 2 ? normalise(phrase[phrase.length - 2].text) : null;

      const triRow = (c1 !== null && c2 !== null && trigrams.get(c2)) ? (trigrams.get(c2).get(c1) || null) : null;
      const biRow = c1 !== null ? (bigrams.get(c1) || null) : null;

      const triTotal = triRow ? sum(triRow) : 0;
      const biTotal = biRow ? sum(biRow) : 0;
      const uniSum = ensureUniTotal();

      const lTri = triRow && triTotal > 0 ? LAMBDA_TRIGRAM : 0;
      const lBi = biRow && biTotal > 0 ? LAMBDA_BIGRAM : 0;
      const lUni = uniSum > 0 ? LAMBDA_UNIGRAM : 0;
      const lTotal = lTri + lBi + lUni;

      const phraseKeys = new Set(phrase.map((s) => normalise(s.text)));

      const lastCategory = phrase.length ? phrase[phrase.length - 1].category : null;
      const lastTop = lastCategory ? lastCategory.split('/')[0] : null;
      const catRow = lastCategory ? categoryTransitions.get(lastCategory) : null;
      const catTotal = catRow ? sum(catRow) : 0;

      const intent = inferIntent(phrase);
      const curated = c1 !== null ? (CURATED.get(c1) || []) : [];
      const intentPrefixes = INTENT_BOOST[intent];

      const scored = [];

      for (const sym of candidates) {
        const key = normalise(sym.text);
        if (!key) continue;

        const repeatable = REPEATABLE.has(key);
        const already = phraseKeys.has(key);
        if (already && !allowRepetition && !repeatable) continue;

        let base = 0;
        if (lTotal > 0) {
          const pTri = lTri > 0 ? (triRow.get(key) || 0) / triTotal : 0;
          const pBi = lBi > 0 ? (biRow.get(key) || 0) / biTotal : 0;
          const pUni = lUni > 0 ? (unigrams.get(key) || 0) / uniSum : 0;
          base = (lTri * pTri + lBi * pBi + lUni * pUni) / lTotal;
        }

        let boost = 1;
        const category = sym.category || '';

        if (sym.core) boost *= 1.25;
        if (sym.favorite) boost *= 1.12;

        if (lastCategory) {
          if (category === lastCategory) boost *= 1.25;
          else if (lastTop && category.split('/')[0] === lastTop) boost *= 1.08;
        }

        if (catRow && catTotal > 0) {
          const tr = catRow.get(category) || 0;
          if (tr > 0) boost *= 1 + 0.35 * (tr / catTotal);
        }

        const seen = lastUsed.get(key);
        if (seen) {
          const hours = Math.max(0, now - seen) / 3600000;
          boost *= 1 + 0.40 * Math.exp(-hours / 12);
        }

        const pc = positionCount.get(key) || 0;
        if (pc > 0) {
          const avg = (positionSum.get(key) || 0) / pc;
          boost *= 1 + 0.20 * Math.exp(-Math.abs(avg - phrase.length) / 3);
        }

        if (curated.length && matchesTarget(curated, key, category)) boost *= 1.60;

        if (lTri === 0 && lBi === 0 && intentPrefixes.length && intentPrefixes.some((p) => category.startsWith(p))) {
          boost *= 1.25;
        }

        if (already && (allowRepetition || repeatable)) boost *= repeatable ? 0.60 : 0.30;

        scored.push({ sym, score: (base + SCORE_EPSILON) * boost });
      }

      scored.sort((a, b) => (b.score - a.score) || (a.sym.text < b.sym.text ? -1 : a.sym.text > b.sym.text ? 1 : 0));
      return scored.slice(0, limit).map((r) => r.sym);
    }

    function maybeDecay(now) {
      if (!lastDecay) {
        lastDecay = now;
        return;
      }
      const elapsed = now - lastDecay;
      if (elapsed < DECAY_MIN_INTERVAL_MS) return;

      const factor = Math.exp(-Math.LN2 * elapsed / HALF_LIFE_MS);
      if (factor < 0.9999) {
        scaleAll(factor);
        prune();
      }
      lastDecay = now;
    }

    function scaleMap(m, factor) {
      m.forEach((v, k) => m.set(k, v * factor));
    }

    function scaleAll(factor) {
      scaleMap(unigrams, factor);
      bigrams.forEach((r) => scaleMap(r, factor));
      trigrams.forEach((outer) => outer.forEach((r) => scaleMap(r, factor)));
      categoryTransitions.forEach((r) => scaleMap(r, factor));
      uniDirty = true;
    }

    function pruneMap(m) {
      m.forEach((v, k) => { if (v < MIN_WEIGHT) m.delete(k); });
    }

    function prune() {
      pruneMap(unigrams);
      bigrams.forEach((r, k) => { pruneMap(r); if (!r.size) bigrams.delete(k); });
      trigrams.forEach((outer, k) => {
        outer.forEach((r, k2) => { pruneMap(r); if (!r.size) outer.delete(k2); });
        if (!outer.size) trigrams.delete(k);
      });
      categoryTransitions.forEach((r, k) => { pruneMap(r); if (!r.size) categoryTransitions.delete(k); });
      uniDirty = true;
    }

    const obj = (m) => Object.fromEntries(m);
    const obj2 = (m) => Object.fromEntries([...m].map(([k, v]) => [k, obj(v)]));
    const obj3 = (m) => Object.fromEntries([...m].map(([k, v]) => [k, obj2(v)]));

    function snapshot() {
      return {
        schemaVersion: SCHEMA,
        unigrams: obj(unigrams),
        bigrams: obj2(bigrams),
        trigrams: obj3(trigrams),
        lastUsedMillis: obj(lastUsed),
        categoryTransitions: obj2(categoryTransitions),
        positionSum: obj(positionSum),
        positionCount: obj(positionCount),
        lastDecayMillis: lastDecay,
        phraseCount
      };
    }

    const map = (o) => new Map(Object.entries(o || {}));
    const map2 = (o) => new Map(Object.entries(o || {}).map(([k, v]) => [k, map(v)]));
    const map3 = (o) => new Map(Object.entries(o || {}).map(([k, v]) => [k, map2(v)]));

    function restore(model, now) {
      unigrams = map(model.unigrams);
      bigrams = map2(model.bigrams);
      trigrams = map3(model.trigrams);
      lastUsed = map(model.lastUsedMillis);
      categoryTransitions = map2(model.categoryTransitions);
      positionSum = map(model.positionSum);
      positionCount = map(model.positionCount);
      lastDecay = Number(model.lastDecayMillis) || 0;
      phraseCount = Number(model.phraseCount) || 0;
      uniDirty = true;
      maybeDecay(now);
    }

    function load() {
      try {
        const raw = store.get(LS.predictionsKey);
        if (!raw) return;
        const model = JSON.parse(raw);
        if (!model || model.schemaVersion !== SCHEMA) return;
        restore(model, Date.now());
      } catch {

      }
    }

    function flush() {
      if (persistTimer) {
        clearTimeout(persistTimer);
        persistTimer = null;
      }
      if (!phraseCount) return;
      store.set(LS.predictionsKey, JSON.stringify(snapshot()));
    }

    function schedulePersist() {
      if (persistTimer) clearTimeout(persistTimer);
      persistTimer = setTimeout(flush, PERSIST_DEBOUNCE_MS);
    }

    function clear() {
      if (persistTimer) clearTimeout(persistTimer);
      persistTimer = null;
      unigrams = new Map();
      bigrams = new Map();
      trigrams = new Map();
      lastUsed = new Map();
      categoryTransitions = new Map();
      positionSum = new Map();
      positionCount = new Map();
      lastDecay = 0;
      phraseCount = 0;
      uniDirty = true;
      store.remove(LS.predictionsKey);
    }

    return {
      load,
      flush,
      clear,
      record: (phrase) => record(phrase, Date.now()),
      suggest: (phrase, candidates, limit, allowRepetition) =>
        rank(phrase, candidates, Date.now(), limit, allowRepetition),
      normalise
    };
  })();

  let speechWarned = false;

  function chosenVoice() {
    const name = state.settings.voiceName;
    if (!name || !hasSpeech) return null;
    return speechSynthesis.getVoices().find((v) => v.name === name) || null;
  }

  function speak(text, { flush = true, voiceName } = {}) {
    if (!text || !String(text).trim()) return;

    if (!hasSpeech) {
      if (!speechWarned) {
        speechWarned = true;
        showToast('This browser cannot speak aloud. Try Chrome, Edge, Safari or Firefox.', 4000);
      }
      return;
    }

    if (flush) speechSynthesis.cancel();

    const ut = new SpeechSynthesisUtterance(String(text));
    ut.rate = state.settings.speechRate;
    ut.pitch = state.settings.pitch;
    ut.volume = state.settings.volume;

    const wanted = voiceName === undefined ? state.settings.voiceName : voiceName;
    if (wanted) {
      const voice = speechSynthesis.getVoices().find((v) => v.name === wanted);
      if (voice) ut.voice = voice;
    }

    ut.onerror = (event) => {
      if (event.error === 'interrupted' || event.error === 'canceled') return;
      console.error('Speech synthesis error:', event);

      if (state.settings.voiceName && ut.voice) {
        showToast('Speech error. Trying the default voice.');
        state.settings.voiceName = null;
        saveSettings();
        const fallback = new SpeechSynthesisUtterance(String(text));
        fallback.rate = state.settings.speechRate;
        fallback.pitch = state.settings.pitch;
        fallback.volume = state.settings.volume;
        speechSynthesis.speak(fallback);
      }
    };

    speechSynthesis.speak(ut);
  }

  function previewSpeak(symbol) {
    if (symbol) speak(symbol.text);
  }

  function speakPhrase() {
    if (!state.currentPhrase.length) return;

    const text = state.currentPhrase.map((s) => s.text).join(' ');
    if (!text.trim()) return;

    speak(text);
    Predict.record(state.currentPhrase);
    refreshSuggestions();
  }

  function backupPhrase() {
    state.phraseHistory.push(state.currentPhrase.slice());
    if (state.phraseHistory.length > MAX_PHRASE_HISTORY) state.phraseHistory.shift();
  }

  function undo() {
    if (!state.phraseHistory.length) {
      showToast('Nothing to undo');
      return;
    }

    const alive = new Set(state.symbols.map((s) => s.id));
    state.currentPhrase = state.phraseHistory.pop().filter((s) => alive.has(s.id));
    updatePhraseDisplay();
    showToast('Undo');
  }

  function addToPhrase(symbol, { fromDrop = false, index = null } = {}) {
    if (!symbol) return;

    backupPhrase();
    if (index === null || index >= state.currentPhrase.length) state.currentPhrase.push(symbol);
    else state.currentPhrase.splice(Math.max(0, index), 0, symbol);
    updatePhraseDisplay();

    haptic(8);
    if (state.settings.autoSpeak && (!fromDrop || state.settings.speakOnDrop)) speak(symbol.text);
  }

  function removePhraseItem(index) {
    if (index < 0 || index >= state.currentPhrase.length) return;
    backupPhrase();
    state.currentPhrase.splice(index, 1);
    updatePhraseDisplay();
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

  function insertIndexAt(x, y, skip = null) {
    const items = [...el.phraseDisplay.querySelectorAll('.phrase-item')].filter((n) => n !== skip);
    if (!items.length) return 0;

    let best = 0;
    let bestDist = Infinity;
    let bestBox = null;

    items.forEach((item, i) => {
      const box = item.getBoundingClientRect();
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      const dist = (cx - x) ** 2 + ((cy - y) * 2) ** 2;
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
        bestBox = box;
      }
    });

    return best + (x > bestBox.left + bestBox.width / 2 ? 1 : 0);
  }

  function markDropPosition(index, skip = null) {
    const items = [...el.phraseDisplay.querySelectorAll('.phrase-item')].filter((n) => n !== skip);
    el.phraseDisplay.querySelectorAll('.drop-before, .drop-after').forEach((n) => n.classList.remove('drop-before', 'drop-after'));
    if (!items.length || index === null) return;

    if (index < items.length) items[index].classList.add('drop-before');
    else items[items.length - 1].classList.add('drop-after');
  }

  function clearDropMarks() {
    el.phraseDisplay.querySelectorAll('.drop-before, .drop-after').forEach((n) => n.classList.remove('drop-before', 'drop-after'));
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

      try { item.setPointerCapture(e.pointerId); } catch { }
    });

    item.addEventListener('pointermove', (e) => {
      const drag = state.phraseDrag;
      if (!drag || drag.pointerId !== e.pointerId) return;

      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;

      if (!drag.moved && Math.hypot(dx, dy) > 6) {
        drag.moved = true;
        drag.item.classList.add('dragging');
        el.phraseDisplay.classList.add('drag-active');
        haptic(15);
      }

      if (drag.moved) {
        e.preventDefault();
        markDropPosition(insertIndexAt(e.clientX, e.clientY, drag.item), drag.item);
      }
    });

    item.addEventListener('pointerup', (e) => {
      const drag = state.phraseDrag;
      if (!drag || drag.pointerId !== e.pointerId) return;
      state.phraseDrag = null;

      const insertIdx = drag.moved ? insertIndexAt(e.clientX, e.clientY, drag.item) : -1;

      drag.item.classList.remove('dragging');
      el.phraseDisplay.classList.remove('drag-active');
      clearDropMarks();

      try { drag.item.releasePointerCapture(e.pointerId); } catch { }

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
      const drag = state.phraseDrag;
      if (!drag || drag.pointerId !== e.pointerId) return;

      drag.item.classList.remove('dragging');
      el.phraseDisplay.classList.remove('drag-active');
      clearDropMarks();

      try { drag.item.releasePointerCapture(e.pointerId); } catch { }
      state.phraseDrag = null;
    });
  }

  function emptyPhraseMessage() {
    const msg = document.createElement('span');
    msg.className = 'empty-message';
    msg.textContent = 'Select symbols to build your phrase';
    return msg;
  }

  function movePhraseItemByKey(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= state.currentPhrase.length) return;

    backupPhrase();
    [state.currentPhrase[target], state.currentPhrase[index]] =
      [state.currentPhrase[index], state.currentPhrase[target]];
    updatePhraseDisplay();

    const items = el.phraseDisplay.querySelectorAll('.phrase-item');
    if (items[target]) items[target].focus();
  }

  function updatePhraseDisplay() {
    el.phraseDisplay.innerHTML = '';
    el.phraseDisplay.classList.remove('drag-active', 'drop-over');

    if (!state.currentPhrase.length) {
      el.phraseDisplay.appendChild(emptyPhraseMessage());
    } else {
      state.currentPhrase.forEach((symbol, index) => {
        const item = document.createElement('div');
        item.className = 'phrase-item';
        item.setAttribute('role', 'listitem');
        item.setAttribute('tabindex', '0');
        item.dataset.index = String(index);
        item.title = 'Tap to remove. Drag to reorder.';

        item.appendChild(symbolGlyph(symbol, isImageSource(symbol.image) ? '' : 'phrase-emoji'));

        const txt = document.createElement('span');
        txt.textContent = symbol.text;
        item.appendChild(txt);

        setupPhraseItemDrag(item, index);

        item.addEventListener('keydown', (e) => {
          if (e.key === 'Delete' || e.key === 'Backspace') {
            e.preventDefault();
            e.stopPropagation();
            removePhraseItem(index);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            e.stopPropagation();
            movePhraseItemByKey(index, -1);
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            e.stopPropagation();
            movePhraseItemByKey(index, 1);
          }
        });

        el.phraseDisplay.appendChild(item);
      });
    }

    refreshSuggestions();
  }

  function refreshSuggestions() {
    const phrase = state.currentPhrase;
    const last = phrase[phrase.length - 1];

    if (!state.settings.predictiveTextEnabled || !last || !String(last.text).trim()) {
      state.suggestions = [];
    } else {
      state.suggestions = Predict.suggest(
        phrase,
        state.symbols.filter((s) => !s.hidden),
        MAX_SUGGESTIONS,
        false
      );
    }

    renderSuggestions();
  }

  function renderSuggestions() {
    const show = state.settings.predictiveTextEnabled
      && !state.isSpellMode
      && !state.isEditMode
      && state.suggestions.length > 0;

    el.suggestionsBar.hidden = !show;
    el.suggestionsList.innerHTML = '';
    if (!show) return;

    state.suggestions.forEach((symbol) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.appendChild(symbolGlyph(symbol, isImageSource(symbol.image) ? 'chip-img' : 'chip-emoji'));
      const label = document.createElement('span');
      label.textContent = symbol.text;
      chip.appendChild(label);
      chip.addEventListener('click', () => addToPhrase(symbol));
      el.suggestionsList.appendChild(chip);
    });
  }

  let renderedById = new Map();

  function visibleSymbols() {
    if (state.isEditMode && state.settings.revealHiddenInEdit) return state.symbols;
    return state.symbols.filter((s) => !s.hidden);
  }

  function boardSymbols() {
    const visible = visibleSymbols();
    if (state.viewFilter === 'core') return visible.filter((s) => s.core);
    if (state.viewFilter === 'favorites') return visible.filter((s) => s.favorite);

    const cat = currentCategory();
    return visible.filter((s) => s.category === cat);
  }

  function favoriteCount() {
    return state.symbols.reduce((n, s) => n + (s.favorite ? 1 : 0), 0);
  }

  function updateToolbarToggles() {
    const set = (btn, on) => btn.setAttribute('aria-pressed', String(on));
    set(el.autoSpeakBtn, state.settings.autoSpeak);
    set(el.spellBtn, state.isSpellMode);
    set(el.favFilterBtn, state.viewFilter === 'favorites');
    set(el.coreFilterBtn, state.viewFilter === 'core');
    el.favCount.textContent = String(favoriteCount());
  }

  function updateCategoryIndicator() {
    let label = '';

    if (state.viewFilter === 'core') {
      label = '✦ Core words';
    } else if (state.viewFilter === 'favorites') {
      label = `★ Favourites (${favoriteCount()})`;
    } else {
      const cat = currentCategory();
      const prefix = cat && CategoryTree.isFolder(cat, state.categories) ? '📁 ' : '';
      label = prefix + (CategoryTree.displayPath(cat) || 'Category');
    }

    el.categoryIndicator.textContent = label;

    const stepping = state.viewFilter === 'none' && state.categories.length > 1;
    el.boardPrevBtn.disabled = !stepping;
    el.boardNextBtn.disabled = !stepping;
  }

  function setViewFilter(filter) {
    if (state.viewFilter === filter) return;
    state.viewFilter = filter;
    closeCategoryDropdown();
    renderBoard();
  }

  function toggleViewFilter(filter) {
    if (state.isSpellMode) setSpellMode(false);
    setViewFilter(state.viewFilter === filter ? 'none' : filter);
    if (state.viewFilter === 'favorites') showToast(favoriteCount() ? 'Showing favourites' : 'No favourites yet');
  }

  function renderFolderGrid(children, visible) {
    el.folderGrid.innerHTML = '';
    el.folderGrid.hidden = children.length === 0;

    children.forEach((sub) => {
      const count = visible.reduce((n, s) => n + (CategoryTree.inSubtree(s.category, sub) ? 1 : 0), 0);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'folder-card';
      card.dataset.category = sub;

      card.appendChild(icon('folder'));

      const name = document.createElement('span');
      name.className = 'folder-name';
      name.textContent = CategoryTree.leafName(sub);
      card.appendChild(name);

      const meta = document.createElement('span');
      meta.className = 'folder-count';
      meta.textContent = count === 1 ? '1 symbol' : `${count} symbols`;
      card.appendChild(meta);

      el.folderGrid.appendChild(card);
    });
  }

  function emptyBoardMessage() {
    if (state.viewFilter === 'core') return 'No core words yet.\nMark a symbol as Core in the editor.';
    if (state.viewFilter === 'favorites') return 'No favourites yet.\nTap the star on a card to add one.';
    if (state.isEditMode) return 'No symbols in this category.\nUse Add symbol to create one.';
    return 'No symbols in this category';
  }

  function buildSymbolNode(symbol, index, total) {
    const node = document.createElement('div');
    node.className = 'symbol'
      + (state.isEditMode ? ' editing' : '')
      + (symbol.hidden ? ' is-hidden' : '');
    node.dataset.id = String(symbol.id);
    node.setAttribute('role', 'listitem');
    node.setAttribute('tabindex', '0');

    const extras = [symbol.core ? 'core word' : '', symbol.favorite ? 'favourite' : '', symbol.hidden ? 'hidden' : '']
      .filter(Boolean).join(', ');
    node.setAttribute('aria-label', `${symbol.text}${extras ? ` (${extras})` : ''}. Symbol ${index + 1} of ${total}.`);

    if (symbol.color) {
      node.style.backgroundColor = symbol.color;
      const text = readableText(symbol.color);
      if (text) node.style.color = text;
    }

    const top = document.createElement('div');
    top.className = 'symbol-top';

    const left = document.createElement('span');
    left.className = 'symbol-top-left';

    const num = document.createElement('span');
    num.className = 'symbol-number';
    num.textContent = String(index + 1);
    left.appendChild(num);

    if (symbol.core) {
      const badge = document.createElement('span');
      badge.className = 'symbol-badge badge-core';
      badge.textContent = 'CORE';
      left.appendChild(badge);
    }

    if (state.isEditMode && symbol.hidden) {
      const badge = document.createElement('span');
      badge.className = 'symbol-badge badge-hidden';
      badge.textContent = 'HIDDEN';
      left.appendChild(badge);
    }

    const right = document.createElement('span');
    right.className = 'symbol-top-right';

    if (state.isEditMode) {
      const pencil = document.createElement('span');
      pencil.className = 'symbol-edit';
      pencil.appendChild(icon('edit'));
      right.appendChild(pencil);
    }

    const star = document.createElement('button');
    star.type = 'button';
    star.className = 'symbol-fav' + (symbol.favorite ? ' on' : '');
    star.tabIndex = -1;
    star.setAttribute('aria-pressed', String(symbol.favorite));
    star.setAttribute('aria-label', symbol.favorite ? `Remove ${symbol.text} from favourites` : `Add ${symbol.text} to favourites`);
    star.appendChild(icon('star'));
    right.appendChild(star);

    top.appendChild(left);
    top.appendChild(right);
    node.appendChild(top);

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

    return node;
  }

  function renderBoard() {
    const visible = visibleSymbols();
    const list = boardSymbols();
    const cat = currentCategory();
    const folders = state.viewFilter === 'none' ? CategoryTree.childrenOf(cat, state.categories) : [];

    renderFolderGrid(folders, visible);

    renderedById = new Map(list.map((s) => [String(s.id), s]));

    const frag = document.createDocumentFragment();
    list.forEach((symbol, i) => frag.appendChild(buildSymbolNode(symbol, i, list.length)));
    el.board.innerHTML = '';
    el.board.appendChild(frag);
    el.board.hidden = list.length === 0;

    const empty = list.length === 0 && folders.length === 0;
    el.boardEmpty.hidden = !empty;
    if (empty) el.boardEmptyText.textContent = emptyBoardMessage();

    applyGridSetting();
    updateCategoryIndicator();
    updateToolbarToggles();
    renderSuggestions();
  }

  function toggleFavorite(symbol, node) {
    symbol.favorite = !symbol.favorite;
    saveSymbols(true);
    haptic(8);

    if (state.viewFilter === 'favorites' && !symbol.favorite) {
      renderBoard();
    } else if (node) {
      const star = node.querySelector('.symbol-fav');
      if (star) {
        star.classList.toggle('on', symbol.favorite);
        star.setAttribute('aria-pressed', String(symbol.favorite));
        star.setAttribute('aria-label', symbol.favorite ? `Remove ${symbol.text} from favourites` : `Add ${symbol.text} to favourites`);
      }
      updateToolbarToggles();
      updateCategoryIndicator();
    }

    refreshSuggestions();
    showToast(symbol.favorite ? 'Added to favourites' : 'Removed from favourites');
  }

  const press = {
    pointerId: null,
    pointerType: '',
    node: null,
    symbol: null,
    startX: 0,
    startY: 0,
    timer: null,
    armed: false,
    dragging: false,
    ghost: null
  };

  let suppressClickUntil = 0;

  function resetPress() {
    if (press.timer) clearTimeout(press.timer);
    if (press.node) press.node.classList.remove('pressing', 'drag-source');
    if (press.ghost) press.ghost.remove();
    press.pointerId = null;
    press.node = null;
    press.symbol = null;
    press.timer = null;
    press.armed = false;
    press.dragging = false;
    press.ghost = null;
    el.phraseDisplay.classList.remove('drop-over');
    clearDropMarks();
    if (!state.currentPhrase.length && el.phraseDisplay.firstChild && el.phraseDisplay.firstChild.classList &&
      el.phraseDisplay.firstChild.classList.contains('empty-message')) {
      el.phraseDisplay.firstChild.textContent = 'Select symbols to build your phrase';
    }
  }

  function overPhraseBar(x, y) {
    const box = el.phraseDisplay.getBoundingClientRect();
    const pad = 12;
    return x >= box.left - pad && x <= box.right + pad && y >= box.top - pad && y <= box.bottom + pad;
  }

  function startBoardDrag(e) {
    if (press.dragging) return;
    if (press.timer) {
      clearTimeout(press.timer);
      press.timer = null;
    }

    press.dragging = true;
    press.armed = false;
    haptic(15);

    try { press.node.setPointerCapture(e.pointerId); } catch { }

    const symbol = press.symbol;
    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost';
    ghost.style.backgroundColor = symbol.color;
    ghost.style.color = readableText(symbol.color) || '#111827';
    ghost.appendChild(symbolGlyph(symbol, isImageSource(symbol.image) ? 'ghost-img' : 'ghost-emoji'));
    const label = document.createElement('span');
    label.textContent = symbol.text;
    ghost.appendChild(label);
    document.body.appendChild(ghost);
    press.ghost = ghost;

    press.node.classList.remove('pressing');
    press.node.classList.add('drag-source');

    if (!state.currentPhrase.length && el.phraseDisplay.firstChild && el.phraseDisplay.firstChild.classList &&
      el.phraseDisplay.firstChild.classList.contains('empty-message')) {
      el.phraseDisplay.firstChild.textContent = 'Drop symbol here…';
    }

    updateBoardDrag(e);
  }

  function updateBoardDrag(e) {
    if (!press.ghost) return;
    press.ghost.style.transform = `translate(${e.clientX - 36}px, ${e.clientY - 36}px)`;

    const over = overPhraseBar(e.clientX, e.clientY);
    el.phraseDisplay.classList.toggle('drop-over', over);
    if (over && state.currentPhrase.length) markDropPosition(insertIndexAt(e.clientX, e.clientY));
    else clearDropMarks();
  }

  function onBoardPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (state.isEditMode || press.pointerId !== null) return;
    if (e.target.closest('.symbol-fav')) return;

    const node = e.target.closest('.symbol');
    if (!node) return;
    const symbol = renderedById.get(node.dataset.id);
    if (!symbol) return;

    press.pointerId = e.pointerId;
    press.pointerType = e.pointerType;
    press.node = node;
    press.symbol = symbol;
    press.startX = e.clientX;
    press.startY = e.clientY;
    press.armed = false;
    press.dragging = false;

    press.timer = setTimeout(() => {
      press.timer = null;
      press.armed = true;
      haptic(20);
      node.classList.add('pressing');
    }, LONG_PRESS_MS);
  }

  function onBoardPointerMove(e) {
    if (e.pointerId !== press.pointerId) return;

    if (press.dragging) {
      e.preventDefault();
      updateBoardDrag(e);
      return;
    }

    const dist = Math.hypot(e.clientX - press.startX, e.clientY - press.startY);

    if (press.armed) {
      if (dist > DRAG_SLOP_PX) startBoardDrag(e);
    } else if (press.timer && dist > 12) {
      if (press.pointerType === 'mouse') startBoardDrag(e);
      else resetPress();
    }
  }

  function onBoardPointerUp(e) {
    if (e.pointerId !== press.pointerId) return;

    const symbol = press.symbol;
    const wasDragging = press.dragging;
    const wasArmed = press.armed;
    const over = wasDragging && overPhraseBar(e.clientX, e.clientY);
    const index = over ? insertIndexAt(e.clientX, e.clientY) : null;

    try { press.node.releasePointerCapture(e.pointerId); } catch { }
    resetPress();

    if (wasDragging) {
      suppressClickUntil = Date.now() + 500;
      if (over) addToPhrase(symbol, { fromDrop: true, index });
    } else if (wasArmed) {
      suppressClickUntil = Date.now() + 500;
      previewSpeak(symbol);
    }
  }

  function onBoardPointerCancel(e) {
    if (e.pointerId !== press.pointerId) return;
    if (press.dragging) suppressClickUntil = Date.now() + 500;
    resetPress();
  }

  function onBoardClick(e) {
    const node = e.target.closest('.symbol');
    if (!node) return;

    if (Date.now() < suppressClickUntil) return;

    const symbol = renderedById.get(node.dataset.id);
    if (!symbol) return;

    if (e.target.closest('.symbol-fav')) {
      e.stopPropagation();
      toggleFavorite(symbol, node);
      return;
    }

    if (state.isEditMode) openEditModal(symbol);
    else addToPhrase(symbol);
  }

  function onBoardKeyDown(e) {
    const node = e.target.closest('.symbol');
    if (!node || e.target !== node) return;

    const symbol = renderedById.get(node.dataset.id);
    if (!symbol) return;

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      if (state.isEditMode) openEditModal(symbol);
      else addToPhrase(symbol);
    } else if ((e.key === 's' || e.key === 'S') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      e.stopPropagation();
      toggleFavorite(symbol, node);
    }
  }

  function setupBoardInteractions() {
    el.board.addEventListener('pointerdown', onBoardPointerDown);
    el.board.addEventListener('pointermove', onBoardPointerMove);
    el.board.addEventListener('pointerup', onBoardPointerUp);
    el.board.addEventListener('pointercancel', onBoardPointerCancel);
    el.board.addEventListener('click', onBoardClick);
    el.board.addEventListener('keydown', onBoardKeyDown);

    el.folderGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.folder-card');
      if (card) goToCategoryByName(card.dataset.category);
    });

    document.addEventListener('touchmove', (e) => {
      if ((press.armed || press.dragging || (state.phraseDrag && state.phraseDrag.moved)) && e.cancelable) {
        e.preventDefault();
      }
    }, { passive: false });
  }

  function buildSpellKeyboard() {
    el.spellKeyboard.innerHTML = '';
    const rows = KEY_ROWS[state.settings.keyboardLayout] || KEY_ROWS.qwerty;

    const keyButton = (className, label, onClick, aria) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'spell-key ' + className;
      if (aria) b.setAttribute('aria-label', aria);
      if (typeof label === 'string') b.textContent = label;
      else b.appendChild(label);
      b.addEventListener('click', (e) => {
        onClick();
        if (e.detail > 0) b.blur();
      });
      return b;
    };

    rows.forEach((keys) => {
      const row = document.createElement('div');
      row.className = 'spell-row';
      keys.forEach((k) => row.appendChild(keyButton('', k, () => onSpellKey(k))));
      el.spellKeyboard.appendChild(row);
    });

    const bottom = document.createElement('div');
    bottom.className = 'spell-row spell-row-actions';

    const spaceLabel = document.createElement('span');
    spaceLabel.className = 'key-inner';
    spaceLabel.appendChild(icon('space'));
    spaceLabel.appendChild(document.createTextNode('Space'));
    bottom.appendChild(keyButton('key-space', spaceLabel, onSpellSpace));

    bottom.appendChild(keyButton('key-backspace', icon('backspace'), onSpellBackspace, 'Backspace'));

    const speakLabel = document.createElement('span');
    speakLabel.className = 'key-inner';
    speakLabel.appendChild(icon('volume'));
    speakLabel.appendChild(document.createTextNode('Speak'));
    bottom.appendChild(keyButton('key-speak', speakLabel, onSpellSpeak));

    el.spellKeyboard.appendChild(bottom);
  }

  function setSpellMode(on) {
    if (state.isSpellMode === on) return;
    state.isSpellMode = on;

    if (!on) {
      state.spellTyped = '';
      state.spellMatches = [];
    } else {
      closeCategoryDropdown();
      buildSpellKeyboard();
    }

    el.spellScreen.hidden = !on;
    el.boardWrap.hidden = on;
    renderSpell();
    renderSuggestions();
    updateToolbarToggles();
  }

  function refreshSpellMatches() {
    const q = state.spellTyped.trim().toLowerCase();
    if (!q) {
      state.spellMatches = [];
      return;
    }

    const rankOf = (s) => {
      const t = s.text.toLowerCase();
      if (t === q) return 0;
      return t.startsWith(q) ? 1 : 2;
    };

    state.spellMatches = state.symbols
      .filter((s) => !s.hidden && s.text.toLowerCase().includes(q))
      .sort((a, b) => rankOf(a) - rankOf(b))
      .slice(0, MAX_SPELL_MATCHES);
  }

  function renderSpell() {
    el.spellTyped.innerHTML = '';

    if (!state.spellTyped.trim()) {
      const hint = document.createElement('span');
      hint.className = 'empty-message';
      hint.textContent = 'Tap keys below to spell a word...';
      el.spellTyped.appendChild(hint);
    } else {
      el.spellTyped.textContent = state.spellTyped;
    }
    el.spellClearBtn.hidden = !state.spellTyped.trim();

    el.spellMatches.innerHTML = '';
    state.spellMatches.forEach((symbol) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.appendChild(symbolGlyph(symbol, isImageSource(symbol.image) ? 'chip-img' : 'chip-emoji'));
      const label = document.createElement('span');
      label.textContent = symbol.text;
      chip.appendChild(label);
      chip.addEventListener('click', () => {
        addToPhrase(symbol);
        clearSpellTyped();
      });
      el.spellMatches.appendChild(chip);
    });
  }

  function setSpellTyped(text) {
    state.spellTyped = text.slice(0, MAX_SPELL_LENGTH);
    refreshSpellMatches();
    renderSpell();
  }

  function onSpellKey(char) {
    setSpellTyped(state.spellTyped + char);
    if (state.settings.speakOnKeyPress) speak(char);
  }

  function onSpellBackspace() {
    if (state.spellTyped) setSpellTyped(state.spellTyped.slice(0, -1));
  }

  function onSpellSpace() {
    setSpellTyped(state.spellTyped + ' ');
  }

  function onSpellSpeak() {
    const text = state.spellTyped.trim();
    if (text) speak(text);
  }

  function clearSpellTyped() {
    setSpellTyped('');
  }

  function goToCategoryByName(name) {
    const idx = state.categories.indexOf(name);
    if (idx === -1) return;
    animateCategoryChange(idx, true);
  }

  function animateCategoryChange(newIndex, force = false) {
    if (state.isAnimating || !state.categories.length) return;
    if (!force && state.viewFilter === 'none' && newIndex === state.currentCategoryIndex) return;

    const apply = () => {
      state.currentCategoryIndex = newIndex;
      state.viewFilter = 'none';
      persistCategoryIndex();
      renderBoard();
    };

    if (reducedMotion && reducedMotion.matches) {
      apply();
      el.boardScroll.scrollTop = 0;
      return;
    }

    state.isAnimating = true;
    el.board.style.transition = 'opacity 0.15s ease';
    el.board.style.opacity = '0';

    setTimeout(() => {
      apply();
      el.boardScroll.scrollTop = 0;
      el.board.style.opacity = '1';

      setTimeout(() => {
        state.isAnimating = false;
      }, 150);
    }, 150);
  }

  function stepCategory(delta) {
    const count = state.categories.length;
    if (!count || state.viewFilter !== 'none') return;
    closeCategoryDropdown();
    animateCategoryChange((state.currentCategoryIndex + delta + count) % count);
  }

  function toggleCategoryDropdown() {
    if (el.categoryDropdown.hidden) openCategoryDropdown();
    else closeCategoryDropdown();
  }

  function openCategoryDropdown() {
    populateCategoryDropdown();
    el.categoryDropdown.hidden = false;
    const active = el.categoryList.querySelector('.active');
    if (active) active.scrollIntoView({ block: 'nearest' });
  }

  function closeCategoryDropdown() {
    el.categoryDropdown.hidden = true;
  }

  function populateCategoryDropdown() {
    el.categoryList.innerHTML = '';

    const quick = (label, filter) => {
      const li = document.createElement('li');
      li.className = 'quick-filter' + (state.viewFilter === filter ? ' active' : '');
      li.textContent = label;
      li.tabIndex = 0;
      const go = (e) => {
        e.stopPropagation();
        closeCategoryDropdown();
        if (state.isSpellMode) setSpellMode(false);
        setViewFilter(state.viewFilter === filter ? 'none' : filter);
      };
      li.addEventListener('click', go);
      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(e); }
      });
      el.categoryList.appendChild(li);
    };

    quick(`★ Favourites (${favoriteCount()})`, 'favorites');
    quick('✦ Core words', 'core');

    state.categories.forEach((cat, idx) => {
      const li = document.createElement('li');
      const folder = CategoryTree.isFolder(cat, state.categories);
      li.className = (folder ? 'cat-folder' : 'cat-leaf')
        + (state.viewFilter === 'none' && idx === state.currentCategoryIndex ? ' active' : '');
      li.style.paddingLeft = `${1 + CategoryTree.depth(cat) * 1.1}rem`;
      li.textContent = (folder ? '📁 ' : '') + CategoryTree.leafName(cat);
      li.title = CategoryTree.displayPath(cat);
      li.tabIndex = 0;

      li.addEventListener('click', (e) => {
        e.stopPropagation();
        closeCategoryDropdown();
        animateCategoryChange(idx, true);
      });

      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          li.click();
        }
      });

      el.categoryList.appendChild(li);
    });
  }

  function refreshCategories() {
    if (state.categories.length && state.currentCategoryIndex >= state.categories.length) {
      state.currentCategoryIndex = 0;
    }
    updateCategoryOptions();
    updateCategoryIndicator();
    if (!el.categoryDropdown.hidden) populateCategoryDropdown();
  }

  function updateCategoryOptions() {
    el.categoryOptions.innerHTML = '';
    state.categories.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat;
      el.categoryOptions.appendChild(opt);
    });
  }

  const colorState = { hex: '#4a86e8', h: 215, s: 0.7, v: 0.91 };
  let wheelCache = null;
  let wheelPointerId = null;

  function setColor(input, source) {
    const hex = normaliseHex(input);
    if (!hex) return;

    const { r, g, b } = hexToRgb(hex);
    const hsv = rgbToHsv(r, g, b);

    colorState.hex = hex;
    if (hsv.s > 0.01 && hsv.v > 0.01) colorState.h = hsv.h;
    colorState.s = hsv.s;
    colorState.v = hsv.v;

    el.symbolColor.value = hex;
    if (source !== 'hex') el.symbolColorHex.value = hex;
    el.symbolColorHex.classList.remove('invalid');

    el.colorBrightness.value = String(Math.round(hsv.v * 100));
    el.colorBrightnessOut.textContent = `${Math.round(hsv.v * 100)}%`;

    el.colorR.value = String(r);
    el.colorG.value = String(g);
    el.colorB.value = String(b);
    el.colorROut.textContent = String(r);
    el.colorGOut.textContent = String(g);
    el.colorBOut.textContent = String(b);

    el.colorPresets.querySelectorAll('.swatch').forEach((sw) => {
      sw.setAttribute('aria-pressed', String(sw.dataset.hex === hex));
    });

    if (el.colorDetails.open) drawWheel();
    updateSymbolPreview();
  }

  function buildColorPresets() {
    el.colorPresets.innerHTML = '';
    COLOR_PRESETS.forEach((hex) => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'swatch';
      sw.dataset.hex = hex.toLowerCase();
      sw.style.backgroundColor = hex;
      sw.setAttribute('aria-label', `Use ${hex}`);
      sw.setAttribute('aria-pressed', 'false');
      sw.addEventListener('click', () => setColor(hex));
      el.colorPresets.appendChild(sw);
    });
  }

  function buildWheelCache(size) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(size, size);
    const radius = size / 2;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x + 0.5 - radius;
        const dy = y + 0.5 - radius;
        const dist = Math.hypot(dx, dy);
        if (dist > radius + 0.5) continue;

        const hue = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
        const { r, g, b } = hsvToRgb(hue, Math.min(1, dist / radius), 1);
        const i = (y * size + x) * 4;
        img.data[i] = r;
        img.data[i + 1] = g;
        img.data[i + 2] = b;
        img.data[i + 3] = Math.round(Math.min(1, Math.max(0, radius - dist + 0.5)) * 255);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function sizeWheel() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const css = 200;
    const px = Math.round(css * dpr);
    if (el.colorWheel.width !== px) {
      el.colorWheel.width = px;
      el.colorWheel.height = px;
      wheelCache = null;
    }
    el.colorWheel.style.width = `${css}px`;
    el.colorWheel.style.height = `${css}px`;
  }

  function drawWheel() {
    sizeWheel();
    const size = el.colorWheel.width;
    if (!wheelCache) wheelCache = buildWheelCache(size);

    const ctx = el.colorWheel.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(wheelCache, 0, 0);

    if (colorState.v < 1) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = `rgba(0, 0, 0, ${1 - colorState.v})`;
      ctx.fillRect(0, 0, size, size);
      ctx.globalCompositeOperation = 'source-over';
    }

    const radius = size / 2;
    const angle = colorState.h * Math.PI / 180;
    const sx = radius + Math.cos(angle) * colorState.s * radius;
    const sy = radius + Math.sin(angle) * colorState.s * radius;
    const unit = size / 200;

    ctx.lineWidth = 3 * unit;
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx, sy, 8 * unit, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.5 * unit;
    ctx.strokeStyle = '#000000';
    ctx.beginPath();
    ctx.arc(sx, sy, 10 * unit, 0, Math.PI * 2);
    ctx.stroke();
  }

  function pickFromWheel(e) {
    const box = el.colorWheel.getBoundingClientRect();
    const radius = box.width / 2;
    const dx = e.clientX - (box.left + radius);
    const dy = e.clientY - (box.top + radius);
    const dist = Math.min(Math.hypot(dx, dy), radius);

    const s = Math.min(1, dist / radius);
    const h = dist < 1 ? colorState.h : (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
    const { r, g, b } = hsvToRgb(h, s, colorState.v || 1);

    setColor(rgbToHex(r, g, b));
    colorState.h = h;
    colorState.s = s;
    drawWheel();
  }

  function setupColorTools() {
    buildColorPresets();

    el.symbolColor.addEventListener('input', () => setColor(el.symbolColor.value));

    el.symbolColorHex.addEventListener('input', () => {
      const hex = normaliseHex(el.symbolColorHex.value);
      if (hex) setColor(hex, 'hex');
      else el.symbolColorHex.classList.add('invalid');
    });

    el.symbolColorHex.addEventListener('blur', () => {
      el.symbolColorHex.value = colorState.hex;
      el.symbolColorHex.classList.remove('invalid');
    });

    el.colorDetails.addEventListener('toggle', () => {
      if (el.colorDetails.open) drawWheel();
    });

    el.colorBrightness.addEventListener('input', () => {
      const v = parseInt(el.colorBrightness.value, 10) / 100;
      const { r, g, b } = hsvToRgb(colorState.h, colorState.s, v);
      const hue = colorState.h;
      const sat = colorState.s;
      setColor(rgbToHex(r, g, b));
      colorState.h = hue;
      colorState.s = sat;
      colorState.v = v;
      drawWheel();
    });

    const rgbInput = () => {
      setColor(rgbToHex(
        parseInt(el.colorR.value, 10),
        parseInt(el.colorG.value, 10),
        parseInt(el.colorB.value, 10)
      ));
    };
    [el.colorR, el.colorG, el.colorB].forEach((input) => input.addEventListener('input', rgbInput));

    el.colorWheel.addEventListener('pointerdown', (e) => {
      wheelPointerId = e.pointerId;
      try { el.colorWheel.setPointerCapture(e.pointerId); } catch { }
      pickFromWheel(e);
    });
    el.colorWheel.addEventListener('pointermove', (e) => {
      if (e.pointerId === wheelPointerId) pickFromWheel(e);
    });
    const endWheel = (e) => {
      if (e.pointerId === wheelPointerId) wheelPointerId = null;
    };
    el.colorWheel.addEventListener('pointerup', endWheel);
    el.colorWheel.addEventListener('pointercancel', endWheel);

    ['symbolText', 'symbolImage'].forEach((id) => el[id].addEventListener('input', updateSymbolPreview));
    el.symbolImageFile.addEventListener('change', updateSymbolPreview);
  }

  function updateSymbolPreview() {
    const box = el.symbolPreview;
    const text = el.symbolText.value.trim() || 'Preview';
    const file = el.symbolImageFile.files && el.symbolImageFile.files[0];
    const image = el.symbolImage.value.trim();

    box.innerHTML = '';
    box.style.backgroundColor = colorState.hex;
    box.style.color = readableText(colorState.hex) || '#111827';

    if (file) {
      const img = document.createElement('img');
      img.alt = '';
      img.src = URL.createObjectURL(file);
      img.onload = () => URL.revokeObjectURL(img.src);
      box.appendChild(img);
    } else if (isImageSource(image)) {
      const img = document.createElement('img');
      img.alt = '';
      img.src = image;
      box.appendChild(img);
    } else {
      const emoji = document.createElement('span');
      emoji.className = 'symbol-emoji';
      emoji.textContent = image && !image.startsWith('file:') ? image : (el.symbolText.value.trim().charAt(0).toUpperCase() || '?');
      box.appendChild(emoji);
    }

    const label = document.createElement('span');
    label.className = 'symbol-label';
    label.textContent = text;
    box.appendChild(label);
  }

  function openEditModal(symbol = null) {
    updateCategoryOptions();

    if (symbol && symbol.id) {
      state.currentEditingSymbol = symbol;
      el.symbolText.value = symbol.text || '';
      el.symbolImage.value = symbol.image || '';
      el.symbolCategory.value = symbol.category || DEFAULT_FALLBACK_CATEGORY;
      el.symbolCore.checked = !!symbol.core;
      el.symbolHidden.checked = !!symbol.hidden;
      el.deleteBtn.style.display = 'inline-flex';
      setColor(symbol.color || '#4a86e8');
    } else {
      state.currentEditingSymbol = null;
      el.symbolForm.reset();
      const current = currentCategory();
      el.symbolCategory.value = current || DEFAULT_FALLBACK_CATEGORY;
      el.symbolCore.checked = false;
      el.symbolHidden.checked = false;
      el.deleteBtn.style.display = 'none';
      setColor('#4a86e8');
    }

    el.colorDetails.open = false;
    el.modalTitle.textContent = state.currentEditingSymbol ? 'Edit symbol' : 'Add symbol';
    updateSymbolPreview();
    openModal(el.editModal, '#symbolText');
  }

  function closeEditModal() {
    closeModal(el.editModal);
    state.currentEditingSymbol = null;
    el.symbolForm.reset();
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

  async function saveSymbolChanges(e) {
    e.preventDefault();

    const text = el.symbolText.value.trim();
    let image = el.symbolImage.value.trim();
    const color = colorState.hex;
    const core = el.symbolCore.checked;
    const hidden = el.symbolHidden.checked;

    if (!text) {
      showToast('Please enter some text for the symbol');
      el.symbolText.focus();
      return;
    }

    const file = el.symbolImageFile.files && el.symbolImageFile.files[0];
    if (file) {
      if (file.size > MAX_IMAGE_BYTES) {
        showToast(`Image too large (${(file.size / 1024 / 1024).toFixed(1)} MB). The limit is ${MAX_IMAGE_BYTES / 1024 / 1024} MB.`, 3500);
        return;
      }

      try {
        image = await compressImage(file);
      } catch {
        showToast('Could not read the image file');
        return;
      }
    }

    if (image.startsWith('file:')) {
      showToast('file: images only work in the Android app. Used a letter instead.', 3500);
      image = '';
    }
    if (!image) image = text.charAt(0).toUpperCase() || '?';

    const category = ensureCategory(el.symbolCategory.value) || currentCategory() || DEFAULT_FALLBACK_CATEGORY;
    if (!state.categories.includes(category)) ensureCategory(category);

    const editing = state.currentEditingSymbol;
    if (editing && editing.id) {
      const target = symbolById(editing.id);
      if (target) {
        Object.assign(target, { text, image, color, category, core, hidden });
      }
    } else {
      state.symbols.push({
        id: nextSymbolId(), text, image, color, category, favorite: false, core, hidden
      });
    }

    saveSymbols(true);
    refreshCategories();
    renderBoard();
    updatePhraseDisplay();
    closeEditModal();
    showToast(hidden && !(state.isEditMode && state.settings.revealHiddenInEdit) ? 'Symbol saved (hidden)' : 'Symbol saved');
  }

  async function deleteSymbol() {
    const editing = state.currentEditingSymbol;
    if (!editing || !editing.id) return;

    const ok = await confirmDialog({
      title: 'Delete symbol?',
      message: `This will permanently remove "${editing.text}" from the board. This cannot be undone.`,
      okLabel: 'Delete'
    });
    if (!ok) return;

    state.symbols = state.symbols.filter((s) => s.id !== editing.id);
    state.currentPhrase = state.currentPhrase.filter((p) => p.id !== editing.id);

    saveSymbols(true);
    refreshCategories();
    renderBoard();
    updatePhraseDisplay();
    closeEditModal();
    showToast('Symbol deleted');
  }

  function addCategory(name) {
    const cat = normaliseCategoryName(name);
    if (!cat) {
      showToast('Please enter a category name');
      return false;
    }

    if (state.categories.includes(cat)) {
      showToast('Category already exists');
      return false;
    }

    ensureCategory(cat);
    refreshCategories();
    showToast(`Category "${cat}" added`);
    return true;
  }

  function renameCategory(oldName, rawNewName) {
    const newName = normaliseCategoryName(rawNewName);
    if (!newName) {
      showToast('Please enter a category name');
      return false;
    }
    if (newName === oldName) return false;

    if (state.categories.includes(newName)) {
      showToast('Category already exists');
      return false;
    }

    const rewrite = (cat) => (CategoryTree.inSubtree(cat, oldName) ? newName + cat.slice(oldName.length) : cat);

    const currentName = rewrite(currentCategory());
    state.categories = CategoryTree.withAncestors(state.categories.map(rewrite));
    const idx = state.categories.indexOf(currentName);
    state.currentCategoryIndex = idx === -1 ? 0 : idx;

    let changed = 0;
    state.symbols.forEach((s) => {
      const next = rewrite(s.category);
      if (next !== s.category) {
        s.category = next;
        changed++;
      }
    });

    saveCategories();
    if (changed) saveSymbols(true);
    persistCategoryIndex();

    refreshCategories();
    renderBoard();
    showToast(`Renamed to "${newName}"`);
    return true;
  }

  function pickFallback(deleted) {
    const remaining = state.categories.filter((c) => !CategoryTree.inSubtree(c, deleted));
    const leaves = remaining.filter((c) => !CategoryTree.isFolder(c, remaining));
    if (leaves.includes(DEFAULT_FALLBACK_CATEGORY)) return DEFAULT_FALLBACK_CATEGORY;
    return leaves[0] || DEFAULT_FALLBACK_CATEGORY;
  }

  async function deleteCategory(name) {
    if (!name || !state.categories.includes(name)) return false;

    const subtree = state.categories.filter((c) => CategoryTree.inSubtree(c, name));
    const moving = state.symbols.filter((s) => CategoryTree.inSubtree(s.category, name));
    const fallback = pickFallback(name);
    const isFolder = subtree.length > 1;

    const lead = isFolder
      ? `"${name}" is a folder with ${subtree.length - 1} categor${subtree.length === 2 ? 'y' : 'ies'} inside it.`
      : `Delete "${name}"?`;
    const tail = moving.length
      ? ` ${moving.length} symbol${moving.length === 1 ? '' : 's'} will move to "${fallback}".`
      : ' It has no symbols.';

    const ok = await confirmDialog({
      title: isFolder ? 'Delete folder?' : 'Delete category?',
      message: lead + tail,
      okLabel: 'Delete'
    });
    if (!ok) return false;

    const currentName = currentCategory();

    moving.forEach((s) => { s.category = fallback; });
    state.categories = CategoryTree.withAncestors([
      ...state.categories.filter((c) => !CategoryTree.inSubtree(c, name)),
      fallback
    ]);

    const idx = state.categories.indexOf(currentName);
    state.currentCategoryIndex = idx === -1 ? 0 : idx;

    saveCategories();
    if (moving.length) saveSymbols(true);
    persistCategoryIndex();

    refreshCategories();
    renderBoard();
    showToast(`Deleted "${name}"`);
    return true;
  }

  function openCategoriesModal() {
    renderCategoriesList();
    openModal(el.categoriesModal, '#newCategoryName');
    closeSettingsMenu();
  }

  function closeCategoriesModalHandler() {
    closeModal(el.categoriesModal);
    el.newCategoryName.value = '';
  }

  function renderCategoriesList() {
    el.categoriesList.innerHTML = '';
    el.categoriesCount.textContent = `${state.categories.length} categories`;

    const counts = new Map();
    state.symbols.forEach((s) => counts.set(s.category, (counts.get(s.category) || 0) + 1));

    state.categories.forEach((cat) => {
      const folder = CategoryTree.isFolder(cat, state.categories);

      const div = document.createElement('div');
      div.className = 'category-item' + (folder ? ' is-folder' : '');
      div.style.marginLeft = `${CategoryTree.depth(cat) * 1.25}rem`;

      const label = document.createElement('div');
      label.className = 'category-label';
      if (folder) label.appendChild(icon('folder'));
      const meta = document.createElement('span');
      meta.className = 'category-meta';
      const n = counts.get(cat) || 0;
      meta.textContent = folder ? 'Folder' : `${n} symbol${n === 1 ? '' : 's'}`;
      label.appendChild(meta);

      const input = document.createElement('input');
      input.type = 'text';
      input.value = cat;
      input.className = 'category-name-input';
      input.setAttribute('aria-label', `Category path: ${cat}`);
      input.autocomplete = 'off';

      const actions = document.createElement('div');
      actions.className = 'category-actions';

      const renameBtn = document.createElement('button');
      renameBtn.type = 'button';
      renameBtn.className = 'btn btn-secondary';
      renameBtn.textContent = 'Rename';
      renameBtn.addEventListener('click', () => {
        if (renameCategory(cat, input.value)) renderCategoriesList();
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          renameBtn.click();
        }
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-danger';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', async () => {
        if (await deleteCategory(cat)) renderCategoriesList();
      });

      actions.appendChild(renameBtn);
      actions.appendChild(delBtn);
      div.appendChild(label);
      div.appendChild(input);
      div.appendChild(actions);
      el.categoriesList.appendChild(div);
    });
  }

  function populateSettingsVoices(showAvailabilityToast = false) {
    if (!hasSpeech) {
      el.settingsVoiceSelect.innerHTML = '';
      const opt = document.createElement('option');
      opt.textContent = 'Speech is not supported in this browser';
      el.settingsVoiceSelect.appendChild(opt);
      el.settingsVoiceSelect.disabled = true;
      el.testVoiceBtn.disabled = true;
      return;
    }

    const voices = speechSynthesis.getVoices();
    el.settingsVoiceSelect.innerHTML = '';

    const stored = state.settings.voiceName;

    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Default voice';
    el.settingsVoiceSelect.appendChild(defaultOption);

    let found = false;
    voices.forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v.name;
      opt.textContent = `${v.name}${v.lang ? ` (${v.lang})` : ''}`;
      if (stored && stored === v.name) found = true;
      el.settingsVoiceSelect.appendChild(opt);
    });

    el.settingsVoiceSelect.value = found ? stored : '';

    if (!found && voices.length && stored) {
      state.settings.voiceName = null;
      saveSettings();
      if (showAvailabilityToast) showToast('Previous voice not available. Using the default.');
    }
  }

  function updateSliderLabels() {
    el.settingsVolumeOut.textContent = `${Math.round(state.settings.volume * 100)}%`;
    el.settingsRateOut.textContent = `${state.settings.speechRate.toFixed(2)}×`;
    el.settingsPitchOut.textContent = state.settings.pitch.toFixed(2);
  }

  function openSettingsModal() {
    const s = state.settings;
    el.settingsThemeSelect.value = THEMES[s.theme] ? s.theme : 'auto';
    el.settingsVolume.value = String(s.volume);
    el.settingsRate.value = String(s.speechRate);
    el.settingsPitch.value = String(s.pitch);
    el.settingsAutoSpeak.checked = s.autoSpeak;
    el.settingsKeyboardLayout.value = s.keyboardLayout;
    el.settingsSpeakOnKeyPress.checked = s.speakOnKeyPress;
    el.settingsPredictive.checked = s.predictiveTextEnabled;
    el.settingsSpeakOnDrop.checked = s.speakOnDrop;
    el.settingsRevealHidden.checked = s.revealHiddenInEdit;
    el.settingsGridSizeSelect.value = s.gridSize;
    updateSliderLabels();

    populateSettingsVoices();
    openModal(el.settingsModal, '#settingsThemeSelect');
    closeSettingsMenu();
  }

  function closeSettingsModalHandler() {
    closeModal(el.settingsModal);
  }

  function applyAllSettings() {
    applyTheme(state.settings.theme);
    applyGridSetting();
    updateToolbarToggles();
    refreshSuggestions();
    renderBoard();
  }

  function setupSettingsControls() {
    el.settingsThemeSelect.addEventListener('change', () => {
      state.settings.theme = el.settingsThemeSelect.value;
      saveSettings();
      applyTheme(state.settings.theme);
      showToast(`Theme set to ${THEMES[state.settings.theme] || state.settings.theme}`);
    });

    const slider = (input, key, min, max) => {
      input.addEventListener('input', () => {
        state.settings[key] = clampNum(input.value, min, max, DEFAULT_SETTINGS[key]);
        saveSettings();
        updateSliderLabels();
      });
    };
    slider(el.settingsVolume, 'volume', 0, 1);
    slider(el.settingsRate, 'speechRate', 0.5, 2);
    slider(el.settingsPitch, 'pitch', 0.5, 2);

    el.settingsVoiceSelect.addEventListener('change', () => {
      const selected = el.settingsVoiceSelect.value;
      state.settings.voiceName = selected || null;
      saveSettings();
      speak('Hello, this is my voice.');
      showToast(selected ? `Voice set to ${selected}` : 'Using the default voice');
    });

    el.testVoiceBtn.addEventListener('click', () => speak('Hello, this is my voice.'));

    const toggle = (input, key, message) => {
      input.addEventListener('change', () => {
        state.settings[key] = input.checked;
        saveSettings();
        if (message) showToast(`${message} ${input.checked ? 'on' : 'off'}`);
        updateToolbarToggles();
        if (key === 'predictiveTextEnabled') refreshSuggestions();
        if (key === 'revealHiddenInEdit') renderBoard();
      });
    };
    toggle(el.settingsAutoSpeak, 'autoSpeak', 'Speak as I build');
    toggle(el.settingsSpeakOnKeyPress, 'speakOnKeyPress', 'Speak each key');
    toggle(el.settingsPredictive, 'predictiveTextEnabled', 'Predictive text');
    toggle(el.settingsSpeakOnDrop, 'speakOnDrop', 'Speak when dropped');
    toggle(el.settingsRevealHidden, 'revealHiddenInEdit', '');

    el.settingsKeyboardLayout.addEventListener('change', () => {
      state.settings.keyboardLayout = el.settingsKeyboardLayout.value;
      saveSettings();
      if (state.isSpellMode) buildSpellKeyboard();
    });

    el.settingsGridSizeSelect.addEventListener('change', () => {
      state.settings.gridSize = el.settingsGridSizeSelect.value;
      saveSettings();
      applyGridSetting();
    });

    el.clearPredictionsBtn.addEventListener('click', async () => {
      const ok = await confirmDialog({
        title: 'Clear learned predictions?',
        message: 'The app forgets which words you usually use together. Suggestions start from scratch. Your symbols are not affected.',
        okLabel: 'Clear'
      });
      if (!ok) return;
      Predict.clear();
      refreshSuggestions();
      showToast('Learned predictions cleared');
    });

    el.restoreDefaultsBtn.addEventListener('click', openRestoreModal);
  }

  function setSettingsMenuOpen(open) {
    el.settingsMenu.parentElement.classList.toggle('active', open);
    el.settingsToggle.setAttribute('aria-expanded', String(open));
  }

  function closeSettingsMenu() {
    setSettingsMenuOpen(false);
  }

  function toggleSettingsMenu() {
    setSettingsMenuOpen(!el.settingsMenu.parentElement.classList.contains('active'));
  }

  function openInfoModal() {
    openModal(el.infoModal, '#closeInfoBtn');
    closeSettingsMenu();
  }

  function closeInfoModalHandler() {
    closeModal(el.infoModal);
  }

  function openAboutModal() {
    el.aboutVersion.textContent = `Web version ${APP_VERSION}`;

    el.aboutLinks.innerHTML = '';
    LEGAL_LINKS.forEach((doc) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = doc.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';

      const title = document.createElement('strong');
      title.textContent = doc.title;
      a.appendChild(title);
      a.appendChild(icon('external'));

      const sub = document.createElement('small');
      sub.textContent = doc.subtitle;

      li.appendChild(a);
      li.appendChild(sub);
      el.aboutLinks.appendChild(li);
    });

    openModal(el.aboutModal, '#closeAboutBtn');
    closeSettingsMenu();
  }

  function closeAboutModalHandler() {
    closeModal(el.aboutModal);
  }

  function selectedRestoreSymbolMode() {
    if (el.restoreSymAdd.checked) return 'add';
    if (el.restoreSymKeep.checked) return 'keep';
    return 'replace';
  }

  function updateRestoreButton() {
    const nothing = selectedRestoreSymbolMode() === 'keep'
      && !el.restoreCategories.checked
      && !el.restoreSettings.checked;
    el.confirmRestoreBtn.disabled = nothing;
  }

  function openRestoreModal() {
    closeModal(el.settingsModal);
    el.restoreSymReplace.checked = true;
    el.restoreCategories.checked = true;
    el.restoreSettings.checked = false;
    updateRestoreButton();
    openModal(el.restoreModal, '#cancelRestoreBtn');
  }

  function closeRestoreModalHandler() {
    closeModal(el.restoreModal);
  }

  async function performRestore() {
    const symbolMode = selectedRestoreSymbolMode();
    const doCategories = el.restoreCategories.checked;
    const doSettings = el.restoreSettings.checked;

    if (symbolMode === 'keep' && !doCategories && !doSettings) return;

    let seed = null;
    if (symbolMode !== 'keep' || doCategories) {
      el.confirmRestoreBtn.disabled = true;
      seed = await loadSeed();
      el.confirmRestoreBtn.disabled = false;

      if (!seed || !seed.length) {
        showToast('Could not load the built-in symbols. Check your connection and try again.', 3500);
        return;
      }
    }

    let added = 0;

    if (symbolMode === 'replace') {
      state.symbols = seedCopy(seed);
      state.currentPhrase = [];
      state.phraseHistory = [];
      saveSymbols(true);
    } else if (symbolMode === 'add') {
      added = mergeBuiltIns(seed);
    }

    const seedCats = seed ? seed.map((s) => s.category) : [];
    const usedCats = state.symbols.map((s) => s.category);

    if (doCategories) {
      state.categories = CategoryTree.withAncestors([...seedCats, ...usedCats]);
    } else {
      state.categories = CategoryTree.withAncestors([
        ...state.categories,
        ...usedCats,
        ...(symbolMode === 'keep' ? [] : seedCats)
      ]);
    }
    saveCategories();

    if (doSettings) {
      state.settings = { ...DEFAULT_SETTINGS };
      saveSettings();
    }

    if (symbolMode !== 'keep') {
      store.set(LS.vocabOfferKey, 'dismissed');
      el.updateBanner.hidden = true;
    }

    state.currentCategoryIndex = 0;
    state.viewFilter = 'none';
    persistCategoryIndex();
    if (state.isSpellMode) setSpellMode(false);

    closeRestoreModalHandler();
    updateCategoryOptions();
    if (doSettings) applyAllSettings();
    else renderBoard();
    updatePhraseDisplay();
    populateSettingsVoices();

    const parts = [];
    if (symbolMode === 'replace') parts.push('symbols');
    if (symbolMode === 'add') parts.push(added ? `${added} symbols added` : 'no new symbols to add');
    if (doCategories) parts.push('categories');
    if (doSettings) parts.push('settings');
    const msg = parts.join(', ');
    showToast(`Restored: ${msg}`, 3000);
  }

  async function addNewSymbolsFromBanner() {
    el.updateAddBtn.disabled = true;
    const seed = await loadSeed();
    el.updateAddBtn.disabled = false;

    if (!seed || !seed.length) {
      showToast('Could not load the built-in symbols. Check your connection and try again.', 3500);
      return;
    }

    const added = mergeBuiltIns(seed);
    store.set(LS.vocabOfferKey, 'dismissed');
    el.updateBanner.hidden = true;
    refreshCategories();
    renderBoard();
    showToast(added ? `Added ${added} symbols` : 'You already have all the built-in symbols');
  }

  function buildExportPayload() {
    const s = state.settings;
    return {
      schemaVersion: EXPORT_SCHEMA,
      symbols: state.symbols.map((x) => ({
        id: x.id,
        text: x.text,
        image: x.image,
        color: x.color,
        category: x.category,
        favorite: x.favorite,
        core: x.core,
        hidden: x.hidden
      })),
      categories: state.categories.slice(),
      settings: {
        theme: s.theme,
        volume: s.volume,
        speechRate: s.speechRate,
        pitch: s.pitch,
        voiceName: s.voiceName,
        autoSpeak: s.autoSpeak,
        gridSize: s.gridSize,
        predictiveTextEnabled: s.predictiveTextEnabled,
        speakOnDrop: s.speakOnDrop,
        keyboardLayout: s.keyboardLayout,
        speakOnKeyPress: s.speakOnKeyPress,
        revealHiddenInEdit: s.revealHiddenInEdit
      }
    };
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(buildExportPayload(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = 'hear-me-out-export.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    closeSettingsMenu();
    showToast('Export complete');
  }

  let pendingImport = null;

  function importJSONFile(evt) {
    const input = evt.target;
    const file = input.files && input.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        if (typeof reader.result !== 'string') throw new Error('bad file');

        const parsed = JSON.parse(reader.result);
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.symbols)) throw new Error('bad format');

        const stats = { droppedImages: 0 };
        const symbols = sanitiseSymbolList(parsed.symbols, stats);
        if (!symbols.length && parsed.symbols.length) throw new Error('no usable symbols');

        const categories = Array.isArray(parsed.categories)
          ? parsed.categories.filter((c) => typeof c === 'string')
          : [];

        pendingImport = {
          symbols,
          categories,
          settings: parsed.settings && typeof parsed.settings === 'object' ? sanitiseSettings(parsed.settings) : null,
          droppedImages: stats.droppedImages
        };

        const catCount = CategoryTree.withAncestors([...categories, ...symbols.map((s) => s.category)]).length;
        let summary = `This file has ${symbols.length} symbol${symbols.length === 1 ? '' : 's'} in ${catCount} categor${catCount === 1 ? 'y' : 'ies'}.`;
        if (stats.droppedImages) {
          summary += ` ${stats.droppedImages} image${stats.droppedImages === 1 ? '' : 's'} saved on an Android device cannot be carried over, so those symbols will show a letter instead.`;
        }
        el.importSummary.textContent = summary + ' What would you like to do?';

        closeSettingsMenu();
        openModal(el.importModal, '#importReplaceBtn');
      } catch {
        pendingImport = null;
        showToast('Import failed: invalid file');
      }
    };

    reader.onerror = () => showToast('Import failed: unreadable file');
    reader.readAsText(file);
    input.value = '';
  }

  function closeImportModalHandler() {
    pendingImport = null;
    closeModal(el.importModal);
  }

  function importReplace() {
    if (!pendingImport) return;
    const data = pendingImport;
    pendingImport = null;

    state.symbols = data.symbols;
    state.categories = CategoryTree.withAncestors([...data.categories, ...data.symbols.map((s) => s.category)]);
    if (!state.categories.length) state.categories = CategoryTree.withAncestors(FALLBACK_CATEGORIES);

    if (data.settings) {
      state.settings = data.settings;
      saveSettings();
    }

    state.currentPhrase = [];
    state.phraseHistory = [];
    state.currentCategoryIndex = 0;
    state.viewFilter = 'none';
    if (state.isSpellMode) setSpellMode(false);

    store.set(LS.vocabOfferKey, 'dismissed');
    el.updateBanner.hidden = true;

    saveSymbols(true);
    saveCategories();
    persistCategoryIndex();
    closeModal(el.importModal);

    updateCategoryOptions();
    populateSettingsVoices();
    applyAllSettings();
    updatePhraseDisplay();
    showToast('Import complete');
  }

  function importMerge() {
    if (!pendingImport) return;
    const data = pendingImport;
    pendingImport = null;

    const have = new Set(state.symbols.map(symbolKey));
    let id = nextSymbolId();
    let added = 0;
    let skipped = 0;

    data.symbols.forEach((s) => {
      if (have.has(symbolKey(s))) {
        skipped++;
        return;
      }
      state.symbols.push({ ...s, id: id++ });
      have.add(symbolKey(s));
      added++;
    });

    const currentName = currentCategory();
    state.categories = CategoryTree.withAncestors([
      ...state.categories,
      ...data.categories,
      ...data.symbols.map((s) => s.category)
    ]);
    const idx = state.categories.indexOf(currentName);
    state.currentCategoryIndex = idx === -1 ? 0 : idx;

    saveSymbols(true);
    saveCategories();
    persistCategoryIndex();
    closeModal(el.importModal);

    refreshCategories();
    renderBoard();
    showToast(`Added ${added} symbol${added === 1 ? '' : 's'}${skipped ? ` (${skipped} already here)` : ''}`, 3000);
  }

  function setupSwipeNavigation() {
    function resetSwipe() {
      state.swipeActivePointerId = null;
      state.swipeStartX = 0;
      state.swipeStartY = 0;
      state.swipeStartTime = 0;
    }

    el.boardWrap.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      if (state.swipeActivePointerId !== null) return;

      state.swipeActivePointerId = e.pointerId;
      state.swipeStartX = e.clientX;
      state.swipeStartY = e.clientY;
      state.swipeStartTime = Date.now();
    });

    el.boardWrap.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'touch' || e.pointerId !== state.swipeActivePointerId) return;

      const dx = e.clientX - state.swipeStartX;
      const dy = e.clientY - state.swipeStartY;

      if (Math.abs(dx) > 25 && Math.abs(dx) > Math.abs(dy)) e.preventDefault();
    }, { passive: false });

    el.boardWrap.addEventListener('pointerup', (e) => {
      if (e.pointerType !== 'touch' || e.pointerId !== state.swipeActivePointerId) return;

      const dx = e.clientX - state.swipeStartX;
      const dy = e.clientY - state.swipeStartY;
      const dt = Date.now() - state.swipeStartTime;

      if (dt < 300 && Math.abs(dx) > 25 && Math.abs(dy) < 50) stepCategory(dx > 0 ? -1 : 1);

      resetSwipe();
    });

    el.boardWrap.addEventListener('pointercancel', (e) => {
      if (e.pointerId === state.swipeActivePointerId) resetSwipe();
    });
  }

  function toggleEditMode() {
    state.isEditMode = !state.isEditMode;
    if (state.isEditMode && state.isSpellMode) setSpellMode(false);

    el.hmo.classList.toggle('edit-mode', state.isEditMode);
    el.modeNote.hidden = !state.isEditMode;

    el.editModeIcon.setAttribute('href', state.isEditMode ? '#i-exit' : '#i-edit');
    el.editModeLabel.textContent = state.isEditMode ? 'Exit edit mode' : 'Edit mode';

    renderBoard();
    closeSettingsMenu();
  }

  function speakCardNumber(key, ctrlKey, altKey) {
    const list = boardSymbols();

    let cardIndex = -1;
    let offset = 0;

    if (ctrlKey && altKey) offset = 30;
    else if (altKey) offset = 20;
    else if (ctrlKey) offset = 10;

    if (key === '0') cardIndex = 9 + offset;
    else if (key >= '1' && key <= '9') cardIndex = (parseInt(key, 10) - 1) + offset;

    if (cardIndex >= 0 && cardIndex < list.length) {
      previewSpeak(list[cardIndex]);
      return true;
    }

    return false;
  }

  function handleSpellKeyboard(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;

    const onButton = e.target && e.target.closest && e.target.closest('button, summary, a');

    if (e.key === 'Backspace') {
      e.preventDefault();
      onSpellBackspace();
      return true;
    }
    if (e.key === 'Enter') {
      if (onButton) return false;
      e.preventDefault();
      onSpellSpeak();
      return true;
    }
    if (e.key === ' ') {
      if (onButton) return false;
      e.preventDefault();
      onSpellSpace();
      return true;
    }
    if (/^[a-z]$/i.test(e.key)) {
      e.preventDefault();
      onSpellKey(e.key.toUpperCase());
      return true;
    }
    return false;
  }

  function onGlobalKeyDown(e) {
    trapFocus(e);

    const tag = (e.target.tagName || '').toLowerCase();
    const isFormControl = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;

    if (e.key === 'Escape') {
      if (state.modalStack.length) {
        e.preventDefault();
        closeTopModal();
        return;
      }

      const menuOpen = el.settingsMenu.parentElement.classList.contains('active');
      const dropdownOpen = !el.categoryDropdown.hidden;
      closeSettingsMenu();
      closeCategoryDropdown();

      if (!menuOpen && !dropdownOpen) {
        if (state.isSpellMode) setSpellMode(false);
        else if (state.viewFilter !== 'none') setViewFilter('none');
      }
      return;
    }

    if (isFormControl || state.modalStack.length) return;

    const inPhraseItem = e.target && e.target.closest && e.target.closest('.phrase-item');
    if (inPhraseItem) return;

    if (state.isSpellMode) {
      handleSpellKeyboard(e);
      return;
    }

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepCategory(-1);
      return;
    }

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepCategory(1);
      return;
    }

    if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      undo();
      return;
    }

    if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      const k = e.key.toLowerCase();
      if (k === 'e') {
        toggleEditMode();
        closeSettingsMenu();
        return;
      }
      if (k === 'k') {
        setSpellMode(true);
        return;
      }
      if (k === 'f') {
        toggleViewFilter('favorites');
        return;
      }
      if (k === 'c') {
        toggleViewFilter('core');
        return;
      }
    }

    if (/^[0-9]$/.test(e.key) && !e.metaKey) {
      e.preventDefault();
      speakCardNumber(e.key, e.ctrlKey, e.altKey);
    }
  }

  function setupWiring() {
    registerModalCloser(el.editModal, closeEditModal);
    registerModalCloser(el.categoriesModal, closeCategoriesModalHandler);
    registerModalCloser(el.settingsModal, closeSettingsModalHandler);
    registerModalCloser(el.infoModal, closeInfoModalHandler);
    registerModalCloser(el.aboutModal, closeAboutModalHandler);
    registerModalCloser(el.restoreModal, closeRestoreModalHandler);
    registerModalCloser(el.importModal, closeImportModalHandler);
    registerModalCloser(el.confirmModal, () => resolveConfirm(false));

    setupModalBackdrops();
    setupSwipeNavigation();
    setupBoardInteractions();
    setupColorTools();
    setupSettingsControls();

    el.boardWrap.addEventListener('contextmenu', (e) => e.preventDefault());
    el.boardWrap.addEventListener('selectstart', (e) => e.preventDefault());
    el.phraseDisplay.addEventListener('contextmenu', (e) => e.preventDefault());
    el.phraseDisplay.addEventListener('selectstart', (e) => e.preventDefault());

    el.speakBtn.addEventListener('click', speakPhrase);
    el.clearBtn.addEventListener('click', clearPhrase);
    el.undoBtn.addEventListener('click', undo);
    el.copyBtn.addEventListener('click', copyPhrase);

    el.autoSpeakBtn.addEventListener('click', () => {
      state.settings.autoSpeak = !state.settings.autoSpeak;
      saveSettings();
      el.settingsAutoSpeak.checked = state.settings.autoSpeak;
      updateToolbarToggles();
      showToast(state.settings.autoSpeak ? 'Auto-speak on' : 'Auto-speak off');
    });
    el.spellBtn.addEventListener('click', () => setSpellMode(!state.isSpellMode));
    el.favFilterBtn.addEventListener('click', () => toggleViewFilter('favorites'));
    el.coreFilterBtn.addEventListener('click', () => toggleViewFilter('core'));
    el.spellExitBtn.addEventListener('click', () => setSpellMode(false));
    el.spellClearBtn.addEventListener('click', clearSpellTyped);

    el.editModeBtn.addEventListener('click', toggleEditMode);
    el.exitEditBtn.addEventListener('click', toggleEditMode);
    el.saveBtn.addEventListener('click', () => {
      saveSymbols();
      saveCategories();
      saveSettings();
      Predict.flush();
      closeSettingsMenu();
    });

    el.addSymbolBtn.addEventListener('click', () => {
      if (!state.isEditMode) toggleEditMode();
      openEditModal(null);
    });
    el.closeModal.addEventListener('click', closeEditModal);
    el.symbolForm.addEventListener('submit', saveSymbolChanges);
    el.deleteBtn.addEventListener('click', deleteSymbol);
    el.cancelEdit.addEventListener('click', closeEditModal);

    el.exportBtn.addEventListener('click', exportJSON);
    el.importBtn.addEventListener('click', () => el.importFile.click());
    el.importFile.addEventListener('change', importJSONFile);
    el.importReplaceBtn.addEventListener('click', importReplace);
    el.importMergeBtn.addEventListener('click', importMerge);
    el.importCancelBtn.addEventListener('click', closeImportModalHandler);
    el.closeImportModal.addEventListener('click', closeImportModalHandler);

    el.manageCategoriesBtn.addEventListener('click', openCategoriesModal);
    el.closeCategoriesModal.addEventListener('click', closeCategoriesModalHandler);
    el.closeCategoriesBtn.addEventListener('click', closeCategoriesModalHandler);

    el.addCategoryBtn.addEventListener('click', () => {
      if (addCategory(el.newCategoryName.value)) {
        el.newCategoryName.value = '';
        renderCategoriesList();
      }
    });

    el.newCategoryName.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        el.addCategoryBtn.click();
      }
    });

    el.openSettingsPanelBtn.addEventListener('click', openSettingsModal);
    el.closeSettingsModal.addEventListener('click', closeSettingsModalHandler);
    el.closeSettingsBtn.addEventListener('click', closeSettingsModalHandler);

    el.settingsToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSettingsMenu();
    });

    el.infoToggle.addEventListener('click', openInfoModal);
    el.closeInfoModal.addEventListener('click', closeInfoModalHandler);
    el.closeInfoBtn.addEventListener('click', closeInfoModalHandler);

    el.aboutBtn.addEventListener('click', openAboutModal);
    el.closeAboutModal.addEventListener('click', closeAboutModalHandler);
    el.closeAboutBtn.addEventListener('click', closeAboutModalHandler);

    el.closeRestoreModal.addEventListener('click', closeRestoreModalHandler);
    el.cancelRestoreBtn.addEventListener('click', closeRestoreModalHandler);
    el.confirmRestoreBtn.addEventListener('click', performRestore);
    [el.restoreSymReplace, el.restoreSymAdd, el.restoreSymKeep, el.restoreCategories, el.restoreSettings]
      .forEach((input) => input.addEventListener('change', updateRestoreButton));

    el.confirmOk.addEventListener('click', () => resolveConfirm(true));
    el.confirmCancel.addEventListener('click', () => resolveConfirm(false));

    el.updateAddBtn.addEventListener('click', addNewSymbolsFromBanner);
    el.updateDismissBtn.addEventListener('click', () => {
      store.set(LS.vocabOfferKey, 'dismissed');
      el.updateBanner.hidden = true;
    });

    el.boardPrevBtn.addEventListener('click', () => stepCategory(-1));
    el.boardNextBtn.addEventListener('click', () => stepCategory(1));

    el.categoryIndicator.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleCategoryDropdown();
    });

    el.categoryIndicator.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleCategoryDropdown();
      }
    });

    document.addEventListener('click', (e) => {
      if (!el.settingsMenu.parentElement.contains(e.target)) closeSettingsMenu();

      if (!el.categoryDropdown.hidden && !el.categoryDropdown.contains(e.target) && e.target !== el.categoryIndicator) {
        closeCategoryDropdown();
      }
    });

    document.addEventListener('keydown', onGlobalKeyDown);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') Predict.flush();
    });
    window.addEventListener('pagehide', () => Predict.flush());
  }

  async function init() {
    loadSettings();
    applyTheme(state.settings.theme);
    await loadSymbols();
    loadCategories();

    const savedName = store.get(LS.categoryNameKey);
    let idx = savedName ? state.categories.indexOf(savedName) : -1;
    if (idx === -1) {
      const savedIdx = parseInt(store.get(LS.categoryKey) || '0', 10);
      idx = Number.isFinite(savedIdx) && savedIdx >= 0 && savedIdx < state.categories.length ? savedIdx : 0;
    }
    state.currentCategoryIndex = idx;

    Predict.load();
    updateCategoryOptions();
    applyGridSetting();
    renderBoard();
    updatePhraseDisplay();

    el.updateBanner.hidden = store.get(LS.vocabOfferKey) !== 'pending';

    const loadVoices = () => {
      if (!hasSpeech) return;
      if (speechSynthesis.getVoices().length) {
        populateSettingsVoices(true);
      } else {
        setTimeout(() => {
          if (speechSynthesis.getVoices().length) populateSettingsVoices(true);
        }, 500);
      }
    };

    loadVoices();

    if (hasSpeech && speechSynthesis.onvoiceschanged !== undefined) {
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
