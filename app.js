const PROJECT_COLORS = {
  Algorithms: { accent: "bg-teal", dot: "bg-teal" },
  Distributed: { accent: "bg-purple", dot: "bg-purple" },
  OS: { accent: "bg-green", dot: "bg-green" },
  Capstone: { accent: "bg-orange", dot: "bg-orange" },
  Career: { accent: "bg-yellow", dot: "bg-yellow" },
  Personal: { accent: "bg-pink", dot: "bg-pink" },
};

const SECTION_DEFS = {
  overdue: { label: "OVERDUE", headerClass: "text-pink" },
  today: { label: "TODAY · 07 MAY 2026", headerClass: "text-teal" },
  tomorrow: { label: "TOMORROW · 08 MAY 2026", headerClass: "text-teal" },
  week: { label: "UPCOMING · THIS WEEK", headerClass: "text-teal" },
  inbox: { label: "UNSCHEDULED", headerClass: "text-teal" },
  done: { label: "RECENTLY COMPLETED", headerClass: "text-teal" },
};

let TASKS = [
  {
    id: "t0",
    name: "Submit lab report — Operating Systems",
    project: "OS",
    accent: "bg-pink",
    dot: "bg-green",
    tags: ["lab", "OS"],
    due: "Yesterday",
    dueClass: "text-pink",
    completed: false,
    groups: {
      today: "overdue",
      upcoming: "overdue",
      inbox: null,
      completed: null,
    },
    views: ["today", "upcoming"],
    projects: ["OS"],
    priority: "HIGH",
    notes: "Due before midnight. Upload PDF only.",
    subtasks: {
      done: 0,
      total: 2,
      items: ["Draft sections 1-3", "Final review & upload"],
    },
  },
  {
    id: "t1",
    name: "Finish CS-241 problem set 04",
    project: "Algorithms",
    accent: "bg-teal",
    dot: "bg-teal",
    tags: ["hard", "graded"],
    due: "Today · 23:59",
    dueClass: "text-teal",
    completed: false,
    groups: { today: "today", upcoming: "today", inbox: null, completed: null },
    views: ["today", "upcoming"],
    projects: ["Algorithms"],
    priority: "HIGH",
    notes: "Office hours moved to 4pm. Submit via Gradescope.",
    subtasks: {
      done: 2,
      total: 3,
      items: [
        "Dijkstra implementation",
        "Write proof for Q3",
        "Run test cases & submit",
      ],
    },
  },
  {
    id: "t2",
    name: "Read Chapter 7 — Distributed Systems",
    project: "Distributed",
    accent: "bg-purple",
    dot: "bg-purple",
    tags: ["reading"],
    due: "Today · 18:00",
    dueClass: "text-teal",
    completed: false,
    groups: { today: "today", upcoming: "today", inbox: null, completed: null },
    views: ["today", "upcoming"],
    projects: ["Distributed"],
    priority: "MEDIUM",
    notes: "Focus on consensus algorithms section.",
    subtasks: { done: 0, total: 0, items: [] },
  },
  {
    id: "t3",
    name: "Group meeting — Senior project sync",
    project: "Capstone",
    accent: "bg-orange",
    dot: "bg-orange",
    tags: ["meeting", "team"],
    due: "Today · 15:30",
    dueClass: "text-teal",
    completed: false,
    groups: { today: "today", upcoming: "today", inbox: null, completed: null },
    views: ["today", "upcoming"],
    projects: ["Capstone"],
    priority: "MEDIUM",
    notes: "Weekly sync with team.",
    subtasks: {
      done: 0,
      total: 2,
      items: ["Prepare agenda", "Update progress slides"],
    },
  },
  {
    id: "t4",
    name: "Drink water & 20 min walk",
    project: "Personal",
    accent: "bg-pink",
    dot: "bg-pink",
    tags: ["health", "daily"],
    due: "Today",
    dueClass: "text-teal",
    completed: true,
    groups: {
      today: "today",
      upcoming: "today",
      inbox: null,
      completed: "done",
    },
    views: ["today", "completed"],
    projects: ["Personal"],
    priority: "LOW",
    notes: "",
    subtasks: { done: 0, total: 0, items: [] },
  },
  {
    id: "t5",
    name: "Send internship follow-up email",
    project: "Career",
    accent: "bg-yellow",
    dot: "bg-yellow",
    tags: ["internship", "deadline"],
    due: "Tomorrow · 09:00",
    dueClass: "text-teal",
    completed: false,
    groups: { today: null, upcoming: "tomorrow", inbox: null, completed: null },
    views: ["upcoming"],
    projects: ["Career"],
    priority: "MEDIUM",
    notes: "Attach resume and transcript.",
    subtasks: {
      done: 0,
      total: 2,
      items: ["Update resume", "Draft short message"],
    },
  },
  {
    id: "t6",
    name: "Pay dorm electricity bill",
    project: "Personal",
    accent: "bg-pink",
    dot: "bg-pink",
    tags: ["bill"],
    due: "This week",
    dueClass: "",
    completed: false,
    groups: { today: null, upcoming: "week", inbox: null, completed: null },
    views: ["upcoming"],
    projects: ["Personal"],
    priority: "LOW",
    notes: "",
    subtasks: { done: 0, total: 0, items: [] },
  },
  {
    id: "t7",
    name: "Capture random idea for AI study app",
    project: "Personal",
    accent: "bg-pink",
    dot: "bg-pink",
    tags: ["idea"],
    due: "No date",
    dueClass: "",
    completed: false,
    groups: { today: null, upcoming: null, inbox: "inbox", completed: null },
    views: ["inbox"],
    projects: ["Personal"],
    priority: "LOW",
    notes: "Unscheduled idea from inbox.",
    subtasks: { done: 0, total: 0, items: [] },
  },
];

let currentNav = { type: "view", id: "today" };
let selectedTaskId = "t1";
let currentMode = "list";
let searchQuery = "";

// HELPERS

function $(selector, root = document) {
  return root.querySelector(selector);
}

function $all(selector, root = document) {
  return [...root.querySelectorAll(selector)];
}

function safeText(text) {
  const div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}

function nextTaskId() {
  const nums = TASKS.map((t) => Number(t.id.replace("t", ""))).filter(
    Number.isFinite,
  );
  return `t${nums.length ? Math.max(...nums) + 1 : 0}`;
}

function getSubtaskItems(task) {
  const items = task?.subtasks?.items || [];
  if (!items.length) return [];

  if (typeof items[0] === "object" && items[0] !== null && "text" in items[0]) {
    return items;
  }

  const done = task.subtasks.done || 0;
  return items.map((text, index) => ({ text, done: index < done }));
}

function setSubtaskItems(task, items) {
  task.subtasks = {
    items,
    done: items.filter((item) => item.done).length,
    total: items.length,
  };
}

function getSubtaskProgress(task) {
  const items = getSubtaskItems(task);
  return {
    items,
    done: items.filter((item) => item.done).length,
    total: items.length,
  };
}

function getProjectColor(project) {
  if (PROJECT_COLORS[project]) return PROJECT_COLORS[project];
  return { accent: "bg-teal", dot: "bg-teal" };
}

function normalizeTag(tag) {
  return tag.replace(/^#/, "").trim();
}

function allTags() {
  return [...new Set(TASKS.flatMap((task) => task.tags))].sort((a, b) =>
    a.localeCompare(b),
  );
}

function activeTasks() {
  return TASKS.filter((task) => !task.completed);
}

function completedTasks() {
  return TASKS.filter((task) => task.completed);
}

function applySearch(tasks) {
  const q = searchQuery.trim().toLowerCase();
  if (!q) return tasks;

  return tasks.filter((task) => {
    const haystack = [
      task.name,
      task.project,
      task.priority,
      task.due,
      task.notes,
      ...task.tags,
      ...getSubtaskItems(task).map((item) => item.text),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

function createTaskShell({
  name,
  project,
  tags,
  priority,
  due,
  notes,
  subtasks,
}) {
  const color = getProjectColor(project);
  const isOverdue =
    due.toLowerCase().includes("yesterday") ||
    due.toLowerCase().includes("overdue");
  const isTomorrow = due.toLowerCase().includes("tomorrow");
  const isNoDate = due.toLowerCase().includes("no date") || due.trim() === "";
  const isToday =
    !isOverdue &&
    !isTomorrow &&
    !isNoDate &&
    (due.toLowerCase().includes("today") || due.trim());

  let todayGroup = null;
  let upcomingGroup = null;
  let inboxGroup = null;
  let views = [];

  if (isOverdue) {
    todayGroup = "overdue";
    upcomingGroup = "overdue";
    views = ["today", "upcoming"];
  } else if (isNoDate) {
    inboxGroup = "inbox";
    views = ["inbox"];
    due = "No date";
  } else if (isTomorrow) {
    upcomingGroup = "tomorrow";
    views = ["upcoming"];
  } else if (isToday) {
    todayGroup = "today";
    upcomingGroup = "today";
    views = ["today", "upcoming"];
  } else {
    upcomingGroup = "week";
    views = ["upcoming"];
  }

  return {
    id: nextTaskId(),
    name: name.trim(),
    project,
    accent: color.accent,
    dot: color.dot,
    tags,
    due,
    dueClass: isOverdue
      ? "text-pink"
      : isToday || isTomorrow
        ? "text-teal"
        : "",
    completed: false,
    groups: {
      today: todayGroup,
      upcoming: upcomingGroup,
      inbox: inboxGroup,
      completed: null,
    },
    views,
    projects: [project],
    priority,
    notes,
    subtasks: {
      done: 0,
      total: subtasks.length,
      items: subtasks.map((text) => ({ text, done: false })),
    },
  };
}

function parseQuickTask(rawValue) {
  const tokens = rawValue.trim().split(/\s+/);
  const tags = [];
  let project = currentNav.type === "project" ? currentNav.id : "Personal";
  let priority = "MEDIUM";
  let due = currentNav.id === "inbox" ? "No date" : "Today";
  const nameParts = [];

  tokens.forEach((token) => {
    if (token.startsWith("#") && token.length > 1) {
      tags.push(normalizeTag(token));
    } else if (token.startsWith("@") && token.length > 1) {
      project = token.slice(1);
    } else if (token.startsWith("!")) {
      const level = token.replace(/!/g, "").toUpperCase();
      priority =
        level ||
        (token.length >= 3 ? "HIGH" : token.length === 2 ? "MEDIUM" : "LOW");
    } else if (token.toLowerCase().startsWith("due:")) {
      const value = token.slice(4).toLowerCase();
      if (value === "tomorrow") due = "Tomorrow · 09:00";
      else if (value === "today") due = "Today";
      else if (value === "none" || value === "inbox") due = "No date";
      else due = value.replace(/-/g, " ");
    } else {
      nameParts.push(token);
    }
  });

  if (currentNav.type === "tag" && !tags.includes(currentNav.id))
    tags.push(currentNav.id);

  return {
    name: nameParts.join(" ").trim(),
    project,
    tags: tags.length ? [...new Set(tags)] : ["task"],
    priority,
    due,
    notes: "",
    subtasks: [],
  };
}

// FILTER + SECTIONS

function filterTasks(nav) {
  let tasks = [];

  if (nav.type === "view") {
    if (nav.id === "today")
      tasks = TASKS.filter(
        (task) => task.views.includes("today") && !task.completed,
      );
    if (nav.id === "upcoming")
      tasks = TASKS.filter(
        (task) => task.views.includes("upcoming") && !task.completed,
      );
    if (nav.id === "inbox")
      tasks = TASKS.filter(
        (task) => task.views.includes("inbox") && !task.completed,
      );
    if (nav.id === "completed") tasks = TASKS.filter((task) => task.completed);
  }

  if (nav.type === "project") {
    tasks = TASKS.filter(
      (task) => task.projects.includes(nav.id) && !task.completed,
    );
  }

  if (nav.type === "tag") {
    tasks = TASKS.filter(
      (task) => task.tags.includes(nav.id) && !task.completed,
    );
  }

  return applySearch(tasks);
}

function getSections(nav, tasks) {
  if (currentMode !== "list") return [];

  if (nav.type === "view") {
    if (nav.id === "today") {
      return ["overdue", "today"]
        .map((key) => ({
          key,
          ...SECTION_DEFS[key],
          tasks: tasks.filter((task) => task.groups.today === key),
        }))
        .filter((section) => section.tasks.length);
    }

    if (nav.id === "upcoming") {
      return ["overdue", "today", "tomorrow", "week"]
        .map((key) => ({
          key,
          ...SECTION_DEFS[key],
          tasks: tasks.filter((task) => task.groups.upcoming === key),
        }))
        .filter((section) => section.tasks.length);
    }

    if (nav.id === "inbox")
      return [{ key: "inbox", ...SECTION_DEFS.inbox, tasks }];
    if (nav.id === "completed")
      return [{ key: "done", ...SECTION_DEFS.done, tasks }];
  }

  if (nav.type === "project" || nav.type === "tag") {
    return [
      {
        key: "filter",
        label:
          nav.type === "project"
            ? nav.id.toUpperCase()
            : `#${nav.id.toUpperCase()}`,
        headerClass: "text-teal",
        tasks,
      },
    ];
  }

  return [];
}

function getViewTitle() {
  if (currentNav.type === "view") return currentNav.id.toUpperCase();
  if (currentNav.type === "project") return currentNav.id.toUpperCase();
  return `#${currentNav.id.toUpperCase()}`;
}

function getStatsText() {
  const total = TASKS.length;
  const done = completedTasks().length;
  const weekTotal = TASKS.filter(
    (task) =>
      task.views.includes("today") ||
      task.views.includes("upcoming") ||
      task.completed,
  ).length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  if (currentNav.type === "view" && currentNav.id === "completed") {
    return `${done} archived · ${percent}% completed`;
  }

  return `${done}/${total} done · ${weekTotal}/${Math.max(weekTotal, 35)} this week`;
}

// RENDER TASKS

function renderTaskItem(task) {
  const { done, total } = getSubtaskProgress(task);
  const counter = total
    ? `<span class="task-subtasks-count">[${done}/${total}]</span>`
    : "";
  const checkIcon = task.completed
    ? '<i data-lucide="check" style="width: 12px; height: 12px; color: black"></i>'
    : "";

  return `
    <div class="task-row ${task.completed ? "completed" : ""} ${task.id === selectedTaskId ? "active-task" : ""}" data-task-id="${task.id}">
      <div class="task-checkbox ${task.completed ? "checked" : ""}">${checkIcon}</div>
      <div class="task-indicator ${task.accent}"></div>
      <span class="task-text">${safeText(task.name)}</span>
      <div class="task-meta">
        ${counter}
        ${task.tags.map((tag) => `<span class="tag" data-tag="${safeText(tag)}">#${safeText(tag)}</span>`).join("")}
        <div class="task-project-tag">
          <div class="project-dot ${task.dot}" style="width: 6px; height: 6px"></div>
          <span>${safeText(task.project)}</span>
        </div>
      </div>
      <span class="task-due ${task.dueClass}">${safeText(task.due)}</span>
    </div>
  `;
}

function renderListMode(tasks) {
  const sections = getSections(currentNav, tasks);

  if (!sections.length) {
    return `<div class="empty-state">No tasks here.</div>`;
  }

  return sections
    .map(
      (section) => `
      <section class="task-section">
        <div class="section-header">
          <h2 class="section-name ${section.headerClass}">${section.label}</h2>
          <span class="section-info">[${String(section.tasks.length).padStart(2, "0")}]</span>
        </div>
        <div class="task-list">
          ${section.tasks.map(renderTaskItem).join("")}
        </div>
      </section>
    `,
    )
    .join("");
}

function renderBoardMode(tasks) {
  const columns = [
    { key: "HIGH", label: "!!! HIGH" },
    { key: "MEDIUM", label: "!! MED" },
    { key: "LOW", label: "! LOW" },
  ];

  return `
    <div class="board-view">
      ${columns
        .map((column) => {
          const list = tasks.filter((task) => task.priority === column.key);
          return `
            <section class="board-column">
              <div class="section-header">
                <h2 class="section-name ${column.key === "HIGH" ? "text-pink" : "text-teal"}">${column.label}</h2>
                <span class="section-info">[${String(list.length).padStart(2, "0")}]</span>
              </div>
              <div class="task-list">${list.map(renderTaskItem).join("") || `<div class="mini-empty">Empty</div>`}</div>
            </section>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderCalMode(tasks) {
  const columns = [
    {
      label: "OVERDUE",
      matcher: (task) =>
        task.groups.today === "overdue" || task.groups.upcoming === "overdue",
    },
    {
      label: "TODAY",
      matcher: (task) =>
        task.groups.today === "today" || task.groups.upcoming === "today",
    },
    {
      label: "TOMORROW",
      matcher: (task) => task.groups.upcoming === "tomorrow",
    },
    { label: "THIS WEEK", matcher: (task) => task.groups.upcoming === "week" },
    { label: "NO DATE", matcher: (task) => task.groups.inbox === "inbox" },
  ];

  return `
    <div class="calendar-view">
      ${columns
        .map((column) => {
          const list = tasks.filter(column.matcher);
          return `
            <section class="cal-column">
              <h2 class="section-name ${column.label === "OVERDUE" ? "text-pink" : "text-teal"}">${column.label}</h2>
              ${list.map(renderTaskItem).join("") || `<div class="mini-empty">No task</div>`}
            </section>
          `;
        })
        .join("")}
    </div>
  `;
}

function ensureTaskListContainer() {
  const main = $(".main-content");
  let container = $(".task-list-container", main);
  if (container) return container;

  container = document.createElement("div");
  container.className = "task-list-container";

  const addTask = $(".add-task-container", main);
  const bottomProgress = $(".bottom-progress-section", main);

  $all(".task-section", main).forEach((section) => section.remove());

  if (bottomProgress) main.insertBefore(container, bottomProgress);
  else if (addTask) addTask.after(container);
  else main.appendChild(container);

  return container;
}

function renderMenu() {
  const container = ensureTaskListContainer();
  const tasks = filterTasks(currentNav);

  const title = $(".view-title");
  const stats = $(".view-stats");
  if (title)
    title.innerHTML = `<span class="title-caret">&gt;</span> ${getViewTitle()}`;
  if (stats) stats.textContent = getStatsText();

  if (currentMode === "board") container.innerHTML = renderBoardMode(tasks);
  else if (currentMode === "cal") container.innerHTML = renderCalMode(tasks);
  else container.innerHTML = renderListMode(tasks);

  bindTaskRows(container);
  keepSelectionVisible(tasks);
  updateNavCounts();
  updateSidebarTags();
  updateProgress();
  if (window.lucide) lucide.createIcons();
}

function bindTaskRows(container) {
  $all(".task-row", container).forEach((row) => {
    row.addEventListener("click", (event) => {
      if (event.target.closest(".task-checkbox")) return;
      const task = TASKS.find((item) => item.id === row.dataset.taskId);
      if (!task) return;
      selectedTaskId = task.id;
      updateTaskDetail(task);
      renderMenu();
    });

    const checkbox = $(".task-checkbox", row);
    if (checkbox) {
      checkbox.addEventListener("click", (event) => {
        event.stopPropagation();
        completeTask(row.dataset.taskId);
      });
    }
  });
}

function keepSelectionVisible(tasks) {
  if (selectedTaskId && tasks.some((task) => task.id === selectedTaskId))
    return;
  selectedTaskId = tasks[0]?.id || TASKS[0]?.id || null;
  updateTaskDetail(TASKS.find((task) => task.id === selectedTaskId));
}

// DETAIL SIDEBAR

function updateTaskDetail(task) {
  const sidebar = $(".detail-sidebar");
  if (!sidebar) return;

  if (!task) {
    $(".detail-id", sidebar).textContent = "Task / EMPTY";
    $(".detail-title", sidebar).textContent = "No task selected";
    return;
  }

  const { done, total, items } = getSubtaskProgress(task);

  $(".detail-id", sidebar).textContent = `Task / ${task.id.toUpperCase()}`;
  $(".detail-title", sidebar).textContent = task.name;

  const fieldValues = $all(".detail-fields .field-value", sidebar);
  const status = fieldValues[0];
  const project = fieldValues[1];
  const due = fieldValues[2];
  const priority = $(".detail-field:nth-child(4) span:last-child", sidebar);
  const tagContainer = $(".detail-field .tags-container", sidebar);

  if (status) {
    const dot = $(".status-dot", status);
    const text = $(".status-text", status);
    if (dot) dot.style.backgroundColor = task.completed ? "#87e8de" : "white";
    if (text) text.textContent = task.completed ? "DONE" : "ACTIVE";
  }

  if (project) {
    const dot = $(".project-dot", project);
    const text = $("span", project);
    if (dot) dot.className = `project-dot ${task.dot}`;
    if (text) text.textContent = task.project;
  }

  if (due) due.textContent = task.due;

  if (priority) {
    priority.textContent =
      task.priority === "HIGH"
        ? "!!! HIGH"
        : task.priority === "MEDIUM"
          ? "!! MED"
          : "! LOW";
    priority.className =
      task.priority === "HIGH" ? "priority-high" : "field-value";
  }

  if (tagContainer) {
    tagContainer.innerHTML = task.tags
      .map((tag) => `<span class="tag">#${safeText(tag)}</span>`)
      .join("");
  }

  const subtaskTitle = $(".subtasks-title", sidebar);
  const subtaskFill = $(".subtasks-progress-fill", sidebar);
  const subtaskList = $(".subtask-list", sidebar);
  const noteBox = $(".notes-content", sidebar);
  const completeLabel = $(".action-btn:first-child .action-label", sidebar);

  if (subtaskTitle) subtaskTitle.textContent = `Subtasks [${done}/${total}]`;
  if (subtaskFill)
    subtaskFill.style.width = `${total ? Math.round((done / total) * 100) : 0}%`;
  if (noteBox) noteBox.textContent = task.notes || "No notes yet.";
  if (completeLabel)
    completeLabel.textContent = task.completed ? "Undo" : "Complete";

  if (subtaskList) {
    subtaskList.innerHTML = `
      ${items
        .map(
          (item, index) => `
          <li class="subtask-item ${item.done ? "completed" : ""}" data-subtask-index="${index}">
            <div class="subtask-checkbox ${item.done ? "checked" : "unchecked"}">
              ${item.done ? '<i data-lucide="check" style="width: 10px; height: 10px; color: black"></i>' : ""}
            </div>
            <span class="subtask-text">${safeText(item.text)}</span>
          </li>
        `,
        )
        .join("")}
      <li class="add-subtask">
        <span class="add-subtask-icon">+</span>
        <span class="add-subtask-text">Add subtask</span>
      </li>
    `;

    $all(".subtask-item", subtaskList).forEach((item) => {
      item.addEventListener("click", () =>
        toggleSubtask(task.id, Number(item.dataset.subtaskIndex)),
      );
    });

    const addSubtask = $(".add-subtask", subtaskList);
    if (addSubtask) {
      addSubtask.addEventListener("click", () => {
        const text = prompt("Subtask name:");
        if (!text?.trim()) return;
        const list = getSubtaskItems(task);
        list.push({ text: text.trim(), done: false });
        setSubtaskItems(task, list);
        updateTaskDetail(task);
        renderMenu();
      });
    }
  }

  if (window.lucide) lucide.createIcons();
}

function toggleSubtask(taskId, index) {
  const task = TASKS.find((item) => item.id === taskId);
  if (!task) return;
  const items = getSubtaskItems(task);
  if (!items[index]) return;
  items[index].done = !items[index].done;
  setSubtaskItems(task, items);
  updateTaskDetail(task);
  renderMenu();
}

// NAVIGATION

function hydrateSidebarData() {
  const viewMap = {
    Today: "today",
    Upcoming: "upcoming",
    Inbox: "inbox",
    Completed: "completed",
  };

  $all(".sidebar-section").forEach((section) => {
    const title = $(".section-title", section)
      ?.textContent.trim()
      .toLowerCase();

    if (title === "views") {
      $all(".nav-item", section).forEach((item) => {
        const label = $("span", item)?.textContent.trim();
        item.dataset.nav = "view";
        item.dataset.id = viewMap[label] || label.toLowerCase();
      });
    }

    if (title === "projects") {
      $all(".nav-item", section).forEach((item) => {
        const label = $(".nav-item-content span", item)?.textContent.trim();
        item.dataset.nav = "project";
        item.dataset.id = label;
      });
    }

    if (title === "tags") {
      $all(".tag", section).forEach((tag) => {
        const id = normalizeTag(tag.textContent);
        tag.dataset.nav = "tag";
        tag.dataset.id = id;
        tag.style.cursor = "pointer";
      });
    }
  });
}

function setActiveNav(nav) {
  currentNav = nav;

  $all(".nav-item").forEach((item) => item.classList.remove("active"));
  $all(".sidebar-section .tag").forEach((tag) =>
    tag.classList.remove("active"),
  );

  if (nav.type === "tag") {
    const tag = $(`.sidebar-section .tag[data-id="${CSS.escape(nav.id)}"]`);
    if (tag) tag.classList.add("active");
  } else {
    const item = $(
      `.nav-item[data-nav="${nav.type}"][data-id="${CSS.escape(nav.id)}"]`,
    );
    if (item) item.classList.add("active");
  }

  renderMenu();
}

function bindSidebar() {
  $all(".nav-item").forEach((item) => {
    item.addEventListener("click", () => {
      if (!item.dataset.nav || !item.dataset.id) return;
      setActiveNav({ type: item.dataset.nav, id: item.dataset.id });
    });
  });

  $all(".sidebar-section .tag").forEach((tag) => {
    tag.addEventListener("click", () =>
      setActiveNav({ type: "tag", id: tag.dataset.id }),
    );
  });

  const newProjectBtn = $(".btn-new-project");
  if (newProjectBtn) {
    newProjectBtn.addEventListener("click", () => {
      const name = prompt("Project name:");
      if (!name?.trim()) return;
      const projectName = name.trim();
      PROJECT_COLORS[projectName] = { accent: "bg-teal", dot: "bg-teal" };
      addProjectToSidebar(projectName);
      setActiveNav({ type: "project", id: projectName });
    });
  }
}

function addProjectToSidebar(projectName) {
  const projectSection = $all(".sidebar-section").find(
    (section) =>
      $(".section-title", section)?.textContent.trim() === "Projects",
  );
  const list = $(".nav-list", projectSection);
  if (
    !list ||
    $(`.nav-item[data-nav="project"][data-id="${CSS.escape(projectName)}"]`)
  )
    return;

  const li = document.createElement("li");
  li.className = "nav-item";
  li.dataset.nav = "project";
  li.dataset.id = projectName;
  li.innerHTML = `
    <div class="nav-item-content">
      <div class="project-dot bg-teal"></div>
      <span>${safeText(projectName)}</span>
    </div>
    <span class="nav-item-count">0</span>
  `;
  li.addEventListener("click", () =>
    setActiveNav({ type: "project", id: projectName }),
  );
  list.appendChild(li);
}

function updateSidebarTags() {
  const tagSection = $all(".sidebar-section").find(
    (section) => $(".section-title", section)?.textContent.trim() === "Tags",
  );
  const container = $(".tags-container", tagSection);
  if (!container) return;

  container.innerHTML = allTags()
    .map(
      (tag) =>
        `<span class="tag ${currentNav.type === "tag" && currentNav.id === tag ? "active" : ""}" data-nav="tag" data-id="${safeText(tag)}">#${safeText(tag)}</span>`,
    )
    .join("");

  $all(".tag", container).forEach((tag) => {
    tag.style.cursor = "pointer";
    tag.addEventListener("click", () =>
      setActiveNav({ type: "tag", id: tag.dataset.id }),
    );
  });
}

function updateNavCounts() {
  const viewCounts = {
    today: TASKS.filter(
      (task) => task.views.includes("today") && !task.completed,
    ).length,
    upcoming: TASKS.filter(
      (task) => task.views.includes("upcoming") && !task.completed,
    ).length,
    inbox: TASKS.filter(
      (task) => task.views.includes("inbox") && !task.completed,
    ).length,
    completed: completedTasks().length,
  };

  $all(".nav-item").forEach((item) => {
    const count = $(".nav-item-count", item);
    if (!count) return;

    if (item.dataset.nav === "view")
      count.textContent = viewCounts[item.dataset.id] ?? 0;
    if (item.dataset.nav === "project")
      count.textContent = TASKS.filter(
        (task) => task.projects.includes(item.dataset.id) && !task.completed,
      ).length;
  });
}

// TASK ACTIONS

function addTask(rawValue) {
  const parsed = parseQuickTask(rawValue);
  if (!parsed.name) return;

  if (!PROJECT_COLORS[parsed.project])
    PROJECT_COLORS[parsed.project] = { accent: "bg-teal", dot: "bg-teal" };
  addProjectToSidebar(parsed.project);

  const task = createTaskShell(parsed);
  TASKS.push(task);
  selectedTaskId = task.id;

  if (
    currentNav.type === "view" &&
    !task.views.includes(currentNav.id) &&
    currentNav.id !== "completed"
  ) {
    setActiveNav({ type: "view", id: task.views[0] || "inbox" });
  } else {
    renderMenu();
    updateTaskDetail(task);
  }
}

function completeTask(taskId) {
  const task = TASKS.find((item) => item.id === taskId);
  if (!task) return;

  task.completed = !task.completed;
  task.groups.completed = task.completed ? "done" : null;
  if (task.completed && !task.views.includes("completed"))
    task.views.push("completed");

  if (!task.completed) {
    task.views = task.views.filter((view) => view !== "completed");
    if (!task.views.length) task.views.push("inbox");
  }

  selectedTaskId = task.id;
  renderMenu();
  updateTaskDetail(task);
}

function deleteTask(taskId) {
  const index = TASKS.findIndex((item) => item.id === taskId);
  if (index === -1) return;

  TASKS.splice(index, 1);
  selectedTaskId = filterTasks(currentNav)[0]?.id || TASKS[0]?.id || null;
  renderMenu();
  updateTaskDetail(TASKS.find((task) => task.id === selectedTaskId));
}

function editSelectedTask() {
  const task = TASKS.find((item) => item.id === selectedTaskId);
  if (!task) return;
  openTaskModal(task);
}

// MODAL EDIT/CREATE

function openTaskModal(task = null) {
  const isEdit = Boolean(task);
  const data =
    task ||
    createTaskShell({
      name: "",
      project: currentNav.type === "project" ? currentNav.id : "Personal",
      tags: currentNav.type === "tag" ? [currentNav.id] : ["task"],
      priority: "MEDIUM",
      due: currentNav.id === "inbox" ? "No date" : "Today",
      notes: "",
      subtasks: [],
    });

  const modal = document.createElement("div");
  modal.className = "task-modal-backdrop";
  modal.innerHTML = `
    <div class="task-modal">
      <div class="modal-header">
        <span>${isEdit ? "EDIT TASK" : "NEW TASK"}</span>
        <button class="modal-close">×</button>
      </div>
      <label>Title<input class="modal-title" value="${safeText(data.name)}" placeholder="Task name"></label>
      <label>Project<input class="modal-project" value="${safeText(data.project)}" placeholder="Personal"></label>
      <label>Due<input class="modal-due" value="${safeText(data.due)}" placeholder="Today / Tomorrow · 09:00 / No date"></label>
      <label>Priority
        <select class="modal-priority">
          <option value="HIGH" ${data.priority === "HIGH" ? "selected" : ""}>!!! HIGH</option>
          <option value="MEDIUM" ${data.priority === "MEDIUM" ? "selected" : ""}>!! MED</option>
          <option value="LOW" ${data.priority === "LOW" ? "selected" : ""}>! LOW</option>
        </select>
      </label>
      <label>Tags<input class="modal-tags" value="${safeText(data.tags.join(", "))}" placeholder="hard, graded"></label>
      <label>Subtasks<textarea class="modal-subtasks" placeholder="One subtask per line">${safeText(
        getSubtaskItems(data)
          .map((item) => item.text)
          .join("\n"),
      )}</textarea></label>
      <label>Notes<textarea class="modal-notes" placeholder="Notes...">${safeText(data.notes || "")}</textarea></label>
      <div class="modal-actions">
        <button class="modal-cancel">CANCEL</button>
        <button class="modal-save">SAVE</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const close = () => modal.remove();
  $(".modal-close", modal).addEventListener("click", close);
  $(".modal-cancel", modal).addEventListener("click", close);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) close();
  });

  $(".modal-save", modal).addEventListener("click", () => {
    const name = $(".modal-title", modal).value.trim();
    if (!name) return;

    const project = $(".modal-project", modal).value.trim() || "Personal";
    const due = $(".modal-due", modal).value.trim() || "No date";
    const priority = $(".modal-priority", modal).value;
    const tags = $(".modal-tags", modal)
      .value.split(",")
      .map(normalizeTag)
      .filter(Boolean);
    const subtasks = $(".modal-subtasks", modal)
      .value.split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const notes = $(".modal-notes", modal).value.trim();

    if (!PROJECT_COLORS[project])
      PROJECT_COLORS[project] = { accent: "bg-teal", dot: "bg-teal" };
    addProjectToSidebar(project);

    const fresh = createTaskShell({
      name,
      project,
      tags: tags.length ? tags : ["task"],
      priority,
      due,
      notes,
      subtasks,
    });

    if (isEdit) {
      Object.assign(task, {
        name: fresh.name,
        project: fresh.project,
        accent: fresh.accent,
        dot: fresh.dot,
        tags: fresh.tags,
        due: fresh.due,
        dueClass: fresh.dueClass,
        groups: fresh.groups,
        views: task.completed ? [...fresh.views, "completed"] : fresh.views,
        projects: fresh.projects,
        priority: fresh.priority,
        notes: fresh.notes,
      });

      const oldItems = getSubtaskItems(task);
      setSubtaskItems(
        task,
        subtasks.map((text, index) => ({
          text,
          done: oldItems[index]?.done || false,
        })),
      );
      selectedTaskId = task.id;
    } else {
      TASKS.push(fresh);
      selectedTaskId = fresh.id;
    }

    close();
    renderMenu();
    updateTaskDetail(TASKS.find((item) => item.id === selectedTaskId));
  });

  $(".modal-title", modal).focus();
}

// CONTROLS

function bindAddTaskInput() {
  const input = $(".add-task-input");
  if (!input) return;

  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    addTask(input.value);
    input.value = "";
  });

  input.addEventListener("focus", () =>
    $(".add-task-wrapper")?.classList.add("active"),
  );
  input.addEventListener("blur", () =>
    $(".add-task-wrapper")?.classList.remove("active"),
  );
}

function bindSearch() {
  const input = $(".search-input");
  if (!input) return;

  input.addEventListener("input", () => {
    searchQuery = input.value;
    renderMenu();
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      input.value = "";
      searchQuery = "";
      input.blur();
      renderMenu();
    }
  });
}

function bindToggleButtons() {
  $all(".toggle-btn").forEach((button) => {
    button.addEventListener("click", () => {
      $all(".toggle-btn").forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");
      currentMode = button.textContent.trim().toLowerCase();
      renderMenu();
    });
  });
}

function bindActionButtons() {
  const buttons = $all(".detail-actions .action-btn");
  const completeBtn = buttons[0];
  const editBtn = buttons[1];
  const deleteBtn = buttons[2];

  if (completeBtn)
    completeBtn.addEventListener(
      "click",
      () => selectedTaskId && completeTask(selectedTaskId),
    );
  if (editBtn) editBtn.addEventListener("click", editSelectedTask);
  if (deleteBtn) {
    deleteBtn.addEventListener("click", () => {
      if (!selectedTaskId) return;
      const task = TASKS.find((item) => item.id === selectedTaskId);
      if (confirm(`Delete task: ${task?.name || selectedTaskId}?`))
        deleteTask(selectedTaskId);
    });
  }
}

function bindKeyboardShortcuts() {
  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      $(".search-input")?.focus();
      return;
    }

    if (event.key === "Escape") {
      const search = $(".search-input");
      if (search && search.value) {
        search.value = "";
        searchQuery = "";
        renderMenu();
      }
      document.activeElement?.blur();
      return;
    }

    if (typing) return;

    if (event.key.toLowerCase() === "n") {
      event.preventDefault();
      $(".add-task-input")?.focus();
    }

    if (event.key.toLowerCase() === "e") {
      event.preventDefault();
      editSelectedTask();
    }

    if (event.key === " " && selectedTaskId) {
      event.preventDefault();
      completeTask(selectedTaskId);
    }

    if (
      (event.key === "Backspace" || event.key === "Delete") &&
      selectedTaskId
    ) {
      const task = TASKS.find((item) => item.id === selectedTaskId);
      if (confirm(`Delete task: ${task?.name || selectedTaskId}?`))
        deleteTask(selectedTaskId);
    }
  });
}

// PROGRESS + UI POLISH

function updateProgress() {
  const done = completedTasks().length;
  const total = TASKS.length || 1;
  const percent = Math.round((done / total) * 100);

  const value = $(".progress-value");
  const percentEl = $(".bottom-progress-section .progress-percent");
  const fill = $(".bottom-progress-section .progress-bar-fill");

  if (value) value.textContent = `${done}/${total}`;
  if (percentEl) percentEl.textContent = `${percent}%`;
  if (fill) fill.style.width = `${percent}%`;
}

function updateSyncClock() {
  const syncTime = $(".sync-time span");
  if (!syncTime) return;

  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  syncTime.textContent = `${hh}:${mm}`;
}

// INIT

document.addEventListener("DOMContentLoaded", () => {
  hydrateSidebarData();
  bindSidebar();
  bindAddTaskInput();
  bindSearch();
  bindToggleButtons();
  bindActionButtons();
  bindKeyboardShortcuts();
  updateSyncClock();
  setInterval(updateSyncClock, 30_000);

  setActiveNav(currentNav);
  updateTaskDetail(TASKS.find((task) => task.id === selectedTaskId));

  if (window.lucide) lucide.createIcons();
});
