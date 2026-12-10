---
title: "Facebook Activity Cleaner"
description: >
  A Chrome console script that automatically deletes Facebook activity log
  entries, such as group activity and comments, by clicking through the
  three-dot menu on each item.
created: 2026-12-11
updated: 2026-12-11 11:50
word_wrap: false
permalink: /guides/chrome-scripts/facebook-activity-cleaner
---

Facebook only offers bulk tools for some of your activity, mainly archiving or trashing your own
posts through Manage Activity. Most other categories, including group activity and comments, have no
bulk delete. Clearing them by hand means opening the three-dot menu on every item, clicking "Delete
Your Activity", and confirming, over and over. This script automates that loop: paste it into the
DevTools console while your activity page is open and it works through the visible items, scrolls
for more, and repeats until it reaches the end.

It works on activity log pages where each item has a three-dot menu (labelled "Action options") with
a "Delete Your Activity" or "Delete" option, such as group activity and comments. Those are the only
two options it recognises. If an item's menu offers something else, such as "Move to trash" or
"Unlike", the script skips that item and carries on. Posts can offer only "Move to trash", so Manage
Activity is the better route for those. The script finds buttons by their English labels, so
Facebook needs to be set to English.

> **Critical warning:** This script performs irreversible actions. Anything it deletes cannot be
> recovered. It will remove every item it can find that matches the three-dot menu pattern. Only run
> it on an account you own.

## Configuration

All settings live in the `CONFIG` object at the top of the script. Edit the values there before
pasting it into the console. The defaults are:

| Setting                    | Default | Purpose                                                                                                                             |
| -------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `INTERVAL_BETWEEN_DELETES` | 100     | Milliseconds to wait after each deletion.                                                                                           |
| `MENU_WAIT_TIME`           | 100     | Milliseconds to wait after opening the three-dot menu before looking for the delete option.                                         |
| `MENU_TIMEOUT`             | 2000    | Maximum milliseconds to keep looking for the delete option once the menu is open. If it never appears, the item is skipped.         |
| `CONFIRM_WAIT_TIME`        | 800     | Milliseconds to wait for the confirmation dialog to appear before looking for its button.                                           |
| `VERIFY_TIMEOUT`           | 3000    | Maximum milliseconds to wait for the item to disappear after confirming. If it is still there, the item is skipped and not counted. |
| `SCROLL_AMOUNT`            | 500     | Pixels to scroll when no activity items are found.                                                                                  |
| `SCROLL_WAIT_TIME`         | 1000    | Milliseconds to wait after scrolling, which gives Facebook time to load more items.                                                 |
| `MAX_EMPTY_SCROLLS`        | 5       | Number of consecutive scrolls where the page did not move and no items turned up before the script gives up.                        |
| `PROCESS_BATCH_SIZE`       | 1       | Number of items processed per loop iteration. Keep this at 1 for stability.                                                         |

## Script

%copy_button%

```js
(async function() {
    const CONFIG = {
        INTERVAL_BETWEEN_DELETES: 100,
        MENU_WAIT_TIME: 100,
        MENU_TIMEOUT: 2000,
        CONFIRM_WAIT_TIME: 800,
        VERIFY_TIMEOUT: 3000,
        SCROLL_AMOUNT: 500,
        SCROLL_WAIT_TIME: 1000,
        MAX_EMPTY_SCROLLS: 5,
        PROCESS_BATCH_SIZE: 1
    };

    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
    const waitFor = async (fn, timeout, interval = 100) => {
        const end = Date.now() + timeout;
        while (true) {
            const result = fn();
            if (result) return result;
            if (Date.now() >= end) return null;
            await sleep(interval);
        }
    };

    console.log('Starting Facebook Activity Log Cleaner...');
    console.log('Warning: This will permanently delete your activity. No undo!');

    let deletedCount = 0;
    let skippedCount = 0;
    let emptyScrollCount = 0;
    let shouldStop = false;

    const skipped = new WeakSet();

    window.stopScript = function() {
        shouldStop = true;
        console.log('Script stop requested...');
    };

    function skip(button) {
        skipped.add(button);
        skippedCount++;
    }

    function findThreeDotButtons() {
        const main = document.querySelector('div[role="main"]') || document;
        const found = [
            ...document.querySelectorAll(
                'div[aria-label="Action options"], div[aria-label="Actions for this activity"]'
            ),
            ...main.querySelectorAll(
                'div[aria-label="More options"], div[aria-haspopup="menu"]'
            )
        ];

        const unique = new Set();
        for (const el of found) {
            if (skipped.has(el) || !el.isConnected || el.offsetParent === null) continue;
            const rect = el.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) unique.add(el);
        }

        return [...unique];
    }

    function findDeleteOption() {
        const menuItems = document.querySelectorAll('div[role="menuitem"]');

        for (const item of menuItems) {
            if (item.offsetParent === null) continue;
            for (const span of item.querySelectorAll('span')) {
                const text = span.textContent.trim();
                if (text === 'Delete Your Activity' || text === 'Delete') return item;
            }
        }

        for (const el of document.querySelectorAll('[role="menuitem"] *')) {
            const text = el.textContent.trim();
            if ((text === 'Delete Your Activity' || text === 'Delete') && el.offsetParent !== null) {
                return el.closest('[role="menuitem"]');
            }
        }

        return null;
    }

    async function clickDeleteOption() {
        const option = await waitFor(findDeleteOption, CONFIG.MENU_TIMEOUT);
        if (!option) return false;
        option.click();
        return true;
    }

    async function clickConfirmButton() {
        await sleep(CONFIG.CONFIRM_WAIT_TIME);

        const allButtons = document.querySelectorAll('button, div[role="button"]');
        for (const btn of allButtons) {
            if (!btn.offsetParent) continue;
            const btnText = btn.textContent.trim().toLowerCase();
            if (btnText === 'delete' || btnText === 'confirm') {
                const rect = btn.getBoundingClientRect();
                if (rect.width > 50 && rect.height > 30) {
                    btn.click();
                    return true;
                }
            }
        }

        const primaryButtons = document.querySelectorAll('[data-testid="confirmationSheetConfirmButton"]');
        for (const btn of primaryButtons) {
            if (btn.offsetParent) {
                btn.click();
                return true;
            }
        }

        document.activeElement?.blur();
        await sleep(100);
        const enterEvent = new KeyboardEvent('keydown', {
            key: 'Enter',
            code: 'Enter',
            keyCode: 13,
            which: 13,
            bubbles: true,
            cancelable: true
        });
        document.dispatchEvent(enterEvent);

        return false;
    }

    async function dismissPopups() {
        const target = document.activeElement || document.body;
        target.dispatchEvent(new KeyboardEvent('keydown', {
            key: 'Escape',
            code: 'Escape',
            keyCode: 27,
            which: 27,
            bubbles: true,
            cancelable: true
        }));
        document.body.click();
        await sleep(500);
    }

    async function processActivityItem(button) {
        try {
            if (!button.isConnected) {
                return false;
            }

            button.scrollIntoView({ behavior: 'smooth', block: 'center' });
            await sleep(500);
            button.click();
            await sleep(CONFIG.MENU_WAIT_TIME);

            const deleteClicked = await clickDeleteOption();
            if (!deleteClicked) {
                console.log('No delete option on this item, skipping it');
                skip(button);
                await dismissPopups();
                return false;
            }

            await clickConfirmButton();

            const gone = await waitFor(
                () => !button.isConnected || button.offsetParent === null,
                CONFIG.VERIFY_TIMEOUT,
                200
            );
            if (!gone) {
                console.log('Item is still on the page after confirming, skipping it');
                skip(button);
                await dismissPopups();
                return false;
            }

            deletedCount++;
            console.log(`Deleted ${deletedCount} item(s)`);

            await sleep(CONFIG.INTERVAL_BETWEEN_DELETES);

            document.body.click();
            await sleep(300);

            return true;

        } catch (error) {
            console.error('Error processing item:', error);
            skip(button);
            await dismissPopups();
            return false;
        }
    }

    console.log('Starting deletion process...');
    await sleep(1000);

    while (!shouldStop && emptyScrollCount < CONFIG.MAX_EMPTY_SCROLLS) {
        const buttons = findThreeDotButtons();

        if (buttons.length === 0) {
            const oldScroll = window.scrollY;
            window.scrollBy({
                top: CONFIG.SCROLL_AMOUNT,
                behavior: 'smooth'
            });
            await sleep(CONFIG.SCROLL_WAIT_TIME);

            if (Math.abs(window.scrollY - oldScroll) < 100) {
                emptyScrollCount++;
                console.log(`No new items and the page did not scroll (${emptyScrollCount}/${CONFIG.MAX_EMPTY_SCROLLS})`);

                if (emptyScrollCount >= CONFIG.MAX_EMPTY_SCROLLS) {
                    console.log('Reached end of activity log');
                    break;
                }
            } else {
                emptyScrollCount = 0;
            }
            continue;
        }

        console.log(`Found ${buttons.length} activity items`);

        const batchSize = Math.min(CONFIG.PROCESS_BATCH_SIZE, buttons.length);
        let processedCount = 0;

        for (let i = 0; i < batchSize && !shouldStop; i++) {
            const button = buttons[i];
            if (await processActivityItem(button)) {
                processedCount++;
            }
            if (i < batchSize - 1) {
                await sleep(500);
            }
        }

        if (processedCount > 0) {
            emptyScrollCount = 0;
        }

        window.scrollBy({ top: 200, behavior: 'smooth' });
        await sleep(1000);
    }

    console.log(`\nScript finished!`);
    console.log(`Total deleted: ${deletedCount} items`);
    if (skippedCount > 0) {
        console.log(`Skipped: ${skippedCount} items with no delete option, or that did not go away`);
    }

    if (shouldStop) {
        console.log('Script stopped by user');
    } else if (deletedCount === 0) {
        console.log('Nothing was deleted. Check that this page lists items with a three-dot menu and that Facebook is set to English.');
    } else if (emptyScrollCount >= CONFIG.MAX_EMPTY_SCROLLS) {
        console.log('No more items found');
    }
})();
```

## How to use

1. On a desktop browser, sign in to Facebook, click your profile picture, then choose Settings &
   privacy and Activity log.
2. Pick a category that lists items with a three-dot menu, for example your comments or your group
   posts and comments. The exact category names change from time to time.
3. Open DevTools with `F12` or `Ctrl+Shift+I` (`Cmd+Option+I` on Mac).
4. Switch to the Console tab.
5. Paste the script and press `Enter`. If the browser refuses the paste, type `allow pasting`, press
   `Enter`, and paste again.
6. Watch the console. It prints a running total after each deletion, and it will scroll
   automatically when it runs out of visible items.
7. To stop it, type `stopScript()` in the console and press `Enter`.

## Usage notes

- Keep the Facebook tab active and visible while the script runs. Background tabs get throttled and
  clicks are more likely to miss.
- The script works on any activity log page that uses the three-dot menu and the "Delete Your
  Activity" or "Delete" option.
- An item is only counted once it has left the page. If an item has no delete option, or is still
  listed after confirming, the script logs it, skips it for the rest of the run, and moves on to the
  next one. Running the script again tries those items once more.
- If Facebook keeps deleted items on the page until it is refreshed, they will be reported as
  skipped. Refresh the page and check before assuming the deletions failed.
- It scrolls and loads more items on its own, and stops when it reaches the bottom of the page or
  after five consecutive scrolls where the page did not move and no items appeared.
- If Facebook changes its HTML, the selectors in `findThreeDotButtons` will need updating. The
  three-dot button is found by its "Action options" label, with fallbacks that look for any button
  that opens a menu inside the main content area.
- Each item takes about 3 seconds, mostly from the fixed waits for scrolling, the menu, and the
  confirmation dialog. A thousand items takes close to an hour.

## Configuration tips

The settings worth changing are `INTERVAL_BETWEEN_DELETES`, `SCROLL_AMOUNT`, and
`PROCESS_BATCH_SIZE`. Lowering the interval makes it more likely that Facebook flags the account,
and it saves very little time, because most of each item's 3 seconds is fixed waiting that this
setting does not touch. If deletions start failing, the menu stops opening, or you hit a CAPTCHA,
raise the interval and try again. Keep `PROCESS_BATCH_SIZE` at 1 unless you have a good reason to
change it; batching more items per loop tends to cause missed clicks.

If the console keeps reporting "No delete option on this item" for items that do have one, raise
`MENU_TIMEOUT`. If it reports "still on the page" but the items are gone after a refresh, raise
`VERIFY_TIMEOUT`. If the confirmation dialog is being missed, raise `CONFIRM_WAIT_TIME`.
`MAX_EMPTY_SCROLLS` controls when the script decides it has reached the end, so raise it if your log
has long gaps between items or loads slowly.

## Important

This script is for educational purposes and personal use only. Only run it on your own Facebook
account. Facebook may detect automated activity and temporarily restrict the account, so use it
responsibly and at your own risk.
