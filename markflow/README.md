# MarkFlow ✦

> A minimal, AI-powered Markdown notes app — built with vanilla HTML, CSS, and JavaScript.

![MarkFlow screenshot](https://via.placeholder.com/800x450/0e0e0f/c8a96e?text=MarkFlow+%E2%9C%A6)

## Features

- 📝 **Full Markdown support** — headings, bold, italic, code, tables, blockquotes, and more
- 👁 **Live preview** — toggle between edit and rendered view instantly
- ⚡ **AI Summaries** — summarize any note with a single click, powered by Claude (Anthropic API)
- 🔍 **Instant search** — filter notes as you type
- 💾 **Auto-save** — notes persist in localStorage, no backend required
- ⌨️ **Keyboard shortcuts** for power users
- 🎨 **Dark editorial design** — Playfair Display + JetBrains Mono typography

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/markflow.git
cd markflow
```

### 2. Open in browser

No build step required — just open `index.html` in your browser:

```bash
open index.html
# or on Windows:
start index.html
```

### 3. Set up AI Summaries (optional)

1. Get a free API key from [console.anthropic.com](https://console.anthropic.com)
2. Click the **⚡ AI Summary** button in the app
3. Paste your key when prompted — it's stored locally in your browser only

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+N` | New note |
| `Ctrl+P` | Toggle preview |
| `Ctrl+Enter` | AI Summary |
| `Ctrl+S` | Show save confirmation |
| `Tab` | Indent in editor |

## Tech Stack

| Layer | Tech |
|---|---|
| UI | Vanilla HTML5 + CSS3 |
| Logic | Vanilla JavaScript (ES2020) |
| Markdown | [marked.js](https://marked.js.org/) (CDN) |
| Storage | Browser `localStorage` |
| AI | [Anthropic Claude API](https://docs.anthropic.com) |

## Project Structure

```
markflow/
├── index.html        # App shell
├── css/
│   └── style.css     # All styles (CSS variables + dark theme)
├── js/
│   └── app.js        # App logic (notes, editor, AI, storage)
└── README.md
```

## Privacy

- All notes are stored **only in your browser** via `localStorage`
- Your Anthropic API key is stored **only in your browser** and never sent anywhere except directly to Anthropic's API
- No tracking, no server, no backend

## License

MIT — do whatever you want with it.

---

Made with ✦ using HTML, CSS, JS, and Claude.
