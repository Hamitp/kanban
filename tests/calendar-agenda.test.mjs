import assert from "node:assert/strict";
import test from "node:test";

const {
  getCalendarAgendaEntries,
  getUpcomingAgendaEntries,
} = await import(new URL("../app/calendarAgenda.ts", import.meta.url));

const stamp = "2026-07-01T09:00:00.000Z";

function task(id, dueDate, overrides = {}) {
  return {
    id,
    title: id,
    dueDate,
    createdAt: stamp,
    updatedAt: stamp,
    ...overrides,
  };
}

function workspace(id, overrides = {}) {
  return {
    id,
    name: id === "personal" ? "Kişisel" : "Şirket",
    color: id === "personal" ? "#6558c7" : "#2f8c6b",
    archived: false,
    createdAt: stamp,
    updatedAt: stamp,
    data: {
      projects: [
        { id: `${id}-project`, name: `${id} project`, archived: false },
        { id: `${id}-archived-project`, name: "Archived project", archived: true },
      ],
      boards: [
        {
          id: `${id}-board`,
          title: `${id} board`,
          projectId: `${id}-project`,
          archived: false,
          columns: [
            { id: "planned", role: "planned", taskIds: ["today", "last-day", "outside", "completed"] },
            { id: "done", role: "done", taskIds: ["legacy-done"] },
          ],
          tasks: {
            today: task(`${id}-today`, "2026-07-13", { id: "today", title: `${id} today` }),
            "last-day": task("last-day", "2026-07-19"),
            outside: task("outside", "2026-07-20"),
            completed: task("completed", "2026-07-14", { completedAt: "2026-07-12T09:00:00.000Z" }),
            "legacy-done": task("legacy-done", "2026-07-15"),
          },
        },
        {
          id: `${id}-archived-board`,
          title: "Archived board",
          projectId: `${id}-project`,
          archived: true,
          columns: [{ id: "planned", role: "planned", taskIds: ["hidden-task"] }],
          tasks: { "hidden-task": task("hidden-task", "2026-07-13") },
        },
        {
          id: `${id}-hidden-project-board`,
          title: "Hidden project board",
          projectId: `${id}-archived-project`,
          archived: false,
          columns: [{ id: "planned", role: "planned", taskIds: ["hidden-project-task"] }],
          tasks: { "hidden-project-task": task("hidden-project-task", "2026-07-13") },
        },
      ],
      calendarEvents: [],
    },
    ...overrides,
  };
}

function fixture() {
  return {
    version: 5,
    activeWorkspaceId: "personal",
    workspaces: [
      workspace("personal"),
      workspace("work"),
      workspace("archived", { archived: true }),
    ],
    calendarEvents: [
      { id: "late", title: "Late meeting", date: "2026-07-13", startTime: "14:00", type: "meeting", note: "" },
      { id: "early", title: "Early meeting", date: "2026-07-13", startTime: "09:00", type: "meeting", note: "" },
      { id: "independent", title: "Independent", date: "2026-07-16", type: "note", note: "" },
    ],
  };
}

test("shared calendar combines global events and unfinished task due dates from every active workspace", () => {
  const entries = getCalendarAgendaEntries(fixture());
  assert.equal(entries.some((entry) => entry.title === "completed"), false);
  assert.equal(entries.some((entry) => entry.title === "legacy-done"), false);
  assert.equal(entries.some((entry) => entry.title.includes("hidden")), false);
  assert.equal(entries.some((entry) => entry.title === "archived today"), false);
  assert.deepEqual(
    entries.filter((entry) => entry.date === "2026-07-13").map((entry) => entry.title),
    ["Early meeting", "Late meeting", "personal today", "work today"],
  );

  const workTask = entries.find((entry) => entry.kind === "task" && entry.title === "work today");
  assert.deepEqual(
    {
      workspaceId: workTask.workspaceId,
      workspaceName: workTask.workspaceName,
      projectName: workTask.projectName,
      boardTitle: workTask.boardTitle,
    },
    { workspaceId: "work", workspaceName: "Şirket", projectName: "work project", boardTitle: "work board" },
  );
});

test("next seven days includes today through day six and excludes day seven", () => {
  const entries = getUpcomingAgendaEntries(fixture(), {
    today: new Date(2026, 6, 13, 12),
    days: 7,
  });
  assert.equal(entries.some((entry) => entry.title === "personal today"), true);
  assert.equal(entries.some((entry) => entry.title === "last-day"), true);
  assert.equal(entries.some((entry) => entry.title === "outside"), false);
  assert.equal(entries.some((entry) => entry.title === "Independent"), true);
});

test("seven day window crosses month and year boundaries with local dates", () => {
  const store = {
    version: 5,
    activeWorkspaceId: "personal",
    workspaces: [],
    calendarEvents: [
      { id: "inside", title: "Inside", date: "2027-01-05", type: "planned", note: "" },
      { id: "outside", title: "Outside", date: "2027-01-06", type: "planned", note: "" },
    ],
  };
  assert.deepEqual(
    getUpcomingAgendaEntries(store, { today: new Date(2026, 11, 30, 23, 30), days: 7 }).map((entry) => entry.title),
    ["Inside"],
  );
});
