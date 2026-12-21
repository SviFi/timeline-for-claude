// Toolbar button: toggle the timeline on a claude.ai tab, or open claude.ai with the timeline showing.
chrome.action.onClicked.addListener(async (tab) => {
  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'timeline-toggle' });
  } catch (e) {
    chrome.tabs.create({ url: 'https://claude.ai/chats#timeline' });   // not a claude.ai tab, or the page loaded before the add-on
  }
});
