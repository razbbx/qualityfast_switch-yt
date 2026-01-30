# 🎬 YouTube Quality Hotkeys

**Instantly change YouTube video quality with keyboard shortcuts — no more clicking through menus!**

A lightweight Chrome Extension (Manifest V3) that lets you set video quality using hotkeys. Works on modern YouTube UI, handles SPA navigation, and requires zero external libraries.

---

## ⌨️ Hotkeys

| Shortcut | Quality |
|----------|---------|
| `Alt + 1` | 144p |
| `Alt + 2` | 240p |
| `Alt + 3` | 360p |
| `Alt + 4` | 480p |
| `Alt + 5` | 720p |
| `Alt + 6` | 1080p |
| `Alt + 7` | 1440p |
| `Alt + 8` | 4K |
| `Alt + 0` | Auto |
| `Ctrl + Shift + G` | Toggle 144p ↔ 1080p |

---

## 🚀 Installation

1. Download/clone this repo
2. Open Chrome → `chrome://extensions`
3. Enable **Developer mode** (top right)
4. Click **Load unpacked** → select the `yt-quality-hotkeys` folder
5. Go to YouTube and enjoy!

---

## ✨ Features

- ⚡ **Instant quality change** — uses YouTube's internal player API
- 🔄 **SPA-aware** — works when navigating between videos
- ⚙️ **Customizable hotkeys** — right-click extension → Options
- 🎯 **Smart fallback** — picks nearest available quality if requested isn't available
- 🛡️ **Safe** — won't crash on ads, live streams, or unavailable qualities
- 📦 **Zero dependencies** — pure vanilla JS

---

## 🛠️ Customization

1. Right-click the extension icon → **Options**
2. Click a box and press your desired key
3. Save & refresh YouTube

---

## 🐛 Troubleshooting

**Not working?**
- Reload extension in `chrome://extensions`
- Refresh the YouTube page
- Open F12 Console → filter `[YTQH]` to see logs

---

## 📁 Project Structure

```
yt-quality-hotkeys/
├── manifest.json         # Extension config (Manifest V3)
├── content_isolated.js   # Handles hotkeys & settings
├── content_main.js       # Interacts with YouTube Player API
├── options.html/js       # Settings UI
└── icons/                # Extension icons
```

---

## 📜 License

MIT — do whatever you want with it.

---

**Made with ☕ for fellow data-saver enthusiasts and 4K enjoyers alike.**
