const KEYTAB_ACTIONS = [
  { id: 'close-tab', label: 'Close Current Tab', icon: '\u2715' },
  { id: 'new-tab', label: 'Open New Tab', icon: '+' },
  { id: 'next-tab', label: 'Next Tab', icon: '\u2192' },
  { id: 'prev-tab', label: 'Previous Tab', icon: '\u2190' },
  { id: 'reopen-tab', label: 'Reopen Last Closed Tab', icon: '\u21BA' },
  { id: 'duplicate-tab', label: 'Duplicate Current Tab', icon: '\u29C9' },
  { id: 'pin-tab', label: 'Pin/Unpin Tab', icon: '\uD83D\uDCCC' },
  { id: 'move-tab-left', label: 'Move Tab Left', icon: '\u21D0' },
  { id: 'move-tab-right', label: 'Move Tab Right', icon: '\u21D2' },
  { id: 'first-tab', label: 'Go to First Tab', icon: '\u21E4' },
  { id: 'last-tab', label: 'Go to Last Tab', icon: '\u21E5' },
  { id: 'mute-tab', label: 'Toggle Mute Tab', icon: '\uD83D\uDD07' }
];

const STORAGE_KEY = 'keytab_shortcuts';
