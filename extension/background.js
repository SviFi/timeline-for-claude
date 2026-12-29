// Toolbar button: toggle the timeline in place on a claude.ai tab, or open claude.ai with the timeline showing.
chrome.action.onClicked.addListener(async (tab) => {
  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'timeline-toggle' });
    return;
  } catch (e) { /* not a claude.ai tab, or a page that was open while this add-on was updated and lost touch with it */ }
  await noted;
  if (await (await openTabs()).match(key(tab.id))) {   // a claude.ai page: reload it where it is, so the chat stays
    toOpen.add(tab.id);
    chrome.tabs.reload(tab.id);
  } else chrome.tabs.create({ url: 'https://claude.ai/chats#timeline' });
});

// Without the "tabs" permission this script cannot see a tab's address, so claude.ai pages report themselves (bridge.js).
// Only the tab's number is kept. It has to outlive an update of the add-on, but not a restart of the browser.
const openTabs = () => caches.open('claude-tabs');
const key = (id) => 'https://tab.invalid/' + id;
const toOpen = new Set();                  // tabs being reloaded to show the timeline
let noted = Promise.resolve();             // one note at a time, in order
const note = (fn) => { noted = noted.then(openTabs).then(fn).catch(() => {}); };
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  const id = sender.tab && sender.tab.id;
  if (id === undefined || !msg) return;
  if (msg.type === 'timeline-here') { note((c) => c.put(key(id), new Response(''))); reply({ open: toOpen.delete(id) }); }
  else if (msg.type === 'timeline-gone') note((c) => c.delete(key(id)));
});
chrome.runtime.onStartup.addListener(() => { noted = noted.then(() => caches.delete('claude-tabs')).catch(() => {}); });

// A copy loaded from a folder has no store update address in its manifest. Its toolbar icon gets a "LOC" badge,
// so it cannot be mistaken for the copy installed from the store. The store copy never shows it.
function markLocal() {
  const m = chrome.runtime.getManifest();
  if (m.update_url || chrome.runtime.id === 'fbcefannlmgfkandnminelaameocbkgh') return;   // never the Chrome Web Store copy
  chrome.action.setBadgeText({ text: 'LOC' });
  chrome.action.setBadgeBackgroundColor({ color: '#1f6feb' });
  if (chrome.action.setBadgeTextColor) chrome.action.setBadgeTextColor({ color: '#ffffff' });
  chrome.action.setTitle({ title: 'Timeline for Claude: LOCAL copy ' + m.version });
}
markLocal();
chrome.runtime.onInstalled.addListener(markLocal);
chrome.runtime.onStartup.addListener(markLocal);
