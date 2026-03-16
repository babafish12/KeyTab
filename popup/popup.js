// Toast
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => t.classList.add('hidden'), 2000);
}

// Global shortcuts link
document.getElementById('link-global').addEventListener('click', (e) => {
  e.preventDefault();
  chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
});

// State
let shortcuts = [];
let recordingIndex = -1;
let keyHandler = null;

// Load shortcuts
async function load() {
  const result = await chrome.storage.sync.get(STORAGE_KEY);
  const saved = result[STORAGE_KEY] || [];

  shortcuts = KEYTAB_ACTIONS.map(action => {
    const existing = saved.find(s => s.id === action.id);
    return existing || {
      id: action.id,
      key: null,
      ctrlKey: false, altKey: false, shiftKey: false, metaKey: false,
      enabled: true,
      displayString: ''
    };
  });

  render();
}

// Save shortcuts
async function save() {
  const toSave = shortcuts.filter(s => s.key !== null);
  await chrome.storage.sync.set({ [STORAGE_KEY]: toSave });
}

// Build display string
function keyString(e) {
  const parts = [];
  if (e.ctrlKey) parts.push('Ctrl');
  if (e.altKey) parts.push('Alt');
  if (e.shiftKey) parts.push('Shift');
  if (e.metaKey) parts.push('Super');

  let k = e.key;
  const map = { ' ': 'Space', 'ArrowUp': '\u2191', 'ArrowDown': '\u2193', 'ArrowLeft': '\u2190', 'ArrowRight': '\u2192', 'Backspace': '\u232B', 'Delete': 'Del', 'Enter': 'Enter', 'Tab': 'Tab' };
  k = map[k] || (k.length === 1 ? k.toUpperCase() : k);
  parts.push(k);
  return parts.join(' + ');
}

// Render list
function render() {
  const el = document.getElementById('shortcut-list');
  el.innerHTML = shortcuts.map((s, i) => {
    const action = KEYTAB_ACTIONS.find(a => a.id === s.id);
    const has = !!s.key;
    const isRecording = recordingIndex === i;

    return `<div class="shortcut-item ${!s.enabled ? 'disabled' : ''} ${isRecording ? 'recording' : ''}" data-i="${i}">
      <div class="shortcut-icon">${action.icon}</div>
      <div class="shortcut-info">
        <div class="shortcut-label">${action.label}</div>
      </div>
      <div class="shortcut-key ${has ? '' : 'empty'} ${isRecording ? 'recording' : ''}">${isRecording ? 'Press keys...' : (has ? s.displayString : 'Not set')}</div>
      <div class="shortcut-actions">
        <button class="btn-record ${isRecording ? 'recording' : ''}" data-i="${i}" title="${isRecording ? 'Cancel' : 'Record'}">${isRecording ? '\u2716' : (has ? '\u21BB' : '\u2328')}</button>
        ${has ? `<button class="btn-clear" data-i="${i}" title="Clear">\u2715</button>` : ''}
        <label class="toggle"><input type="checkbox" ${s.enabled ? 'checked' : ''} data-i="${i}"><span class="toggle-slider"></span></label>
      </div>
    </div>`;
  }).join('');

  // Record buttons
  el.querySelectorAll('.btn-record').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = parseInt(btn.dataset.i);
      if (recordingIndex === i) {
        stopRecording();
      } else {
        startRecording(i);
      }
    });
  });

  // Clear buttons
  el.querySelectorAll('.btn-clear').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = parseInt(btn.dataset.i);
      shortcuts[i].key = null;
      shortcuts[i].displayString = '';
      shortcuts[i].ctrlKey = false;
      shortcuts[i].altKey = false;
      shortcuts[i].shiftKey = false;
      shortcuts[i].metaKey = false;
      save();
      render();
      showToast('Shortcut cleared');
    });
  });

  // Toggles
  el.querySelectorAll('.toggle input').forEach(inp => {
    inp.addEventListener('change', () => {
      const i = parseInt(inp.dataset.i);
      shortcuts[i].enabled = inp.checked;
      save();
    });
  });
}

// Recording
function startRecording(index) {
  stopRecording();
  recordingIndex = index;
  render();

  keyHandler = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.key === 'Escape') { stopRecording(); return; }
    if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;

    // Check conflict
    const conflict = shortcuts.find((s, j) =>
      j !== index && s.key === e.key &&
      s.ctrlKey === e.ctrlKey && s.altKey === e.altKey &&
      s.shiftKey === e.shiftKey && s.metaKey === e.metaKey
    );
    if (conflict) {
      const a = KEYTAB_ACTIONS.find(x => x.id === conflict.id);
      showToast(`Already used by "${a.label}"`);
      stopRecording();
      return;
    }

    shortcuts[index].key = e.key;
    shortcuts[index].ctrlKey = e.ctrlKey;
    shortcuts[index].altKey = e.altKey;
    shortcuts[index].shiftKey = e.shiftKey;
    shortcuts[index].metaKey = e.metaKey;
    shortcuts[index].displayString = keyString(e);
    shortcuts[index].enabled = true;

    save();
    recordingIndex = -1;
    render();
    showToast('Shortcut saved');
  };

  document.addEventListener('keydown', keyHandler, true);
}

function stopRecording() {
  if (keyHandler) {
    document.removeEventListener('keydown', keyHandler, true);
    keyHandler = null;
  }
  recordingIndex = -1;
  render();
}

// Init
load();
