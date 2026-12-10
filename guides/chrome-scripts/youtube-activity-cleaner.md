---
title: "YouTube Activity Cleaner"
description: >
  Two Chrome console scripts for clearing YouTube history: one for comments,
  posts, and live chat, and another for removing liked videos.
created: 2026-12-11
updated: 2026-12-11 11:50
word_wrap: false
permalink: /guides/chrome-scripts/youtube-activity-cleaner
---

YouTube does not offer bulk deletion for activity. The comments, posts, and live chat pages are part
of Google My Activity (`myactivity.google.com`), which uses different markup from the liked videos
playlist on `youtube.com`, so this guide has two scripts. Use the first one on the My Activity page
for comments, posts, or live chat, and the second one on the liked videos playlist. Open the
matching page, paste the script into the DevTools console, and it handles the clicking.

> **Important warning:** Both scripts perform irreversible actions. Once an activity item is deleted
> or a video is removed from your liked videos, it cannot be recovered. Each script will clear
> everything on the page you run it on. Only use them on your own account.

---

## Script 1: Comments, posts, and live chat

This script targets the activity pages that YouTube history links to in Google My Activity. It finds
every delete button on the page, clicks each one (these pages do not show a confirmation dialog),
and scrolls down to load more until it reaches the bottom.

| Setting         | Default | Purpose                                                                                                                          |
| --------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `DELAY`         | 1000    | Milliseconds to wait after each deletion.                                                                                        |
| `BOTTOM_CHECKS` | 3       | Number of consecutive checks at the bottom of the page, a second apart, before the script decides there is nothing more to load. |

Lowering `DELAY` speeds up deletion but makes YouTube's rate limiting and CAPTCHA checks more
likely, and can make the page unresponsive.

%copy_button%

```js
(async () => {
    const DELAY = 1000;
    const BOTTOM_CHECKS = 3;

    let count = 0;
    let bottomChecks = 0;
    let shouldStop = false;

    const clicked = new WeakSet();

    const sleep = ms => new Promise(r => setTimeout(r, ms));

    window.stopScript = function() {
        shouldStop = true;
        console.log('Script stop requested...');
    };

    console.log('Starting deletion... No confirmation needed!');
    console.log('To stop the script, type stopScript() and press Enter.');

    window.scrollTo(0, 0);
    await sleep(500);

    while (!shouldStop) {
        const buttons = [...document.querySelectorAll('button[aria-label^="Delete activity item"]')]
            .filter(button => !clicked.has(button));

        if (buttons.length === 0) {
            window.scrollBy(0, 1000);
            await sleep(1000);

            const scrollPosition = window.scrollY + window.innerHeight;
            const pageHeight = document.documentElement.scrollHeight;

            bottomChecks = scrollPosition >= pageHeight - 100 ? bottomChecks + 1 : 0;

            if (bottomChecks >= BOTTOM_CHECKS) {
                console.log(`Reached bottom! Deleted ${count} items total.`);
                break;
            }
            continue;
        }

        bottomChecks = 0;

        for (const button of buttons) {
            if (shouldStop) break;
            if (!button.isConnected) continue;

            clicked.add(button);
            button.click();
            count++;
            console.log(`Deleted ${count}`);
            await sleep(DELAY);
        }

        window.scrollBy(0, 300);
        await sleep(300);
    }

    if (shouldStop) {
        console.log(`Script stopped by user. Deleted ${count} items.`);
    }
})();
```

### Script 1: How to use

1. Go to [Youtube History][history] and make sure you are signed in. Open Comments, Posts, or Live
   chat from the history options on that page. Each one opens in Google My Activity, which is where
   the script has to run. You can also open your [comments][comments] or [Live Chat][live_chat]
   directly.
2. Check that the address bar shows `myactivity.google.com`, and that the page lists your items with
   an X (delete) button beside each one.
3. Open DevTools with `F12` or `Ctrl+Shift+I` (`Cmd+Option+I` on Mac).
4. Switch to the Console tab.
5. Paste the script and press `Enter`. If the browser refuses the paste, type `allow pasting`, press
   `Enter`, and paste again.
6. Watch the console for the running deletion count, and keep an eye on the page as items disappear.
7. To stop the script, type `stopScript()` in the console and press `Enter`. Refreshing the page
   also stops it.

### Script 1: Usage notes

- Keep the My Activity tab active and visible while the script runs.
- The script works on the Comments, Posts, and Live Chat pages, which share the same delete button
  markup.
- It scrolls and loads more items automatically, and stops once it has been at the bottom of the
  page for three checks in a row.
- The count goes up when the script clicks a button, not when Google confirms the deletion. A button
  that is still on the page after being clicked is not clicked a second time, so a stuck item cannot
  trap the script in a loop. If any items are left at the end, refresh the page and run it again.
- If Google changes the page markup, the `button[aria-label^="Delete activity item"]` selector will
  need updating.
- Large histories take a while. At the default 1000 ms delay, 1000 items take at least about 16.7
  minutes.

### Script 1: Configuration tips

The default `DELAY` of 1000 ms is deliberately conservative. You can lower it to around 200 ms for
faster deletion, but doing so increases the chance of YouTube rate limiting the account, the page
freezing, or a CAPTCHA appearing. If any of that happens, raise the delay and run it again. Raise
`BOTTOM_CHECKS` if your history loads slowly and the script stops before the end.

---

## Script 2: Liked videos

This script works on the liked videos playlist. For each video it opens the three-dot menu and
clicks "Remove from Liked videos". It remembers the videos it has dealt with, so it does not retry
the same one twice. If a video's menu does not offer the option, the script tries that video up to
three times and then gives up on it and moves on. When there are no videos left to process, it
scrolls and waits for more to load, and it stops after ten consecutive scrolls that do not move the
page.

| Setting              | Default | Purpose                                                                                          |
| -------------------- | ------- | ------------------------------------------------------------------------------------------------ |
| `DELETE_INTERVAL_MS` | 750     | Milliseconds to wait after removing a video. Raise it if you get rate limited.                   |
| `SCROLL_INTERVAL_MS` | 2000    | Milliseconds to wait after scrolling before checking for more videos.                            |
| `MENU_CLICK_DELAY`   | 600     | Milliseconds to wait after opening a menu before looking for the remove option.                  |
| `MAX_ATTEMPTS`       | 10      | Number of consecutive scrolls without movement before the script stops.                          |
| `MAX_RETRIES`        | 3       | Number of times the script tries a video whose menu has no remove option before giving up on it. |

%copy_button%

```js
(async () => {
  const DELETE_INTERVAL_MS = 750;
  const SCROLL_INTERVAL_MS = 2000;
  const MENU_CLICK_DELAY = 600;
  const MAX_ATTEMPTS = 10;
  const MAX_RETRIES = 3;

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  const removedItems = new WeakSet();
  const failures = new WeakMap();
  let removedCount = 0;
  let gaveUpCount = 0;
  let consecutiveEmptyScrolls = 0;
  let shouldStop = false;

  window.stopScript = function() {
    shouldStop = true;
    console.log('Script stop requested...');
  };

  const pendingItems = () =>
    [...document.querySelectorAll('ytd-playlist-video-renderer')].filter(item =>
      !removedItems.has(item) && (failures.get(item) || 0) < MAX_RETRIES
    );

  const findMenuButton = item =>
    item.querySelector('ytd-menu-renderer yt-icon-button:not([aria-hidden="true"])') ||
    item.querySelector('#menu yt-icon-button') ||
    item.querySelector('button[aria-label="Action menu"]');

  const findRemoveOption = () =>
    [...document.querySelectorAll('ytd-menu-service-item-renderer')]
      .find(option => option.innerText.includes('Remove from Liked videos'));

  const closeMenu = async () => {
    document.activeElement?.blur();
    document.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Escape',
      code: 'Escape',
      keyCode: 27,
      which: 27,
      bubbles: true
    }));
    await sleep(300);
  };

  const recordFailure = item => {
    const tries = (failures.get(item) || 0) + 1;
    failures.set(item, tries);
    if (tries >= MAX_RETRIES) {
      gaveUpCount++;
      console.log(`Giving up on a video after ${tries} tries`);
    }
  };

  while (!shouldStop && consecutiveEmptyScrolls < MAX_ATTEMPTS) {
    const items = pendingItems();

    if (items.length === 0) {
      console.log('No more videos to process, scrolling...');

      const oldScrollTop = document.documentElement.scrollTop;

      window.scrollBy({
        top: 1500,
        behavior: 'smooth'
      });

      await sleep(SCROLL_INTERVAL_MS);

      if (Math.abs(document.documentElement.scrollTop - oldScrollTop) < 100) {
        consecutiveEmptyScrolls++;
        console.log(`No movement detected (${consecutiveEmptyScrolls}/${MAX_ATTEMPTS})`);
      } else {
        consecutiveEmptyScrolls = 0;
      }
      continue;
    }

    consecutiveEmptyScrolls = 0;
    console.log(`Found ${items.length} videos to process`);

    for (const item of items) {
      if (shouldStop) break;
      if (!item.isConnected || removedItems.has(item)) continue;

      try {
        const menuButton = findMenuButton(item);
        if (!menuButton) {
          recordFailure(item);
          continue;
        }

        item.scrollIntoView({ block: 'center' });
        menuButton.click();
        await sleep(MENU_CLICK_DELAY);

        const removeOption = findRemoveOption();

        if (removeOption) {
          removeOption.click();
          removedItems.add(item);
          removedCount++;
          console.log(`Removed ${removedCount} from Liked videos`);
          await sleep(DELETE_INTERVAL_MS);
        } else {
          recordFailure(item);
          await closeMenu();
        }

      } catch (error) {
        console.warn('Error processing menu:', error);
        recordFailure(item);
        await closeMenu();
      }
    }

    window.scrollBy({
      top: 1000,
      behavior: 'smooth'
    });
    await sleep(SCROLL_INTERVAL_MS);
  }

  console.log(`Script finished. Removed ${removedCount} videos.`);
  if (gaveUpCount > 0) {
    console.log(`Gave up on ${gaveUpCount} videos that had no remove option.`);
  }
  if (shouldStop) {
    console.log('Script stopped by user');
  }
})();
```

### Script 2: How to use

1. Go to [your Liked Videos playlist][liked_playlist] and make sure you are signed in. YouTube needs
   to be set to English, because the script looks for the menu option "Remove from Liked videos".
2. If the playlist has an option to show unavailable videos (an eye icon near the top), turn it on
   first. YouTube hides deleted and private videos by default, and the script can only remove the
   ones it can see.
3. Open DevTools with `F12` or `Ctrl+Shift+I` (`Cmd+Option+I` on Mac).
4. Switch to the Console tab.
5. Paste the script and press `Enter`. If the browser refuses the paste, type `allow pasting`, press
   `Enter`, and paste again.
6. Watch the console for errors and the page as videos are removed.
7. To stop the script, type `stopScript()` in the console and press `Enter`. Refreshing the page
   also stops it.

### Script 2: Usage notes

- Keep the tab active and visible while it runs.
- A video that has been removed is never processed again. A video whose menu has no remove option is
  retried up to three times and then skipped, so one bad item cannot keep the script running
  forever. Running the script again tries those videos once more.
- It scrolls and loads more videos automatically, and stops after ten consecutive scrolls without
  movement.
- If YouTube changes the playlist markup, the `ytd-playlist-video-renderer` and
  `ytd-menu-service-item-renderer` selectors will need updating.
- Long playlists take a while. Let it run and check back periodically.

### Script 2: Configuration tips

If YouTube starts ignoring the removals or throws errors, raise `DELETE_INTERVAL_MS` first, then
`MENU_CLICK_DELAY`. `SCROLL_INTERVAL_MS` controls how long the script waits for new videos after
each scroll, so increase it on slow connections. `MAX_ATTEMPTS` controls how many empty scrolls are
tolerated before stopping, so raise it if your playlist has long stretches that load slowly.
`MAX_RETRIES` only matters for videos whose menu has no remove option, and the default of 3 is
enough in almost every case.

[history]: https://www.youtube.com/feed/history
[comments]: https://myactivity.google.com/page?hl=en&utm_medium=web&utm_source=youtube&page=youtube_comments
[live_chat]: https://myactivity.google.com/page?hl=en&utm_medium=web&utm_source=youtube&page=youtube_live_chat
[liked_playlist]: https://www.youtube.com/playlist?list=LL
