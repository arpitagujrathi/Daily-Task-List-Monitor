const STORAGE_KEY = "dailyTodoApp";

const dayCards = document.getElementById("dayCards");
const quoteText = document.getElementById("quoteText");

const DAILY_QUOTES = [
  "You are allowed to start small and still dream big.",
  "Progress feels better than perfection.",
  "One kind choice for yourself can change the whole day.",
  "Your future is built by what you repeat today.",
  "A calm mind creates a strong plan.",
  "Tiny steps every day become beautiful results.",
  "You do not have to do everything, only the next right thing.",
  "Confidence grows when you keep promises to yourself.",
  "Show up for yourself, even on quiet days.",
  "Discipline is self-respect in action.",
  "Your consistency is your superpower.",
  "Today is a good day to be proud of your effort."
];

const DAILY_THEMES = [
  {
    bgTop: "#ffeaf0",
    bgMid: "#fff5f8",
    bgBottom: "#fffdf8",
    primary: "#e56f8f",
    primaryDeep: "#cb4f74",
    border: "#f2cad9"
  },
  {
    bgTop: "#ffeedd",
    bgMid: "#fff6e9",
    bgBottom: "#fffdf8",
    primary: "#e89f63",
    primaryDeep: "#d98542",
    border: "#f2d8bf"
  },
  {
    bgTop: "#eaf4ff",
    bgMid: "#f2f8ff",
    bgBottom: "#fbfdff",
    primary: "#6f9de5",
    primaryDeep: "#4d7fcf",
    border: "#cdddf5"
  },
  {
    bgTop: "#eafcf3",
    bgMid: "#f2fdf7",
    bgBottom: "#fbfffd",
    primary: "#67b998",
    primaryDeep: "#459a78",
    border: "#caeadc"
  }
];

function getCurrentYear() {
  return new Date().getFullYear();
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatLongDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

function dayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start;
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

function getTwoDayBlockStart(date) {
  const dayNumber = dayOfYear(date);
  const blockStartDay = dayNumber - ((dayNumber - 1) % 2);
  return new Date(date.getFullYear(), 0, blockStartDay);
}

function getBlockDates(referenceDate = new Date()) {
  const start = getTwoDayBlockStart(referenceDate);
  return [0, 1].map((offset) => {
    const date = new Date(start);
    date.setDate(start.getDate() + offset);
    return date;
  });
}

function getQuoteForDate(date) {
  const dayIndex = dayOfYear(date) - 1;
  return DAILY_QUOTES[dayIndex % DAILY_QUOTES.length];
}

function applyThemeForDate(date) {
  const dayIndex = dayOfYear(date) - 1;
  const theme = DAILY_THEMES[dayIndex % DAILY_THEMES.length];
  const root = document.documentElement;
  root.style.setProperty("--bg-top", theme.bgTop);
  root.style.setProperty("--bg-mid", theme.bgMid);
  root.style.setProperty("--bg-bottom", theme.bgBottom);
  root.style.setProperty("--primary", theme.primary);
  root.style.setProperty("--primary-deep", theme.primaryDeep);
  root.style.setProperty("--border", theme.border);

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute("content", theme.primary);
  }
}

function readStore() {
  const raw = localStorage.getItem(STORAGE_KEY);
  const currentYear = getCurrentYear();

  if (!raw) {
    return { year: currentYear, days: {} };
  }

  try {
    const parsed = JSON.parse(raw);
    if (parsed.year !== currentYear) {
      return { year: currentYear, days: {} };
    }
    return {
      year: currentYear,
      days: parsed.days && typeof parsed.days === "object" ? parsed.days : {},
    };
  } catch {
    return { year: currentYear, days: {} };
  }
}

function writeStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function getTasksByDate(dateKey) {
  const store = readStore();
  return store.days[dateKey] || [];
}

function saveTasksByDate(dateKey, tasks) {
  const store = readStore();
  store.days[dateKey] = tasks;
  writeStore(store);
}

function renderTaskList(listElement, dateKey) {
  const tasks = getTasksByDate(dateKey);
  listElement.innerHTML = "";

  if (tasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "Blank list. Add tasks for this day.";
    listElement.appendChild(empty);
    return;
  }

  tasks.forEach((task, index) => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = Boolean(task.completed);
    checkbox.addEventListener("change", () => {
      const updated = getTasksByDate(dateKey);
      updated[index].completed = checkbox.checked;
      saveTasksByDate(dateKey, updated);
      render();
    });

    const label = document.createElement("label");
    label.textContent = task.text;

    const deleteIconButton = document.createElement("button");
    deleteIconButton.type = "button";
    deleteIconButton.className = "task-delete-icon";
    deleteIconButton.setAttribute("aria-label", "Delete task");
    deleteIconButton.innerHTML = "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M9 3h6l1 2h4v2H4V5h4l1-2zm1 6h2v9h-2V9zm4 0h2v9h-2V9zM7 9h2v9H7V9z'/></svg>";
    deleteIconButton.addEventListener("click", () => {
      const updated = getTasksByDate(dateKey);
      updated.splice(index, 1);
      saveTasksByDate(dateKey, updated);
      render();
    });

    item.appendChild(checkbox);
    item.appendChild(label);
    item.appendChild(deleteIconButton);
    listElement.appendChild(item);
  });
}

function createDayCard(date) {
  const dateKey = toDateKey(date);

  const card = document.createElement("article");
  card.className = "day-card";

  const title = document.createElement("h2");
  title.className = "day-title";
  title.textContent = formatLongDate(date);

  const form = document.createElement("form");
  form.className = "task-form";

  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = "Enter task";
  input.autocomplete = "off";
  input.required = true;

  const button = document.createElement("button");
  button.type = "submit";
  button.className = "add-btn";
  button.textContent = "Add";

  const list = document.createElement("ul");
  list.className = "task-list";

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) {
      return;
    }

    const tasks = getTasksByDate(dateKey);
    tasks.push({ text, completed: false });
    saveTasksByDate(dateKey, tasks);
    input.value = "";
    render();
  });

  form.appendChild(input);
  form.appendChild(button);
  card.appendChild(title);
  card.appendChild(form);
  card.appendChild(list);

  renderTaskList(list, dateKey);
  return card;
}

function renderHeader(date) {
  const quote = getQuoteForDate(date);
  quoteText.textContent = `"${quote}"`;
}

function render() {
  const currentDate = new Date();
  const blockDates = getBlockDates(currentDate);

  applyThemeForDate(currentDate);
  renderHeader(currentDate);

  dayCards.innerHTML = "";
  blockDates.forEach((date) => {
    dayCards.appendChild(createDayCard(date));
  });
}

let lastRangeKey = "";
let lastDateKey = "";

function syncRangeAndDay() {
  const now = new Date();
  const dates = getBlockDates(now);
  const rangeKey = `${toDateKey(dates[0])}_${toDateKey(dates[1])}`;
  const todayKey = toDateKey(now);

  if (rangeKey !== lastRangeKey || todayKey !== lastDateKey) {
    lastRangeKey = rangeKey;
    lastDateKey = todayKey;
    render();
  }
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      // Ignore registration failures in unsupported/private contexts.
    });
  });
}

render();
syncRangeAndDay();
setInterval(syncRangeAndDay, 60 * 1000);
