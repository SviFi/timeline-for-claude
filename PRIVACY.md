# Privacy

Timeline for Claude (unofficial) handles a small amount of website content locally in your browser, and never transmits, shares or sells any data.

- It runs only on `https://claude.ai/*`.
- **What it handles:** the list of your own threads on claude.ai (titles, project names, status, last activity, and the short status line of a session that is waiting for you). It reads this using the session you are already signed in with, only to display that list to you.
- That list is cached in the page's local storage in your own browser so it appears instantly. Your "Done" marks and panel settings are stored the same way.
- When you click its toolbar button, Chrome lets it see the address of that one tab and run in it (the `activeTab` and `scripting` permissions). It uses this only to check whether the tab is claude.ai and, if so, to show the timeline there without reloading the page. The address is not stored.
- Nothing is sent to the author or to any third party. There are no analytics, no tracking and no external requests.
- It never reads or stores the content of your messages.

To remove everything it has stored, remove the add-on and clear site data for claude.ai.

Questions: open an issue at https://github.com/SviFi/timeline-for-claude/issues
