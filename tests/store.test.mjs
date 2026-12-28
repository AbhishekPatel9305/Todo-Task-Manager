import assert from "node:assert/strict";
import test from "node:test";
import { computeTaskStats, createTask, filterTasks, isOverdue, moveTask, removeTask } from "../store.js";

test("creates, moves, and removes tasks cleanly", () => {
  const t = createTask({ id: "1", title: "Ship feature", priority: "high", tag: "Code" });
  let list = [t];
  list = moveTask(list, "1", "doing");
  assert.equal(list[0].status, "doing");
  list = moveTask(list, "1", "done");
  assert.equal(list[0].status, "done");
  list = removeTask(list, "1");
  assert.equal(list.length, 0);
});

test("detects overdue tasks and filters accurately", () => {
  const a = createTask({ id: "a", title: "Fix bug", priority: "high", due: "2025-01-01", tag: "Work" });
  const b = createTask({ id: "b", title: "Read book", priority: "low", status: "done", due: "2025-01-01", tag: "Personal" });
  assert.equal(isOverdue(a, "2026-01-01"), true);
  assert.equal(isOverdue(b, "2026-01-01"), false);
  assert.equal(filterTasks([a, b], { query: "bug" }).length, 1);
  assert.equal(filterTasks([a, b], { priority: "low" }).length, 1);
  const stats = computeTaskStats([a, b], "2026-01-01");
  assert.equal(stats.overdue, 1);
  assert.equal(stats.completionPct, 50);
});
