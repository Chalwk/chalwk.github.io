// Copyright (c) 2024-2026. Jericho Crosby (Chalwk). All Rights Reserved.

(() => {
  'use strict';

  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const prefersDark = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : prefersDark.matches);

  if (toggle) {
    const sync = () => toggle.setAttribute('aria-pressed', String(isDark()));
    toggle.addEventListener('click', () => {
      const next = isDark() ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) { /* storage can be blocked */ }
      sync();
    });
    prefersDark.addEventListener('change', sync);
    sync();
  }

  // Sidebar show/hide. head.html restores the saved state before first paint.
  const railToggle = document.getElementById('rail-toggle');
  if (railToggle) {
    const syncRail = () => {
      railToggle.setAttribute('aria-expanded', String(root.dataset.rail !== 'hidden'));
    };
    railToggle.addEventListener('click', () => {
      const hide = root.dataset.rail !== 'hidden';
      if (hide) root.dataset.rail = 'hidden';
      else delete root.dataset.rail;
      try { localStorage.setItem('rail', hide ? 'hidden' : 'shown'); } catch (e) { /* storage can be blocked */ }
      syncRail();
    });
    syncRail();
  }

  // Optional copy buttons. Only snippets preceded by %copy_button% receive one.
  const addCopyButton = (container, code, inline = false) => {
    if (!container || !code || container.querySelector('.copy-button')) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = inline ? 'copy-button copy-button-inline' : 'copy-button';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', 'Copy code');

    button.addEventListener('click', async () => {
      const text = code.textContent;

      try {
        await navigator.clipboard.writeText(text);
        button.textContent = 'Copied';
      } catch (e) {
        button.textContent = 'Copy failed';
      }

      button.disabled = true;
      setTimeout(() => {
        button.textContent = 'Copy';
        button.disabled = false;
      }, 1500);
    });

    if (inline) {
      code.after(button);
    } else {
      container.classList.add('copyable-code');
      container.append(button);
    }
  };

  const processCopyMarkers = () => {
    const marker = '%copy_button%';

    document.querySelectorAll('.prose').forEach((content) => {
      // Tight Markdown lists can put their content directly inside <li>,
      // without wrapping it in a <p>.
      const containers = [
        ...content.querySelectorAll('p, li')
      ].filter((element) => {
        return element.matches('p') || !element.querySelector('p');
      });

      containers.forEach((container) => {
        if (!container.isConnected) return;

        // Marker on its own line before a fenced code block.
        if (
          container.matches('p') &&
          container.textContent.trim() === marker
        ) {
          const next = container.nextElementSibling;

          if (next && next.matches('.highlighter-rouge, pre')) {
            const pre = next.matches('pre') ? next : next.querySelector('pre');
            const code = pre && (pre.querySelector('code') || pre);

            if (code) {
              addCopyButton(next, code);
              container.remove();
            }
            return;
          }

          // Marker on its own line before a paragraph containing only inline code.
          if (next && next.matches('p')) {
            const code = next.querySelector('code');
            const onlyCode = code &&
              [...next.childNodes].every((node) =>
                node === code ||
                (node.nodeType === Node.TEXT_NODE && !node.textContent.trim())
              );

            if (onlyCode) {
              addCopyButton(next, code, true);
              container.remove();
            }
          }
          return;
        }

        // Marker immediately before inline code.
        const walker = document.createTreeWalker(
          container,
          NodeFilter.SHOW_TEXT
        );

        const textNodes = [];
        while (walker.nextNode()) {
          textNodes.push(walker.currentNode);
        }

        for (const node of textNodes) {
          const markerIndex = node.textContent.indexOf(marker);
          if (markerIndex < 0) continue;

          const before = node.textContent.slice(0, markerIndex);
          const after = node.textContent.slice(markerIndex + marker.length);

          // The marker must be followed only by whitespace.
          if (after.trim()) continue;

          const code = [...container.querySelectorAll('code')].find((candidate) => {
            // Only consider code that follows the marker.
            if (!(node.compareDocumentPosition(candidate) &
              Node.DOCUMENT_POSITION_FOLLOWING)) {
              return false;
            }

            // Don't accidentally match code inside a nested list item.
            if (
              container.matches('li') &&
              candidate.closest('li') !== container
            ) {
              return false;
            }

            return true;
          });

          if (!code) continue;

          // Remove the marker but preserve any preceding text or whitespace.
          node.textContent = before;
          addCopyButton(container, code, true);
          break;
        }
      });
    });
  };

  processCopyMarkers();

  // Folder trees on the landing pages. Open folders are remembered for this tab, so
  // coming back from an entry does not collapse everything again.
  const folders = document.querySelectorAll('.tree details');
  if (folders.length) {
    const storeKey = 'tree:' + location.pathname;
    const saveOpen = () => {
      const open = [...folders].filter((d) => d.open).map((d) => d.id);
      try { sessionStorage.setItem(storeKey, JSON.stringify(open)); } catch (e) { /* storage can be blocked */ }
    };
    try {
      const open = new Set(JSON.parse(sessionStorage.getItem(storeKey) || '[]'));
      folders.forEach((d) => { d.open = open.has(d.id); });
    } catch (e) { /* start collapsed */ }

    // toggle does not bubble, so listen in the capture phase on the document.
    document.addEventListener('toggle', (e) => { if (e.target.matches('.tree details')) saveOpen(); }, true);

    const bar = document.querySelector('.tree-tools');
    if (bar) {
      bar.hidden = false;
      bar.addEventListener('click', (e) => {
        const mode = e.target.dataset && e.target.dataset.tree;
        if (!mode) return;
        folders.forEach((d) => { d.open = mode === 'open'; });
        saveOpen();
      });
    }

    const reveal = () => {
      const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (!target) return;
      for (let d = target.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
      target.scrollIntoView();
    };
    reveal();
    addEventListener('hashchange', reveal);
  }

  const form = document.querySelector('form[role="search"]');
  if (!form) return;

  const input = form.elements.q;
  const list = document.getElementById('suggestions');
  const results = document.getElementById('results');
  const status = document.getElementById('search-status');
  const onSearchPage = Boolean(results);

  // Folding diacritics lets "maori" find "Maori" with a macron. The ASCII test
  // skips the normalize call for most text.
  const fold = (s) => (/[^\x00-\x7f]/.test(s) ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s).toLowerCase();
  const tokenize = (q) => fold(q).split(/[^\p{L}\p{N}+#]+/u).filter(Boolean);
  const isWordChar = (ch) => /[\p{L}\p{N}]/u.test(ch);

  let indexPromise = null;
  const loadIndex = () => {
    if (!indexPromise) {
      indexPromise = fetch(form.dataset.index)
        .then((res) => {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then((data) => data.docs.map((d) => ({ d, t: fold(d.t), s: fold(d.d), h: fold(d.h), b: fold(d.b) })));
      indexPromise.catch(() => { indexPromise = null; });
    }
    return indexPromise;
  };

  const fieldScore = (text, token, weight) => {
    const i = text.indexOf(token);
    if (i < 0) return 0;
    return i === 0 || !isWordChar(text[i - 1]) ? weight : weight / 2;
  };

  // Every token must match somewhere (AND). Title beats headings, headings beat
  // description, description beats body. Repeats in the body add a small bonus.
  const rank = (entry, tokens, phrase) => {
    let total = 0;
    for (const token of tokens) {
      let score = fieldScore(entry.t, token, 10) + fieldScore(entry.h, token, 5) + fieldScore(entry.s, token, 4);
      const first = entry.b.indexOf(token);
      if (first >= 0) {
        score += isWordChar(entry.b[first - 1] || ' ') ? 1 : 2;
        let count = 0;
        for (let p = first; p >= 0 && count < 8; p = entry.b.indexOf(token, p + token.length)) count++;
        score += count * 0.25;
      }
      if (!score) return 0;
      total += score;
    }
    if (tokens.length > 1) {
      if (entry.t.includes(phrase)) total += 8;
      else if (entry.b.includes(phrase)) total += 3;
    }
    return total;
  };

  const search = async (tokens, limit) => {
    const docs = await loadIndex();
    const phrase = tokens.join(' ');
    return docs
      .map((entry) => [rank(entry, tokens, phrase), entry])
      .filter((pair) => pair[0] > 0)
      .sort((a, b) => b[0] - a[0] || a[1].d.t.localeCompare(b[1].d.t))
      .slice(0, limit)
      .map((pair) => pair[1]);
  };

  // Builds text and <mark> nodes, so indexed content is never parsed as HTML.
  const mark = (parent, text, tokens) => {
    const folded = fold(text);
    const spans = [];
    for (const token of tokens) {
      for (let i = folded.indexOf(token); i >= 0; i = folded.indexOf(token, i + token.length)) {
        spans.push([i, i + token.length]);
      }
    }
    spans.sort((a, b) => a[0] - b[0]);
    let pos = 0;
    for (const [from, to] of spans) {
      if (to <= pos) continue;
      const start = Math.max(from, pos);
      if (start > pos) parent.append(text.slice(pos, start));
      const el = document.createElement('mark');
      el.textContent = text.slice(start, to);
      parent.append(el);
      pos = to;
    }
    if (pos < text.length) parent.append(text.slice(pos));
  };

  const excerpt = (entry, tokens) => {
    const body = entry.d.b;
    const folded = entry.b;
    let at = -1;
    for (const token of tokens) {
      const i = folded.indexOf(token);
      if (i >= 0 && (at < 0 || i < at)) at = i;
    }
    if (at < 0) return entry.d.d || body.slice(0, 160);
    let start = Math.max(0, at - 70);
    if (start > 0) {
      const space = body.indexOf(' ', start);
      if (space >= 0 && space < at) start = space + 1;
    }
    const end = Math.min(body.length, at + 120);
    return (start > 0 ? '...' : '') + body.slice(start, end).trim() + (end < body.length ? '...' : '');
  };

  const showStatus = (text) => { if (status) status.textContent = text; };

  const renderResults = (hits, tokens) => {
    results.replaceChildren(...hits.map((entry) => {
      const d = entry.d;
      const li = document.createElement('li');
      li.className = 'entry';
      li.dataset.section = d.i;
      const link = document.createElement('a');
      link.className = 'entry-link';
      link.href = d.u;
      mark(link, d.t, tokens);
      const text = document.createElement('p');
      text.className = 'entry-desc';
      mark(text, excerpt(entry, tokens), tokens);
      const meta = document.createElement('p');
      meta.className = 'entry-meta';
      for (const part of [d.s, d.c, d.m]) {
        if (!part) continue;
        const span = document.createElement('span');
        span.textContent = part;
        meta.append(span);
      }
      li.append(link, text, meta);
      return li;
    }));
  };

  let active = -1;
  const setActive = (i) => {
    const items = list.children;
    if (items[active]) items[active].setAttribute('aria-selected', 'false');
    active = i;
    if (items[i]) {
      items[i].setAttribute('aria-selected', 'true');
      input.setAttribute('aria-activedescendant', items[i].id);
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  };
  const closeList = () => {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    setActive(-1);
  };
  const renderSuggestions = (hits, tokens) => {
    list.replaceChildren(...hits.map((entry, i) => {
      const li = document.createElement('li');
      li.id = 'suggestion-' + i;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      const link = document.createElement('a');
      link.href = entry.d.u;
      mark(link, entry.d.t, tokens);
      const meta = document.createElement('span');
      meta.className = 'sugg-meta';
      meta.textContent = entry.d.c ? entry.d.s + ' / ' + entry.d.c : entry.d.s;
      link.append(meta);
      li.append(link);
      return li;
    }));
    active = -1;
    list.hidden = hits.length === 0;
    input.setAttribute('aria-expanded', String(hits.length > 0));
  };

  const run = async () => {
    const query = input.value.trim();
    const tokens = tokenize(query);
    if (!tokens.length) {
      if (onSearchPage) {
        results.replaceChildren();
        showStatus('Type in the search box above.');
      } else {
        closeList();
      }
      return;
    }
    let hits;
    try {
      hits = await search(tokens, onSearchPage ? 60 : 6);
    } catch (e) {
      showStatus('The search index could not be loaded. Rebuild the site and reload this page.');
      return;
    }
    if (input.value.trim() !== query) return;
    if (onSearchPage) {
      renderResults(hits, tokens);
      showStatus(hits.length
        ? hits.length + (hits.length === 1 ? ' result for "' : ' results for "') + query + '"'
        : 'No results for "' + query + '". Try fewer or shorter words.');
    } else {
      renderSuggestions(hits, tokens);
    }
  };

  const syncUrl = () => {
    const url = new URL(location.href);
    if (input.value.trim()) url.searchParams.set('q', input.value.trim());
    else url.searchParams.delete('q');
    history.replaceState(null, '', url);
  };

  let timer = 0;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(run, 90);
    if (onSearchPage) syncUrl();
  });
  input.addEventListener('focus', loadIndex, { once: true });
  input.addEventListener('keydown', (e) => {
    if (onSearchPage || list.hidden) return;
    const count = list.children.length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((active + 1) % count);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(active <= 0 ? count - 1 : active - 1);
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      location.href = list.children[active].firstElementChild.href;
    } else if (e.key === 'Escape') {
      closeList();
    }
  });
  form.addEventListener('submit', (e) => {
    if (!onSearchPage) return;
    e.preventDefault();
    syncUrl();
    run();
  });
  document.addEventListener('click', (e) => { if (!form.contains(e.target)) closeList(); });
  document.addEventListener('keydown', (e) => {
    const el = document.activeElement;
    const typing = el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable);
    if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      input.focus();
    }
  });

  if (onSearchPage) {
    const initial = new URLSearchParams(location.search).get('q');
    if (initial) input.value = initial;
    input.focus();
    run();
  }
})();