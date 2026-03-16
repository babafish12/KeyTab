// Inject content script into all existing tabs on install/update
chrome.runtime.onInstalled.addListener(async () => {
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    if (!tab.url || tab.url.startsWith('chrome') || tab.url.startsWith('about') || tab.url.startsWith('edge')) continue;
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id, allFrames: true },
        files: ['content/shortcuts.js']
      });
    } catch {}
  }
});

// Handle chrome.commands (works on chrome:// pages too)
chrome.commands.onCommand.addListener((command) => {
  executeAction(command);
});

// Handle messages from content script (works on web pages, any key combo)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'EXECUTE_ACTION') {
    executeAction(message.action).then(() => sendResponse({ ok: true }));
    return true;
  }
});

async function executeAction(command) {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const activeTab = tabs.find(t => t.active);
  const activeIndex = activeTab ? activeTab.index : 0;
  const tabCount = tabs.length;

  switch (command) {
    case 'close-tab':
      if (activeTab) await chrome.tabs.remove(activeTab.id);
      break;
    case 'new-tab':
      await chrome.tabs.create({});
      break;
    case 'next-tab': {
      const next = (activeIndex + 1) % tabCount;
      await chrome.tabs.update(tabs[next].id, { active: true });
      break;
    }
    case 'prev-tab': {
      const prev = (activeIndex - 1 + tabCount) % tabCount;
      await chrome.tabs.update(tabs[prev].id, { active: true });
      break;
    }
    case 'reopen-tab':
      try { await chrome.sessions.restore(); } catch {}
      break;
    case 'duplicate-tab':
      if (activeTab) await chrome.tabs.duplicate(activeTab.id);
      break;
    case 'pin-tab':
      if (activeTab) await chrome.tabs.update(activeTab.id, { pinned: !activeTab.pinned });
      break;
    case 'move-tab-left':
      if (activeTab) await chrome.tabs.move(activeTab.id, { index: Math.max(0, activeIndex - 1) });
      break;
    case 'move-tab-right':
      if (activeTab) await chrome.tabs.move(activeTab.id, { index: Math.min(tabCount - 1, activeIndex + 1) });
      break;
    case 'first-tab':
      if (tabs[0]) await chrome.tabs.update(tabs[0].id, { active: true });
      break;
    case 'last-tab':
      if (tabs[tabCount - 1]) await chrome.tabs.update(tabs[tabCount - 1].id, { active: true });
      break;
    case 'mute-tab':
      if (activeTab) {
        await chrome.tabs.update(activeTab.id, { muted: !(activeTab.mutedInfo?.muted) });
      }
      break;
  }
}
