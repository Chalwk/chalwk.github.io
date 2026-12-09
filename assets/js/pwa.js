// Copyright (c) 2024-2026. Jericho Crosby (Chalwk). All Rights Reserved.
//
// Page side of the shared PWA support. The layouts load this on any page that sets
// pwa: in its front matter. It registers the page's service worker and wires up an
// optional install button: any element with the data-pwa-install attribute (hidden
// to begin with) is shown when the browser says the app can be installed.
(() => {
  'use strict';

  const script = document.currentScript;
  if (!script || !('serviceWorker' in navigator)) return;

  addEventListener('load', () => {
    navigator.serviceWorker
      .register(script.dataset.sw, { scope: script.dataset.scope })
      .catch((error) => console.warn('Service worker did not register:', error));
  });

  const buttons = () => document.querySelectorAll('[data-pwa-install]');
  const setHidden = (hidden) => buttons().forEach((button) => { button.hidden = hidden; });
  let offer = null;

  addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    offer = event;
    setHidden(false);
  });

  document.addEventListener('click', async (event) => {
    if (!offer || !event.target.closest('[data-pwa-install]')) return;
    offer.prompt();
    await offer.userChoice;
    offer = null;
    setHidden(true);
  });

  addEventListener('appinstalled', () => {
    offer = null;
    setHidden(true);
  });
})();
