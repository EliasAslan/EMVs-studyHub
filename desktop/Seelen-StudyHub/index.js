import "./index.css";
import { Settings, Widget, invoke, SeelenCommand } from "@seelen-ui/lib";
import { LogicalSize } from "@seelen-ui/lib/tauri";

/* global __WIDGET_VERSION__ */
const VERSION = typeof __WIDGET_VERSION__ === "string" ? __WIDGET_VERSION__ : "dev";
const $ = (id) => document.getElementById(id);

const DEFAULT_APP_URL = "https://em-vs-study-hub.vercel.app";
const SNAPSHOT_KEY = "studyhub-seelen-snapshot-v1";
const TIMER_KEY = "studyhub-seelen-timer-v1";
const STATE_KEY = "studyhub-seelen-ui-state-v1";
const DURATIONS = { focus: 25 * 60, break: 5 * 60 };
const WIDTH = 340;
const SECTIONS = ["today", "deadlines", "checklist", "focus", "exam"];
const DISPLAY_DEFAULTS = {
  sections: { today: true, deadlines: true, checklist: true, focus: true, exam: true },
  accent: "#6366f1",
  refreshMinutes: 1,
  staleHours: 24,
};

// Outside Seelen UI (the preview inside Study Hub, tests) there is no widget
// window; everything else still works.
let widget = null;
try {
  widget = Widget.self;
} catch {
  widget = null;
}
const inSeelen = Boolean(widget);

let appUrl = DEFAULT_APP_URL;
let snapshot = null; // loaded in start(), after the helpers below exist
let timer = loadTimer();
let uiState = loadUiState();
let timerInterval = null;
let refreshHandle = null;
let statusTimeout = null;
let widgetReady = false;
let lastHeight = 0;

/* ------------------------------------------------------------------ */
/* Storage                                                             */
/* ------------------------------------------------------------------ */

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("[StudyHub] could not save", key, error);
  }
}

function loadSnapshot() {
  try {
    const data = read(SNAPSHOT_KEY, null);
    return data ? validateSnapshot(data) : null;
  } catch {
    return null;
  }
}

function loadUiState() {
  const saved = read(STATE_KEY, null);
  return { expanded: Boolean(saved?.expanded), pinned: Boolean(saved?.pinned) };
}

function loadTimer() {
  const fallback = { mode: "focus", remaining: DURATIONS.focus, running: false, endsAt: null };
  const saved = read(TIMER_KEY, null);
  if (!saved || !["focus", "break"].includes(saved.mode)) return fallback;
  const endsAt = Number(saved.endsAt);
  if (saved.running === true && Number.isFinite(endsAt)) {
    const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    if (remaining > 0) return { mode: saved.mode, remaining, running: true, endsAt };
    const next = saved.mode === "focus" ? "break" : "focus";
    return { mode: next, remaining: DURATIONS[next], running: false, endsAt: null };
  }
  const duration = DURATIONS[saved.mode];
  const remaining = Number.isFinite(saved.remaining) ? Math.min(duration, Math.max(0, Math.floor(saved.remaining))) : duration;
  return { mode: saved.mode, remaining, running: false, endsAt: null };
}

/* ------------------------------------------------------------------ */
/* Snapshot                                                            */
/* ------------------------------------------------------------------ */

const text = (value, max = 120) => (typeof value === "string" ? value.slice(0, max) : "");
const num = (value) => (Number.isFinite(value) ? value : null);

function cleanEntry(item) {
  if (!item || typeof item !== "object") return null;
  return {
    kind: item.kind === "exam" ? "exam" : "homework",
    title: text(item.title) || "Ohne Titel",
    date: /^\d{4}-\d{2}-\d{2}$/.test(item.date || "") ? item.date : null,
    days: num(item.days),
    overdue: item.overdue === true,
  };
}

function cleanDisplay(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const sections = {};
  for (const key of SECTIONS) {
    sections[key] = typeof src.sections?.[key] === "boolean" ? src.sections[key] : DISPLAY_DEFAULTS.sections[key];
  }
  return {
    sections,
    accent: /^#[0-9a-f]{6}$/i.test(src.accent || "") ? src.accent : DISPLAY_DEFAULTS.accent,
    refreshMinutes: [1, 5, 15].includes(src.refreshMinutes) ? src.refreshMinutes : DISPLAY_DEFAULTS.refreshMinutes,
    staleHours: [6, 12, 24, 48].includes(src.staleHours) ? src.staleHours : DISPLAY_DEFAULTS.staleHours,
  };
}

function cleanFocus(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    phase: raw.phase === "work" ? "work" : raw.phase ? "break" : null,
    status: ["running", "paused", "workDone", "breakDone"].includes(raw.status) ? raw.status : "idle",
    endsAt: num(raw.endsAt),
    remainingMs: num(raw.remainingMs),
    durationMs: num(raw.durationMs),
    minutesToday: Math.max(0, Math.round(num(raw.minutesToday) || 0)),
    task: text(raw.task) || null,
  };
}

/** Accepts the Study Hub snapshot (version 1); newer optional fields are checked too. */
function validateSnapshot(data) {
  const generatedAt = Date.parse(data?.generatedAt);
  if (!data || data.version !== 1 || !Number.isFinite(generatedAt) || !Array.isArray(data.deadlines) || !Number.isFinite(data.openHomeworkCount)) {
    throw new Error("Das sind keine Study-Hub-Daten. In Study Hub auf «Daten kopieren» klicken.");
  }
  const checklist = data.checklist && typeof data.checklist === "object"
    ? { done: Math.max(0, Math.floor(num(data.checklist.done) || 0)), total: Math.max(0, Math.floor(num(data.checklist.total) || 0)) }
    : null;
  return {
    version: 1,
    generatedAt: new Date(generatedAt).toISOString(),
    startHere: cleanEntry(data.startHere),
    nextExam: cleanEntry(data.nextExam),
    openHomeworkCount: Math.max(0, Math.floor(data.openHomeworkCount)),
    deadlines: data.deadlines.slice(0, 3).map(cleanEntry).filter(Boolean),
    today: Array.isArray(data.today) ? data.today.slice(0, 5).map(cleanEntry).filter(Boolean) : null,
    checklist,
    focus: cleanFocus(data.focus),
    display: cleanDisplay(data.display),
  };
}

function acceptSnapshot(raw, source) {
  const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
  const next = validateSnapshot(parsed);
  snapshot = next;
  write(SNAPSHOT_KEY, next);
  render();
  if (source) showStatus("Daten übernommen (" + timeOf(next.generatedAt) + ").");
  return next;
}

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

const weekdayFormat = new Intl.DateTimeFormat("de-CH", { weekday: "long", day: "numeric", month: "long" });
const shortDate = new Intl.DateTimeFormat("de-CH", { weekday: "short", day: "numeric", month: "short" });

function todayKey(date = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return date.getFullYear() + "-" + p(date.getMonth() + 1) + "-" + p(date.getDate());
}

/** Days from today, computed now: labels stay right even if the data is a day old. */
function daysFrom(entry) {
  if (entry?.date) {
    const [y, m, d] = entry.date.split("-").map(Number);
    const target = new Date(y, m - 1, d);
    const [ty, tm, td] = todayKey().split("-").map(Number);
    return Math.round((target - new Date(ty, tm - 1, td)) / 86400000);
  }
  return entry?.days ?? null;
}

function dayLabel(days) {
  if (days === null || days === undefined) return "ohne Datum";
  if (days < -1) return Math.abs(days) + " Tage überfällig";
  if (days === -1) return "seit gestern";
  if (days === 0) return "heute";
  if (days === 1) return "morgen";
  return "in " + days + " Tagen";
}

function timeOf(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" });
}

function clock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */

function display() {
  return snapshot?.display || cleanDisplay(null);
}

function applyAccent() {
  document.documentElement.style.setProperty("--accent", display().accent);
}

function list(el, entries, emptyText) {
  el.replaceChildren();
  if (!entries.length) {
    const li = document.createElement("li");
    li.innerHTML = '<p class="empty"></p>';
    li.firstChild.textContent = emptyText;
    el.append(li);
    return;
  }
  for (const entry of entries) {
    const days = daysFrom(entry);
    const li = document.createElement("li");
    const dot = document.createElement("span");
    dot.className = "row-dot" + (entry.kind === "exam" ? " exam" : "");
    const title = document.createElement("span");
    title.className = "row-title";
    title.textContent = entry.title;
    title.title = entry.title;
    const due = document.createElement("span");
    due.className = "row-due" + (days !== null && days < 0 ? " overdue" : "");
    due.textContent = dayLabel(days);
    li.append(dot, title, due);
    el.append(li);
  }
}

/** The app's timer, if it was running when the data was copied and has not ended yet. */
function appFocus() {
  const f = snapshot?.focus;
  if (!f || f.status !== "running" || !f.endsAt) return null;
  const remaining = Math.ceil((f.endsAt - Date.now()) / 1000);
  return remaining > 0 ? { ...f, remaining } : null;
}

function render() {
  applyAccent();
  const d = display();
  const start = snapshot?.startHere;
  const startDays = start ? daysFrom(start) : null;
  const overdue = startDays !== null && startDays < 0;

  // compact bar
  $("bar-title").textContent = start ? start.title : snapshot ? "Nichts Dringendes" : "Noch keine Daten";
  $("bar-label").textContent = start ? (start.kind === "exam" ? "Prüfung " : "Als Nächstes · ") + dayLabel(startDays) : "Study Hub";
  $("bar-label").classList.toggle("overdue", overdue);
  const examDays = snapshot?.nextExam ? daysFrom(snapshot.nextExam) : null;
  $("bar-exam").textContent = examDays !== null && examDays >= 0 ? (examDays === 0 ? "Prüfung heute" : "Prüfung in " + examDays + " T.") : "";

  // panel
  $("panel-date").textContent = weekdayFormat.format(new Date());
  $("next-label").textContent = start ? (overdue ? "Überfällig" : start.kind === "exam" ? "Prüfung" : "Als Nächstes") : "Als Nächstes";
  $("next-label").classList.toggle("overdue", overdue);
  $("next-title").textContent = start ? start.title : snapshot ? "Nichts Dringendes" : "Noch keine Daten";
  $("next-meta").textContent = start
    ? [start.date ? shortDate.format(new Date(start.date + "T00:00:00")) : null, dayLabel(startDays)].filter(Boolean).join(" · ")
    : snapshot
      ? "Keine offenen Hausaufgaben und keine Prüfung in den nächsten zwei Wochen."
      : "In Study Hub: Einstellungen › Desktop-Widget › Daten kopieren, dann hier Strg+V.";

  for (const key of SECTIONS) {
    const block = document.querySelector('[data-section="' + key + '"]');
    if (block) block.hidden = !d.sections[key] || (!snapshot && key !== "focus");
  }

  // today: homework due today or overdue (older snapshots: derive from deadlines)
  const today = snapshot?.today ?? (snapshot?.deadlines || []).filter((e) => e.kind === "homework" && (daysFrom(e) ?? 1) <= 0);
  const todayShown = today.filter((e) => !(start && e.title === start.title && e.date === start.date));
  $("today-count").textContent = today.length ? String(today.length) : "";
  list($("today-list"), todayShown, today.length ? "Nur die Aufgabe oben." : "Heute ist nichts fällig.");

  const deadlines = (snapshot?.deadlines || []).filter((e) => (daysFrom(e) ?? 1) > 0);
  $("open-count").textContent = snapshot ? snapshot.openHomeworkCount + " offen" : "";
  list($("deadline-list"), deadlines, "Keine weiteren Fristen.");

  const cl = snapshot?.checklist;
  const pct = cl && cl.total ? Math.round((cl.done / cl.total) * 100) : 0;
  $("checklist-count").textContent = cl ? cl.done + " von " + cl.total : "";
  $("checklist-meter").style.setProperty("--value", pct + "%");
  $("checklist-meter").setAttribute("aria-valuenow", String(pct));
  if (!cl) document.querySelector('[data-section="checklist"]').hidden = true;

  const exam = snapshot?.nextExam;
  $("exam-name").textContent = exam ? exam.title : "Keine geplant";
  $("exam-when").textContent = exam ? dayLabel(daysFrom(exam)) : "";

  renderFocus();
  renderStamp();
  queueResize();
}

function renderFocus() {
  const app = appFocus();
  const f = snapshot?.focus;
  $("focus-today").textContent = f && f.minutesToday ? f.minutesToday + " Min heute" : "";
  $("focus-task").textContent = f?.task || "";

  let seconds;
  let running;
  let progress;
  if (app) {
    seconds = app.remaining;
    running = true;
    const total = (app.durationMs || 0) / 1000;
    progress = total ? Math.min(100, ((total - seconds) / total) * 100) : 0;
    $("timer-mode").textContent = app.phase === "work" ? "Läuft in Study Hub" : "Pause in Study Hub";
    $("timer-toggle").textContent = "Öffnen";
    $("timer-reset").hidden = true;
  } else {
    seconds = timer.remaining;
    running = timer.running;
    const total = DURATIONS[timer.mode];
    progress = ((total - timer.remaining) / total) * 100;
    $("timer-mode").textContent = timer.running
      ? (timer.mode === "focus" ? "Fokus läuft" : "Pause läuft")
      : timer.mode === "focus" ? "Bereit für 25 Min" : "Pause, 5 Min";
    $("timer-toggle").textContent = timer.running ? "Pause" : "Start";
    $("timer-reset").hidden = false;
  }
  $("timer-display").textContent = clock(seconds);
  $("bar-timer").textContent = clock(seconds);
  $("bar-timer").classList.toggle("running", running);
  $("focus-block").classList.toggle("running", running);
  $("timer-progress").style.setProperty("--value", Math.round(progress) + "%");
  $("timer-progress").setAttribute("aria-valuenow", String(Math.round(progress)));
}

function renderStamp() {
  const el = $("stamp");
  if (!snapshot) {
    el.textContent = "Keine Daten · v" + VERSION;
    el.classList.remove("stale");
    return;
  }
  const generated = Date.parse(snapshot.generatedAt);
  const ageHours = (Date.now() - generated) / 3600000;
  const stale = ageHours >= display().staleHours;
  const sameDay = todayKey(new Date(generated)) === todayKey();
  el.textContent = (stale ? "Veraltet · " : "Stand ") + (sameDay ? timeOf(snapshot.generatedAt) : shortDate.format(new Date(generated)));
  el.title = "Daten von " + new Date(generated).toLocaleString("de-CH") + " · Widget v" + VERSION;
  el.classList.toggle("stale", stale);
}

/* ------------------------------------------------------------------ */
/* Window                                                              */
/* ------------------------------------------------------------------ */

let resizeFrame = 0;
function queueResize() {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(() => {
    const height = Math.ceil(document.querySelector(".sh").getBoundingClientRect().height);
    if (!inSeelen && window.parent !== window) {
      window.parent.postMessage({ type: "studyhub:height", height }, window.location.origin);
      return;
    }
    if (!inSeelen || !widgetReady || height === lastHeight || !height) return;
    lastHeight = height;
    widget.window.setSize(new LogicalSize(WIDTH, height)).catch((error) => console.warn("[StudyHub] resize failed", error));
  });
}

function setExpanded(expanded, save = true) {
  uiState.expanded = expanded;
  document.querySelector(".sh").dataset.state = expanded ? "expanded" : "compact";
  $("panel").setAttribute("aria-hidden", String(!expanded));
  $("bar").setAttribute("aria-expanded", String(expanded));
  $("pin").setAttribute("aria-pressed", String(uiState.pinned));
  if (save) write(STATE_KEY, uiState);
  render();
}

function showStatus(message, error = false) {
  const el = $("status");
  el.textContent = message;
  el.classList.toggle("error", error);
  clearTimeout(statusTimeout);
  statusTimeout = setTimeout(() => {
    el.textContent = "";
    queueResize();
  }, 5000);
  queueResize();
}

async function openApp(path = "") {
  const url = appUrl + (path ? "#" + path : "");
  if (inSeelen) {
    try {
      await invoke(SeelenCommand.OpenFile, { path: url });
      return;
    } catch (error) {
      console.warn("[StudyHub] open_file failed, trying window.open", error);
    }
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

/* ------------------------------------------------------------------ */
/* Own timer (used when Study Hub's timer is not running)              */
/* ------------------------------------------------------------------ */

function saveTimer() {
  write(TIMER_KEY, timer);
}

function tick() {
  if (timer.running && Number.isFinite(timer.endsAt)) {
    timer.remaining = Math.max(0, Math.ceil((timer.endsAt - Date.now()) / 1000));
    if (timer.remaining === 0) {
      const done = timer.mode;
      const next = done === "focus" ? "break" : "focus";
      timer = { mode: next, remaining: DURATIONS[next], running: false, endsAt: null };
      showStatus(done === "focus" ? "Runde geschafft. Zeit für eine Pause." : "Pause vorbei.");
    }
    saveTimer();
  }
  renderFocus();
  if (!timer.running && !appFocus()) stopTicking();
}

function startTicking() {
  if (!timerInterval) timerInterval = setInterval(tick, 1000);
}

function stopTicking() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function toggleTimer() {
  if (appFocus()) {
    openApp("/focus");
    return;
  }
  if (timer.running) {
    timer.running = false;
    timer.endsAt = null;
  } else {
    if (timer.remaining <= 0) timer.remaining = DURATIONS[timer.mode];
    timer.running = true;
    timer.endsAt = Date.now() + timer.remaining * 1000;
    startTicking();
  }
  saveTimer();
  renderFocus();
}

function resetTimer() {
  timer = { mode: "focus", remaining: DURATIONS.focus, running: false, endsAt: null };
  saveTimer();
  renderFocus();
}

/* ------------------------------------------------------------------ */
/* Getting data in: paste, clipboard button, file                     */
/* ------------------------------------------------------------------ */

function tryAccept(value, source) {
  try {
    acceptSnapshot(value, source);
    $("paste-box").hidden = true;
    queueResize();
    return true;
  } catch (error) {
    showStatus(error instanceof SyntaxError ? "Das sind keine Study-Hub-Daten. In Study Hub auf «Daten kopieren» klicken." : error.message, true);
    return false;
  }
}

document.addEventListener("paste", (event) => {
  const value = event.clipboardData?.getData("text/plain");
  if (!value) return;
  event.preventDefault();
  if (!uiState.expanded) setExpanded(true);
  tryAccept(value, "paste");
});

$("paste").addEventListener("click", async () => {
  try {
    const value = await navigator.clipboard.readText();
    if (value && tryAccept(value, "clipboard")) return;
  } catch {
    // No clipboard permission in this webview: fall back to Ctrl+V.
  }
  const box = $("paste-box");
  box.hidden = false;
  box.value = "";
  box.focus();
  queueResize();
});

$("paste-box").addEventListener("blur", () => {
  $("paste-box").hidden = true;
  queueResize();
});

$("snapshot-file").addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (file) tryAccept(await file.text(), "file");
  event.target.value = "";
});

$("file-label").addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    $("snapshot-file").click();
  }
});

/* ------------------------------------------------------------------ */
/* Controls                                                            */
/* ------------------------------------------------------------------ */

$("bar").addEventListener("click", () => setExpanded(true));
$("close").addEventListener("click", () => {
  uiState.pinned = false;
  setExpanded(false);
  $("bar").focus();
});
$("pin").addEventListener("click", () => {
  uiState.pinned = !uiState.pinned;
  $("pin").setAttribute("aria-pressed", String(uiState.pinned));
  write(STATE_KEY, uiState);
});
$("open-app").addEventListener("click", () => openApp());
$("timer-toggle").addEventListener("click", toggleTimer);
$("timer-reset").addEventListener("click", resetTimer);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && uiState.expanded && !uiState.pinned) {
    event.preventDefault();
    setExpanded(false);
    $("bar").focus();
  }
});

/** Re-render on the chosen interval so "heute/morgen" and the stamp stay right. */
function scheduleRefresh() {
  clearInterval(refreshHandle);
  refreshHandle = setInterval(() => {
    const stored = loadSnapshot();
    if (stored && stored.generatedAt !== snapshot?.generatedAt) snapshot = stored;
    render();
    if (appFocus()) startTicking();
  }, display().refreshMinutes * 60000);
}

// Preview inside Study Hub: the settings page sends its current data here.
if (!inSeelen) {
  window.addEventListener("message", (event) => {
    if (event.origin !== window.location.origin) return;
    const msg = event.data;
    if (msg?.type !== "studyhub:snapshot") return;
    try {
      snapshot = validateSnapshot(msg.snapshot);
      if (typeof msg.expanded === "boolean") uiState.expanded = msg.expanded;
      setExpanded(uiState.expanded, false);
      scheduleRefresh();
      if (appFocus()) startTicking();
    } catch (error) {
      showStatus(error.message, true);
    }
  });
}

window.addEventListener("beforeunload", () => {
  clearInterval(refreshHandle);
  stopTicking();
});

/* ------------------------------------------------------------------ */
/* Startup                                                             */
/* ------------------------------------------------------------------ */

async function loadSettings() {
  if (!inSeelen) return;
  try {
    const apply = (instance) => {
      const config = instance.getCurrentWidgetConfig?.() || {};
      try {
        const url = new URL(String(config["app-url"] || DEFAULT_APP_URL));
        appUrl = ["https:", "http:"].includes(url.protocol) ? url.href.replace(/\/$/, "") : DEFAULT_APP_URL;
      } catch {
        appUrl = DEFAULT_APP_URL;
      }
    };
    apply(await Settings.getAsync());
    await Settings.onChange(apply);
  } catch (error) {
    console.warn("[StudyHub] settings unavailable, using defaults", error);
  }
}

async function start() {
  snapshot = loadSnapshot();
  setExpanded(uiState.expanded, false);
  if (timer.running || appFocus()) startTicking();
  scheduleRefresh();
  if (!inSeelen) return;
  try {
    await loadSettings();
    await widget.init({ saveAndRestoreLastRect: true });
    widgetReady = true;
    lastHeight = 0;
    queueResize();
    await widget.ready();
    console.info("[StudyHub] widget ready", VERSION);
  } catch (error) {
    console.error("[StudyHub] widget start failed", error);
    showStatus("Widget konnte nicht starten: " + (error?.message || error), true);
  }
}

start();
