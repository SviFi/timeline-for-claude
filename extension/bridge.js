// Passes the toolbar-button click from the add-on to the timeline script running in the page.
chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === 'timeline-toggle') window.postMessage({ source: 'timeline-for-claude', type: 'toggle' }, location.origin);
});
