<div align="center">

<img src="public/icon-192.png" alt="Typolearn logo" width="96" />

# Typolearn

**Type faster. Learn more.**

A typing trainer built on real books, real code, AI prompts and shell commands,<br />
so every passage you practise teaches you something.

[![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg)](LICENSE)
[![CI](https://github.com/RayenMnif/typolearn/actions/workflows/ci.yml/badge.svg)](https://github.com/RayenMnif/typolearn/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![No backend](https://img.shields.io/badge/backend-none-success)

<img src="docs/screenshots/today.png" alt="Typolearn home screen" width="820" />

</div>

---

## Table of contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Privacy](#privacy)
- [Contributing](#contributing)
- [License](#license)

## Features

| | |
|---|---|
| 📚 **Real content** | 50 public-domain books (Austen, Doyle, Hugo, Cervantes, Goethe, Kafka, al-Mutanabbi…), random-word sprints, 50 classic algorithms in 7 languages, 50 AI prompts and 50 Linux & Bash exercises. |
| 🖐️ **Typing Academy** | A 25-lesson touch-typing course: hand placement, each finger, each row, then words, sentences and speed, with animated on-screen hands. |
| 🎯 **Smart drills** | Drills generated from the keys you actually miss, plus per-finger mastery tracking and a Shadow Mode. |
| 📈 **Adaptive difficulty** | Each category levels up (beginner → expert) as you get faster and more accurate. |
| 📊 **Progress** | Speed over time, a heatmap of missed keys, personal bests, streaks and daily goals. |
| ⌨️ **Keyboard layouts** | QWERTY (US), AZERTY (FR), QWERTZ (DE) and Arabic (101). |
| 🌍 **Multilingual UI** | English, French, Arabic (RTL), Spanish and German. |
| 🎨 **Themes** | Midnight, Paper, Minimal, Sepia, Forest, Dusk, Terminal and High contrast. |
| 📴 **Works offline** | Installable PWA with a service worker; no connection needed after the first load. |
| 🔒 **Private** | No backend, no accounts, no tracking. Everything stays in your browser. |

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/typing.png" alt="Typing a book passage" /><p align="center"><b>Focus mode</b>: live WPM, accuracy and the next key</p></td>
    <td width="50%"><img src="docs/screenshots/academy.png" alt="Typing Academy" /><p align="center"><b>Academy</b>: lessons with guiding hands</p></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/library-code.png" alt="Code library" /><p align="center"><b>Library</b>: algorithms grouped into learning paths</p></td>
    <td width="50%"><img src="docs/screenshots/settings.png" alt="Settings" /><p align="center"><b>Settings</b>: themes, caret, sounds and more</p></td>
  </tr>
</table>

## Getting started

You need [Node.js](https://nodejs.org/) 22 or newer.

```sh
git clone https://github.com/RayenMnif/typolearn.git
cd typolearn
npm install
npm run dev
```

Then open <http://localhost:5173>.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server with hot reload |
| `npm test` | Run the unit tests (Node's built-in test runner) |
| `npm run build` | Type-check and build the static site into `dist/` |
| `npm run preview` | Serve the production build locally |

The build is a static site: deploy `dist/` to any static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages…).

## Project structure

```
src/
├── engine/    Typing session logic: keystrokes, graphemes, scoring
├── content/   Books, words, code, prompts, Linux exercises, Academy lessons, keyboard layouts
├── stats/     Local storage, levels, personal bests, streaks, analysis
└── ui/        React components, themes, i18n (ui/lang/), on-screen hands
public/        Icons, PWA manifest, Open Graph image
```

## Privacy

Typolearn has no server. Your settings, history and progress are saved in your browser's `localStorage` and never leave your device. Clearing site data resets everything.

## Contributing

Contributions are welcome: new books or exercises, translations, keyboard layouts, bug fixes. Read [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

## License

[MIT](LICENSE) © Rayen Mnif. Book passages come from public-domain works (mostly via [Project Gutenberg](https://www.gutenberg.org/)).
