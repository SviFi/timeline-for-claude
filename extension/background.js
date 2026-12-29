// Toolbar button: toggle the timeline in place on a claude.ai tab, or open claude.ai with the timeline showing.
chrome.action.onClicked.addListener(async (tab) => {
  const toggle = () => chrome.tabs.sendMessage(tab.id, { type: 'timeline-toggle' });
  try { await toggle(); return; } catch (e) { /* nobody listens in that tab */ }
  // The click lets this add-on see and use this one tab (activeTab).
  if (!/^https:\/\/claude\.ai\/(?!(api|v1)\/)/.test(tab.url || '')) { chrome.tabs.create({ url: 'https://claude.ai/chats#timeline' }); return; }
  // A claude.ai page that was open before this add-on was installed or updated. Connect to it as it is, without a reload.
  const target = { tabId: tab.id };
  try {
    const [there] = await chrome.scripting.executeScript({ target, world: 'MAIN', func: () => !!document.getElementById('claude-timeline-host') });
    await chrome.scripting.executeScript({ target, files: ['bridge.js'] });
    if (!there.result) await chrome.scripting.executeScript({ target, world: 'MAIN', files: ['timeline.js'] });
    await toggle();
  } catch (e) { chrome.tabs.reload(tab.id); }   // last resort; the chat stays
});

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
