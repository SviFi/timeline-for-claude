// Toolbar button: toggle the timeline on a claude.ai tab, or open claude.ai with the timeline showing.
chrome.action.onClicked.addListener(async (tab) => {
  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'timeline-toggle' });
  } catch (e) {
    chrome.tabs.create({ url: 'https://claude.ai/chats#timeline' });   // not a claude.ai tab, or the page loaded before the add-on
  }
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
