// Copyright (c) 2024-2026. Jericho Crosby (Chalwk). All Rights Reserved.
//
// Reading helpers for the tool layout: the progress bar at the top of the page and
// the highlighting of the current section in the contents list.
(() => {
  'use strict';

  const bar = document.getElementById('read-progress');
  if (bar) {
    const update = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - doc.clientHeight;
      bar.style.width = (scrollable > 0 ? (doc.scrollTop / scrollable) * 100 : 0) + '%';
    };
    document.addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  }

  const links = [...document.querySelectorAll('.toc-list a[href^="#"]')];
  const targets = links.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
  if (!links.length || !('IntersectionObserver' in window)) return;

  const linkFor = new Map();
  targets.forEach((target, i) => { if (target) linkFor.set(target, links[i]); });

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const link = linkFor.get(entry.target);
      if (!link || !entry.isIntersecting) continue;
      links.forEach((l) => l.classList.remove('active'));
      link.classList.add('active');
    }
  }, { rootMargin: '-20% 0px -70% 0px' });

  linkFor.forEach((_, target) => observer.observe(target));
})();
