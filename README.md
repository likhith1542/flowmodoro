# Flowmodoro

> Day 3 of [30 apps in 30 days](https://github.com/likhith1542)

A focus session manager for macOS and Windows. Built with Tauri + React.

![Flowmodoro](https://img.shields.io/badge/version-0.1.0-yellow) ![Tauri](https://img.shields.io/badge/tauri-v2-blue) ![React](https://img.shields.io/badge/react-18-61dafb)

## Features

- **Named sessions** — attach every focus block to a project and task
- **Focus notes** — write what you want to finish, shown mid-session as a reminder
- **Pomodoro timer** — configurable work/break durations, auto-start options
- **Mini floating timer** — always-on-top compact window while you work
- **Session history** — grouped by day with focus time totals
- **Stats & heatmap** — GitHub-style activity heatmap + per-project breakdown
- **Sound effects** — distinct audio cues for each phase transition
- **Local only** — all data stored on your machine, no accounts, no sync

## Download

Go to [Releases](../../releases) and download the latest `.dmg` for macOS.

> **Note:** Flowmodoro is self-signed. On first launch, right-click the app → Open → Open anyway.

## Stack

- [Tauri v2](https://tauri.app) — native desktop shell
- React 18 + TypeScript
- Zustand — state management
- Tailwind CSS
- Web Audio API — sound effects (no external files)

## Development

```bash
# Prerequisites: Rust, Node.js

npm install
npm run tauri dev
```

## Building

```bash
npm run tauri build
```

Output: `src-tauri/target/release/bundle/`

## Part of 30 Apps in 30 Days

| Day | App | Description |
|-----|-----|-------------|
| 1 | [Bloomer](https://github.com/likhith1542/bloomer) | macOS menu bar plant care reminders |
| 2 | [Streakr](https://github.com/likhith1542/streakr) | Habit tracker with streak engine |
| 3 | [Flowmodoro](https://github.com/likhith1542/flowmodoro) | Focus session manager |

---

Built by [Likhith](https://github.com/likhith1542)
