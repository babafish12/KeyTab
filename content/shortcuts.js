(function() {
  if (window.__keytab_loaded) return;
  window.__keytab_loaded = true;

  const STORAGE_KEY = 'keytab_shortcuts';
  let shortcuts = [];

  // Load shortcuts from storage
  chrome.storage.sync.get(STORAGE_KEY).then(result => {
    shortcuts = result[STORAGE_KEY] || [];
  });

  // Update when shortcuts change
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes[STORAGE_KEY]) {
      shortcuts = changes[STORAGE_KEY].newValue || [];
    }
  });

  // Listen for key presses
  document.addEventListener('keydown', (e) => {
    // Skip lone modifier keys
    if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;

    // In typing contexts, only intercept if modifier is pressed
    const tag = e.target.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable;
    if (isTyping && !e.ctrlKey && !e.altKey && !e.metaKey) return;

    // Find matching shortcut
    const match = shortcuts.find(s =>
      s.enabled &&
      s.key === e.key &&
      s.ctrlKey === e.ctrlKey &&
      s.altKey === e.altKey &&
      s.shiftKey === e.shiftKey &&
      s.metaKey === e.metaKey
    );

    if (!match) return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    try {
      chrome.runtime.sendMessage({ type: 'EXECUTE_ACTION', action: match.id });
    } catch {}
  }, true);
})();
