// Copyright (c) 2024-2026. Jericho Crosby (Chalwk). All Rights Reserved.
//
// Service worker logic shared by every PWA on the site. This file is never
// registered directly. Each app gets a generated sw.js (see _plugins/pwa.rb) that
// sets self.PWA and then imports this file, so all apps behave the same way and
// only differ in their settings:
//
//   scope     the folder the app lives in
//   start     the app's page, shown when it is opened offline
//   version   changes on every build, so each deploy refreshes the cache
//   precache  the files stored when the worker installs
//
// Same-origin GET requests are answered from the cache straight away and refreshed
// in the background. Anything cross-origin is left to the browser.
'use strict';

const { scope, start, version, precache } = self.PWA;
const PREFIX = scope + '@';
const CACHE = PREFIX + version;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(precache.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  if (new URL(request.url).origin !== location.origin) return;
  event.respondWith(answer(event));
});

async function answer(event) {
  const { request } = event;
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);

  const refresh = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);
  event.waitUntil(refresh);

  if (cached) return cached;
  const response = await refresh;
  if (response) return response;
  return request.mode === 'navigate' ? (await cache.match(start)) || Response.error() : Response.error();
}
