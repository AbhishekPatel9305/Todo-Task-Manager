# FocusFlow — Kanban, Tasks & Pomodoro Productivity App

Clean, zero-dependency productivity web app combining a **Kanban board**, **List view**, priorities, due dates, overdue alerts, and a built-in **25-minute Pomodoro timer**.

## Features
- **Kanban & List Views:** Instant toggle with live status moves (`To Do → In Progress → Done`).
- **Priorities, Tags & Overdue Tracking:** Real-time stats bar and completion percentage.
- **Built-in Pomodoro Timer:** Start, pause, reset focus sessions right inside the header.
- **Undo Toast & Keyboard Shortcuts:** `N` to add, `/` to search, `Esc` to reset filters.
- **Persistence & Export:** Auto-saves to `localStorage` with one-click JSON export.
- **Dark / Light Theme** & automated Node.js unit tests via GitHub Actions.

## Run Locally / Tests

Open `index.html` in any browser.

```bash
node --test tests/store.test.mjs
```
