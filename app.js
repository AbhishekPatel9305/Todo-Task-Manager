import { computeTaskStats, createTask, filterTasks, isOverdue, moveTask, removeTask } from "./store.js";

const STORAGE_KEY = "focusflow_tasks_v2";
const THEME_KEY = "focusflow_theme";
const COLUMNS = [
  { key: "todo", label: "To Do" },
  { key: "doing", label: "In Progress" },
  { key: "done", label: "Done" },
];

const DEFAULT_TASKS = [
  createTask({ id: "demo-1", title: "Review ML feature pipeline benchmarks", priority: "high", status: "doing", tag: "ML" }),
  createTask({ id: "demo-2", title: "Solve 3 dynamic programming problems", priority: "medium", status: "todo", tag: "DSA" }),
  createTask({ id: "demo-3", title: "Deploy updated portfolio & live stats", priority: "low", status: "done", tag: "Web" }),
];

let tasks = loadTasks();
let viewMode = "board";
let lastDeleted = null;
let toastTimer = null;

let timerSeconds = 25 * 60;
let timerInterval = null;

function loadTasks() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (Array.isArray(parsed)) return parsed;
  } catch { /* ignore */ }
  return structuredClone(DEFAULT_TASKS);
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function render() {
  const stats = computeTaskStats(tasks);
  document.getElementById("stTotal").textContent = stats.total;
  document.getElementById("stDoing").textContent = stats.doing;
  document.getElementById("stDone").textContent = stats.done;
  document.getElementById("stOverdue").textContent = stats.overdue;
  document.getElementById("stPct").textContent = `${stats.completionPct}%`;

  const visible = filterTasks(tasks, {
    query: document.getElementById("searchInput").value,
    priority: document.getElementById("filterPriority").value,
  });

  const board = document.getElementById("boardContainer");
  board.classList.toggle("list-mode", viewMode === "list");

  const cardHtml = (t) => {
    const over = isOverdue(t);
    return `<article class="task-card ${over ? "overdue" : ""}" data-id="${t.id}">
      <div class="task-title ${t.status === "done" ? "done" : ""}">${escapeHtml(t.title)}</div>
      <div class="meta">
        <span class="chip ${t.priority}">${t.priority}</span>
        <span class="chip">${escapeHtml(t.tag)}</span>
        ${t.due ? `<span class="chip">${over ? "Overdue · " : ""}${t.due}</span>` : ""}
      </div>
      <div class="task-actions">
        ${t.status !== "todo" ? `<button class="btn btn-sm" data-move="todo">To Do</button>` : ""}
        ${t.status !== "doing" ? `<button class="btn btn-sm" data-move="doing">Doing</button>` : ""}
        ${t.status !== "done" ? `<button class="btn btn-sm btn-primary" data-move="done">Done</button>` : ""}
        <button class="btn btn-sm danger" data-del="1">Delete</button>
      </div>
    </article>`;
  };

  if (viewMode === "list") {
    board.innerHTML = `<div class="col">${visible.length ? visible.map(cardHtml).join("") : `<p class="hint">No matching tasks.</p>`}</div>`;
    return;
  }

  board.innerHTML = COLUMNS.map((col) => {
    const colTasks = visible.filter((t) => t.status === col.key);
    return `<section class="col">
      <div class="col-head"><span>${col.label}</span><span>${colTasks.length}</span></div>
      ${colTasks.length ? colTasks.map(cardHtml).join("") : `<p class="hint">Empty</p>`}
    </section>`;
  }).join("");
}

function showToast(msg) {
  const el = document.getElementById("toast");
  document.getElementById("toastMsg").textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 4500);
}

document.getElementById("taskForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const titleEl = document.getElementById("titleInput");
  const title = titleEl.value.trim();
  if (!title) return;
  tasks.unshift(
    createTask({
      title,
      tag: document.getElementById("tagInput").value,
      priority: document.getElementById("priorityInput").value,
      due: document.getElementById("dueInput").value,
    })
  );
  titleEl.value = "";
  save();
  render();
});

document.getElementById("boardContainer").addEventListener("click", (e) => {
  const card = e.target.closest("[data-id]");
  if (!card) return;
  const id = card.dataset.id;
  if (e.target.dataset.move) {
    tasks = moveTask(tasks, id, e.target.dataset.move);
    save();
    render();
  } else if (e.target.dataset.del) {
    lastDeleted = tasks.find((t) => t.id === id) || null;
    tasks = removeTask(tasks, id);
    save();
    render();
    showToast("Task deleted.");
  }
});

document.getElementById("undoBtn").addEventListener("click", () => {
  if (!lastDeleted) return;
  tasks.unshift(lastDeleted);
  lastDeleted = null;
  document.getElementById("toast").hidden = true;
  save();
  render();
});

document.getElementById("searchInput").addEventListener("input", render);
document.getElementById("filterPriority").addEventListener("change", render);

document.getElementById("viewToggleBtn").addEventListener("click", (e) => {
  viewMode = viewMode === "board" ? "list" : "board";
  e.target.textContent = viewMode === "board" ? "List View" : "Board View";
  render();
});

document.getElementById("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "focusflow_tasks.json";
  a.click();
});

function formatTimer() {
  const m = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const s = String(timerSeconds % 60).padStart(2, "0");
  document.getElementById("timerDisplay").textContent = `${m}:${s}`;
}

document.getElementById("timerToggleBtn").addEventListener("click", (e) => {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    e.target.textContent = "Start";
    return;
  }
  e.target.textContent = "Pause";
  timerInterval = setInterval(() => {
    timerSeconds = Math.max(0, timerSeconds - 1);
    formatTimer();
    if (timerSeconds === 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      e.target.textContent = "Start";
      showToast("Focus session complete!");
    }
  }, 1000);
});

document.getElementById("timerResetBtn").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  timerSeconds = 25 * 60;
  document.getElementById("timerToggleBtn").textContent = "Start";
  formatTimer();
});

document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") {
    if (e.key === "Escape") e.target.blur();
    return;
  }
  if (e.key.toLowerCase() === "n") {
    e.preventDefault();
    document.getElementById("titleInput").focus();
  } else if (e.key === "/") {
    e.preventDefault();
    document.getElementById("searchInput").focus();
  } else if (e.key === "Escape") {
    document.getElementById("searchInput").value = "";
    document.getElementById("filterPriority").value = "all";
    render();
  }
});

const savedTheme = localStorage.getItem(THEME_KEY) || "dark";
document.documentElement.setAttribute("data-theme", savedTheme);
document.getElementById("themeBtn").textContent = savedTheme === "dark" ? "Light" : "Dark";
document.getElementById("themeBtn").addEventListener("click", (e) => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem(THEME_KEY, next);
  e.target.textContent = next === "dark" ? "Light" : "Dark";
});

formatTimer();
render();
