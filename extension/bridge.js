(() => {
// Passes the toolbar-button click from the add-on to the timeline script running in the page.
let ready = !!document.getElementById('claude-timeline-host');   // already there if this script joins a page later (background.js)
let waiting = false;                       // a click while the page is still loading is kept until the timeline is there
const tell = (type) => window.postMessage({ source: 'timeline-for-claude', type }, location.origin);
document.addEventListener('timeline-for-claude:ready', () => { ready = true; if (waiting) { waiting = false; tell('open'); } });
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (!msg || msg.type !== 'timeline-toggle') return;
  if (ready) tell('toggle'); else waiting = true;
  reply(true);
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
})();
