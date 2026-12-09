// Copyright (c) 2024-2026. Jericho Crosby (Chalwk). All Rights Reserved.

(function () {
  const root = document.documentElement;
  const buttons = Array.from(document.querySelectorAll('.os-btn[data-os-set]'));
  if (!buttons.length) return;

  const STORAGE_KEY = 'ghp-guide-os';
  const VALID = ['windows', 'linux'];

  function apply(os, persist) {
    if (VALID.indexOf(os) === -1) os = 'windows';

    root.setAttribute('data-os', os);

    buttons.forEach(function (btn) {
      const active = btn.getAttribute('data-os-set') === os;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, os); } catch (e) { /* ignore */ }
    }
  }

  let saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) { /* ignore */ }

  apply(VALID.indexOf(saved) !== -1 ? saved : 'windows', false);

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      apply(btn.getAttribute('data-os-set'), true);
    });
  });
})();
