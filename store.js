export const STATUSES = ["todo", "doing", "done"];
export const PRIORITIES = ["high", "medium", "low"];

export function createTask({ title, priority = "medium", status = "todo", due = "", tag = "General", id }) {
  const cleanTitle = String(title || "").trim();
  if (!cleanTitle) throw new Error("Task title cannot be empty.");
  return {
    id: id || `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: cleanTitle,
    priority: PRIORITIES.includes(priority) ? priority : "medium",
    status: STATUSES.includes(status) ? status : "todo",
    due: due || "",
    tag: String(tag || "General").trim() || "General",
    createdAt: new Date().toISOString(),
  };
}

export function moveTask(tasks, id, nextStatus) {
  if (!STATUSES.includes(nextStatus)) return tasks;
  return tasks.map((t) => (t.id === id ? { ...t, status: nextStatus } : t));
}

export function removeTask(tasks, id) {
  return tasks.filter((t) => t.id !== id);
}

export function isOverdue(task, todayIso) {
  if (!task.due || task.status === "done") return false;
  const ref = todayIso || new Date().toISOString().slice(0, 10);
  return task.due < ref;
}

export function filterTasks(tasks, { query = "", priority = "all", tag = "all" } = {}) {
  const q = query.trim().toLowerCase();
  return tasks.filter((t) => {
    if (priority !== "all" && t.priority !== priority) return false;
    if (tag !== "all" && t.tag.toLowerCase() !== tag.toLowerCase()) return false;
    if (q && !`${t.title} ${t.tag}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

export function computeTaskStats(tasks, todayIso) {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "done").length;
  const doing = tasks.filter((t) => t.status === "doing").length;
  const overdue = tasks.filter((t) => isOverdue(t, todayIso)).length;
  const completionPct = total > 0 ? Math.round((done / total) * 100) : 0;
  return { total, todo: total - done - doing, doing, done, overdue, completionPct };
}
