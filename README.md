# KeyTab

A Chrome/Brave extension for fully customizable keyboard shortcuts for tab management. Unlike other shortcut extensions, KeyTab allows **any key combination** — including Alt+Tab, Alt+Shift+Tab, Ctrl+Shift+anything, and more.

## Features

- **Any key combination** — No restrictions on which keys you can bind. Use Alt+Tab, Ctrl+Shift+Q, or whatever you prefer.
- **12 tab actions** — Close, open, switch, move, duplicate, pin, mute tabs and more.
- **Visual shortcut recorder** — Click record, press your keys, done. No manual typing of key names.
- **Conflict detection** — Warns you if a key combination is already in use by another action.
- **Per-shortcut toggle** — Enable or disable individual shortcuts without removing them.
- **Global shortcuts** — Optional Chrome-native global shortcuts that work even on `chrome://` pages.
- **Instant updates** — Shortcuts take effect immediately, no page reload required after configuration.
- **Works in iframes** — Shortcuts are captured in all frames, not just the top-level page.

## Available Actions

| Action | Description |
|--------|-------------|
| Close Current Tab | Closes the active tab |
| Open New Tab | Opens a new empty tab |
| Next Tab | Switches to the next tab (wraps around) |
| Previous Tab | Switches to the previous tab (wraps around) |
| Reopen Last Closed Tab | Restores the most recently closed tab |
| Duplicate Current Tab | Creates a copy of the active tab |
| Pin/Unpin Tab | Toggles the pin state of the active tab |
| Move Tab Left | Moves the active tab one position to the left |
| Move Tab Right | Moves the active tab one position to the right |
| Go to First Tab | Switches to the leftmost tab |
| Go to Last Tab | Switches to the rightmost tab |
| Toggle Mute Tab | Mutes or unmutes the active tab's audio |

## Installation

### From source (Developer Mode)

1. Clone or download this repository:
   ```bash
   git clone https://github.com/babafish12/KeyTab.git
   ```
2. Open `chrome://extensions/` in Chrome or Brave
3. Enable **Developer mode** (toggle in the top right)
4. Click **Load unpacked**
5. Select the `KeyTab` folder
6. The KeyTab icon appears in your toolbar

## Usage

### Configuring Shortcuts

1. Click the **KeyTab icon** in your browser toolbar
2. You'll see a list of all available actions
3. Click the **record button** (⌨) next to any action
4. **Press your desired key combination** — the extension captures exactly what you press
5. The shortcut is saved instantly and works on all web pages

### Managing Shortcuts

- **Change a shortcut** — Click the refresh button (↻) next to an existing shortcut and press new keys
- **Remove a shortcut** — Click the ✕ button to clear it
- **Disable/Enable** — Use the toggle switch to temporarily disable a shortcut without removing it

### Global Shortcuts (for chrome:// pages)

Custom shortcuts configured in the popup work on all regular web pages. For shortcuts that also need to work on Chrome internal pages (`chrome://newtab`, `chrome://settings`, etc.):

1. Click the **"global shortcuts"** link at the bottom of the KeyTab popup
2. This opens Chrome's built-in shortcut configuration at `chrome://extensions/shortcuts`
3. Set shortcuts for the 4 global actions (Next Tab, Previous Tab, Close Tab, New Tab)

> **Note:** Chrome's built-in shortcut system has restrictions on which key combinations are allowed (e.g., Tab key is not supported there). For unrestricted key combinations, use the popup recorder — those shortcuts work on all regular web pages.

## How It Works

KeyTab uses two complementary approaches:

1. **Content Script** — Injected into every web page, captures keyboard events in the capture phase (highest priority), matches against your configured shortcuts, and sends the action to the background service worker. This approach supports any key combination but only works on regular web pages.

2. **Chrome Commands API** — Registers a few essential actions as Chrome-native commands. These work everywhere including `chrome://` pages but are limited to key combinations that Chrome allows.

### Architecture

```
keytab/
├── manifest.json              # Extension configuration and command definitions
├── background/
│   └── service-worker.js      # Handles tab actions (chrome.tabs API)
├── content/
│   └── shortcuts.js           # Captures keyboard events on web pages
├── popup/
│   ├── popup.html             # Settings UI
│   ├── popup.css              # Dark theme styles
│   └── popup.js               # Shortcut recorder and list management
├── lib/
│   └── actions.js             # Action definitions and storage key
└── icons/
    ├── icon16.png
    ├── icon32.png
    ├── icon48.png
    └── icon128.png
```

### Permissions

| Permission | Reason |
|------------|--------|
| `tabs` | Query, create, close, move, duplicate, pin, and mute tabs |
| `storage` | Save shortcut configurations (synced across devices via `chrome.storage.sync`) |
| `sessions` | Restore recently closed tabs (`chrome.sessions.restore`) |
| `scripting` | Inject content script into tabs that were open before the extension was installed |
| `<all_urls>` | Content script needs to run on all web pages to capture keyboard events |

## Keyboard Behavior

- **Typing in input fields** — When you're typing in a text field, textarea, or content-editable element, only shortcuts with modifier keys (Ctrl, Alt, Meta) are intercepted. Plain letter/number keys pass through normally so you can type without interference.
- **Capture phase** — Shortcuts are captured before any page-level event handlers, ensuring they take priority over website shortcuts (e.g., YouTube's keyboard shortcuts).
- **Tab cycling** — Next/Previous tab actions wrap around: going next from the last tab takes you to the first tab, and vice versa.
- **Immediate propagation stop** — When a shortcut matches, the event is fully consumed (`preventDefault`, `stopPropagation`, `stopImmediatePropagation`) so the page doesn't react to it.

## Troubleshooting

**Shortcuts don't work on a page:**
- Refresh the page with F5. After installing or updating the extension, pages that were already open need a refresh for the content script to load.

**Shortcuts don't work on chrome:// pages:**
- This is a Chrome security restriction. Use the global shortcuts feature instead (see "Global Shortcuts" section above).

**A shortcut conflicts with a browser shortcut:**
- Chrome reserves some key combinations (e.g., Ctrl+T, Ctrl+W). If your custom shortcut doesn't fire, the browser may be consuming the event first. Try a different combination.

**A shortcut conflicts with the OS:**
- Some combinations like Alt+Tab are intercepted by your operating system's window manager before they reach the browser. On Linux, you can often reconfigure or disable these in your desktop environment's keyboard settings.

## Browser Compatibility

- Google Chrome (Manifest V3)
- Brave Browser
- Microsoft Edge
- Other Chromium-based browsers

## License

MIT
