// Passes the toolbar-button click from the add-on to the timeline script running in the page.
chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === 'timeline-toggle') window.postMessage({ source: 'timeline-for-claude', type: 'toggle' }, location.origin);
});

// A copy loaded from a folder has no store update address in its manifest. It tells the timeline script so,
// which then labels the panel "LOCAL" and runs in place of the store copy when both are installed.
if (!chrome.runtime.getManifest().update_url && chrome.runtime.id !== 'fbcefannlmgfkandnminelaameocbkgh') {   // never the Chrome Web Store copy
  document.addEventListener('timeline-for-claude:who', () => {
    document.dispatchEvent(new CustomEvent('timeline-for-claude:local', { detail: chrome.runtime.id }));
  });
}

// The timeline script runs in the page, where Chrome's own language is not visible; it asks here.
document.addEventListener('timeline-for-claude:which-language', () => {
  document.dispatchEvent(new CustomEvent('timeline-for-claude:language', { detail: chrome.i18n.getUILanguage() }));
});
