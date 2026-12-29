# Timeline for Claude (unofficial)

One strictly chronological list of every Claude thread you have, whatever project or section it lives in.

**[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/fbcefannlmgfkandnminelaameocbkgh)**

![The timeline panel open over claude.ai](docs/timeline.png)

## Why

On claude.ai, threads are spread over several places: plain chats, classic projects, the newer projects with their own threads, Cowork tasks and Code sessions. Pinned items sit apart from unpinned ones. The built-in lists each cover only part of that, so the thread you were in ten minutes ago can be hard to find again.

This browser add-on puts all of them in one list ordered by one rule only: last activity.

## What it does

- **One timeline.** Chats, classic projects, new-style projects and their threads, Cowork tasks and Code sessions, newest first.
- **Status at a glance.** Red: waiting for your input. Blue dot: a reply you have not opened. Spinner: working now. Green check: resolved thread.
- **What it is waiting for.** A waiting Cowork or Code session shows the reason on a second line.
- **Instant jump.** Click a row to switch threads inside the app, without a page reload. Ctrl+click opens a new tab.
- **Dock to side.** Keep the timeline open beside the page as a permanent navigator. Claude's page, dialogs and menus fit themselves into the space that is left.
- **Your width.** Drag the panel's left border, docked or not; double-click it to reset. Each state remembers its own width.
- **Done marks.** Mark a row done to clear it from your to-do counts. The mark lives only in your browser; nothing is sent and no tokens are used. It clears itself when the thread gets new activity.
- **Filters.** Needs you, Unread, Working, a text filter, and a switch to include scheduled runs.
- **Toolbar button.** Click the add-on's icon in the browser toolbar to toggle the panel. The page stays on the chat you are in. On any other site, it opens claude.ai with the timeline showing.
- **Keyboard.** Alt+T toggles the panel, arrow keys move, Enter opens, D marks done.
- **Languages.** English, Finnish, Swedish and Russian. It follows Chrome's own language, with English for all others.

![Docked beside the page](docs/docked.png)

## Install

**From the store.** Open [Timeline for Claude in the Chrome Web Store](https://chromewebstore.google.com/detail/fbcefannlmgfkandnminelaameocbkgh) and click **Add to Chrome**. Then open claude.ai: a "Timeline" tab appears on the right edge. Updates arrive automatically.

**From source.** To run the code in this repository, which can be a version ahead of the store:

1. Download this repository (Code → Download ZIP) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the `extension` folder.
4. Reload claude.ai.

A copy loaded this way marks itself with a "LOC" badge on its toolbar icon and a "LOCAL" label in the panel. If the store copy is installed as well, the local copy is the one that runs, once the store copy is at 0.7.2 or later.

Tested in Chrome. Other Chromium browsers (Edge, Brave, Vivaldi, Opera, Arc) should work the same way but are untested. It cannot run in the Claude desktop or mobile apps.

## How it works, and what it does not do

- It runs only on `https://claude.ai/*`. Its two permissions, `activeTab` and `scripting`, apply only to the tab where you click the toolbar button: they let the timeline open on a claude.ai page that was already open when the add-on was installed or updated, without reloading it.
- It reads the same thread lists the web app itself loads, using your existing signed-in session.
- It only reads. It never sends a message, changes a thread, or archives anything.
- Nothing leaves your browser: no analytics, no external requests. The list is cached in the page's local storage so it appears instantly. See [PRIVACY.md](PRIVACY.md).

## Please read before using

- **Unofficial.** This project is not affiliated with, endorsed by or supported by Anthropic. "Claude" is a trademark of Anthropic.
- **It can break at any time.** It depends on internal, undocumented parts of claude.ai. When Anthropic changes them, the add-on stops working until it is updated.
- **Check the terms yourself.** Anthropic's terms of service restrict automated access to its services. Whether a read-only interface add-on like this is acceptable is for you to judge, or to ask Anthropic. Use it at your own discretion.

The real fix is a built-in view like this in the official apps. If you want that too, tell Anthropic through the in-app feedback.

## Something wrong?

Open the panel, click **Diagnostics** in the footer and paste the copied text into a new issue. It contains counts and source status only, never titles or message content.

## Author

Made by Vitaly Stockman ([SviFi](https://www.svifi.com)), built with assistance from Claude.

## Licence

MIT. See [LICENSE](LICENSE).
