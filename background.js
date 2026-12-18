chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg?.type !== "playing" || !sender.tab) return;
  chrome.tabs.query({}, (tabs) => {
    for (const t of tabs) {
      if (t.id === sender.tab.id) continue;
      chrome.tabs.sendMessage(t.id, { type: "release", site: msg.site }).catch(() => {});
    }
  });
});
