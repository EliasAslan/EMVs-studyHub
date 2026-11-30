import "./index.css";
import { Settings, Widget, invoke, SeelenCommand } from "@seelen-ui/lib";
import { LogicalSize } from "@seelen-ui/lib/tauri";

/* global __WIDGET_VERSION__ */
const VERSION = typeof __WIDGET_VERSION__ === "string" ? __WIDGET_VERSION__ : "dev";
const $ = (id) => document.getElementById(id);

const DEFAULT_APP_URL = "https://em-vs-study-hub.vercel.app";
const SNAPSHOT_KEY = "studyhub-seelen-snapshot-v1";
const TIMER_KEY = "studyhub-seelen-timer-v1";
const STATE_KEY = "studyhub-seelen-ui-state-v2";
const ANNOUNCED_KEY = "studyhub-seelen-announced-v1";
const DURATIONS = { focus: 25 * 60, break: 5 * 60 };
const SECTIONS = ["today", "deadlines", "checklist", "focus", "exam"];
const DISPLAY_DEFAULTS = {
  sections: { today: true, deadlines: true, checklist: true, focus: true, exam: true },
  accent: "#6366f1",
  refreshMinutes: 1,
  staleHours: 24,
  hoverPeek: true,
  autoPeek: true,
};

/*
 * Island geometry. The window keeps one width and only changes height, so the
 * island can grow from its centre without moving the window (Seelen keeps the
 * window's top-left corner where the user put it).
 */
const WINDOW_WIDTH = 360;
const MARGIN = 8; // room for the shadow around the island
const MOTION_MS = 340; // keep in sync with --motion in index.css

/* Interaction timing: long enough to ignore a mouse passing by, short enough to feel direct. */
const HOVER_OPEN_MS = 220;
const HOVER_CLOSE_MS = 450;
const ANNOUNCE_MS = 6000;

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
let timerInterval = null;
let refreshHandle = null;
let statusTimeout = null;
let widgetReady = false;
let lastWindowHeight = 0;
let shrinkHandle = null;
let filePicking = false;
let announcedAppEnd = null;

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
    hoverPeek: typeof src.hoverPeek === "boolean" ? src.hoverPeek : DISPLAY_DEFAULTS.hoverPeek,
    autoPeek: typeof src.autoPeek === "boolean" ? src.autoPeek : DISPLAY_DEFAULTS.autoPeek,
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
  announcedAppEnd = null;
  write(SNAPSHOT_KEY, next);
  render();
  scheduleRefresh();
  if (appFocus()) startTicking();
  if (source) announce("Daten übernommen (Stand " + timeOf(next.generatedAt) + ").");
  return next;
}

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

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
  return new Date(iso).toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" });
}

function clock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}

/* ------------------------------------------------------------------ */
/* Island state machine                                                */
/* ------------------------------------------------------------------ */
/*
 * States:   compact  ->  mini  ->  full
 *
 * Every change goes through setState(). It is synchronous and idempotent, so
 * fast clicks, keys and hovers can never leave two transitions half done:
 * CSS transitions simply retarget, and window resizes carry a generation
 * number so an old shrink cannot run after a newer expand.
 *
 * `source` records why the island is open, which decides how it closes:
 *   hover     mini opened by resting the mouse on it; closes when the mouse leaves
 *   announce  mini opened by an event (timer done, due today); closes by itself
 *   user      opened on purpose (click, key); only Esc, click outside or the
 *             pill close it; a pinned full panel ignores click outside
 */
const ORDER = ["compact", "mini", "full"];
const ui = { state: "compact", source: null, pinned: false };
const timers = { hoverOpen: 0, hoverClose: 0, announce: 0 };
let hoverLatch = false; // set after closing under the mouse: no re-open until it leaves
let resizeGeneration = 0;

function loadUiState() {
  const saved = read(STATE_KEY, null);
  ui.pinned = saved?.pinned === true;
  // Only a pinned full panel comes back after a restart; anything else starts
  // compact, so a crash or restart can never leave the island stuck open.
  ui.state = ui.pinned && saved?.state === "full" ? "full" : "compact";
  ui.source = ui.state === "full" ? "user" : null;
}

function saveUiState() {
  if (!inSeelen) return; // the preview shares Study Hub's storage: keep it clean
  write(STATE_KEY, { pinned: ui.pinned, state: ui.state === "full" ? "full" : "compact" });
}

function clearTimer(name) {
  clearTimeout(timers[name]);
  timers[name] = 0;
}

function clearAllTimers() {
  for (const name of Object.keys(timers)) clearTimer(name);
}

function setState(next, source = "user") {
  if (!ORDER.includes(next)) return;
  clearAllTimers();
  const prev = ui.state;
  ui.state = next;
  ui.source = next === "compact" ? null : source;
  if (prev === next) {
    syncDom();
    return;
  }
  syncDom();
  saveUiState();
  layout();
}

function syncDom() {
  const sh = $("sh");
  sh.dataset.state = ui.state;
  sh.dataset.source = ui.source || "";
  sh.classList.toggle("pinned", ui.pinned);
  const level = ORDER.indexOf(ui.state);
  $("peek").inert = level < 1;
  $("panel").inert = level < 2;
  $("peek").setAttribute("aria-hidden", String(level < 1));
  $("panel").setAttribute("aria-hidden", String(level < 2));
  $("pill").setAttribute("aria-expanded", String(level > 0));
  $("pin").setAttribute("aria-pressed", String(ui.pinned));
  $("pin").querySelector("span").textContent = ui.pinned ? "Angeheftet" : "Anheften";
  // Never leave keyboard focus inside a layer that just became hidden.
  const active = document.activeElement;
  if (active && active !== document.body && (($("peek").inert && $("peek").contains(active)) || ($("panel").inert && $("panel").contains(active)))) {
    $("pill").focus({ preventScroll: true });
  }
}

function step(delta) {
  const level = Math.max(0, Math.min(2, ORDER.indexOf(ui.state) + delta));
  setState(ORDER[level], "user");
}

/** Close one level per call; Escape uses it. Returns whether something closed. */
function collapse() {
  if (ui.state === "compact") return false;
  setState("compact");
  return true;
}

/** Dismiss after a click outside / focus loss, respecting the pin. */
function dismiss() {
  if (ui.state === "full" && ui.pinned) return;
  if (ui.state === "compact") return;
  setState("compact");
}

/** Briefly show the mini state for an event, without taking over a state the user chose. */
function announce(message, isError = false) {
  if (message) showStatus(message, isError);
  if (ui.state !== "compact") return;
  setState("mini", "announce");
  timers.announce = setTimeout(() => {
    if (ui.state === "mini" && ui.source === "announce" && !isHovered()) setState("compact");
  }, ANNOUNCE_MS);
}

function isHovered() {
  try {
    return $("island").matches(":hover");
  } catch {
    return false;
  }
}

/* ---------- mouse ---------- */

$("island").addEventListener("pointerenter", (event) => {
  if (event.pointerType === "touch") return;
  clearTimer("hoverClose");
  if (ui.state === "mini" && ui.source === "announce") {
    clearTimer("announce");
    ui.source = "hover"; // the user is looking at it now: close when they leave
    syncDom();
    return;
  }
  if (ui.state !== "compact" || hoverLatch || !display().hoverPeek) return;
  clearTimer("hoverOpen");
  timers.hoverOpen = setTimeout(() => {
    if (ui.state === "compact" && isHovered()) setState("mini", "hover");
  }, HOVER_OPEN_MS);
});

$("island").addEventListener("pointerleave", () => {
  hoverLatch = false;
  clearTimer("hoverOpen");
  if (ui.state === "mini" && (ui.source === "hover" || ui.source === "announce")) {
    clearTimer("hoverClose");
    timers.hoverClose = setTimeout(() => {
      if (ui.state === "mini" && ui.source !== "user") setState("compact");
    }, HOVER_CLOSE_MS);
  }
});

$("pill").addEventListener("click", () => {
  if (ui.state === "full") {
    setState("compact");
    hoverLatch = true; // the mouse is still on the pill: do not peek again right away
  } else {
    setState("full", "user");
  }
});

// A click on the glance area (not on a button) opens the details.
$("peek").addEventListener("click", (event) => {
  if (ui.state !== "mini" || event.target.closest("button, a, label, textarea, input")) return;
  setState("full", "user");
});

// Click outside the island, but still inside the widget window (its margin).
document.addEventListener("pointerdown", (event) => {
  if (!$("island").contains(event.target)) dismiss();
});

// Click anywhere else on the screen: the widget window loses focus.
window.addEventListener("blur", () => {
  if (filePicking) return; // the file dialog took focus, the user is still busy here
  hoverLatch = false;
  dismiss();
});

window.addEventListener("focus", () => {
  // Back from the file dialog (it was closed or a file was chosen).
  setTimeout(() => {
    filePicking = false;
  }, 300);
});

/* ---------- keyboard (works while the widget has focus) ---------- */

const ACTION_KEYS = {
  f: () => toggleTimer(),
  o: () => openApp(),
  p: () => togglePin(),
};

document.addEventListener("keydown", (event) => {
  const typing = event.target.closest?.("textarea, input");
  if (event.key === "Escape") {
    if (typing && event.target.id === "paste-box") {
      hidePasteBox();
      event.preventDefault();
      return;
    }
    if (collapse()) event.preventDefault();
    return;
  }
  if (typing || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    // Arrows only resize from the pill, so they never fight scrolling in the panel.
    if (event.target !== $("pill")) return;
    event.preventDefault();
    step(event.key === "ArrowDown" ? 1 : -1);
    return;
  }
  const action = ACTION_KEYS[event.key.toLowerCase()];
  if (action && !event.repeat) {
    event.preventDefault();
    action();
  }
});

function togglePin() {
  ui.pinned = !ui.pinned;
  if (ui.pinned && ui.state !== "full") setState("full", "user");
  else {
    syncDom();
    saveUiState();
  }
  showStatus(ui.pinned ? "Angeheftet: bleibt offen, bis du es schliesst." : "Nicht mehr angeheftet.");
}

/* ------------------------------------------------------------------ */
/* Layout and window size                                              */
/* ------------------------------------------------------------------ */

function layerHeight(el) {
  return Math.ceil(el.scrollHeight);
}

/**
 * Sets explicit heights on the layers (CSS animates them) and sizes the
 * window: grow first, shrink only after the animation, so nothing is clipped.
 */
function layout() {
  const level = ORDER.indexOf(ui.state);
  const peekH = level >= 1 ? layerHeight($("peek")) : 0;
  const panelH = level >= 2 ? layerHeight($("panel")) : 0;
  $("peek").style.height = peekH + "px";
  $("panel").style.height = panelH + "px";
  const pillH = $("pill").offsetHeight || 44;
  const target = Math.ceil(pillH + peekH + panelH + MARGIN * 2 + 2);
  sizeWindow(target);
}

function sizeWindow(height) {
  const generation = ++resizeGeneration;
  clearTimeout(shrinkHandle);
  if (height >= lastWindowHeight) {
    applyWindowHeight(height);
  } else {
    shrinkHandle = setTimeout(() => {
      if (generation === resizeGeneration) applyWindowHeight(height);
    }, prefersReducedMotion() ? 0 : MOTION_MS + 40);
  }
}

function applyWindowHeight(height) {
  if (height === lastWindowHeight) return;
  lastWindowHeight = height;
  if (!inSeelen && window.parent !== window) {
    window.parent.postMessage({ type: "studyhub:height", height }, window.location.origin);
    return;
  }
  if (!inSeelen || !widgetReady) return;
  widget.window.setSize(new LogicalSize(WINDOW_WIDTH, height)).catch((error) => console.warn("[StudyHub] resize failed", error));
}

function prefersReducedMotion() {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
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
    li.className = "empty";
    li.textContent = emptyText;
    el.append(li);
    return;
  }
  for (const entry of entries) {
    const days = daysFrom(entry);
    const li = document.createElement("li");
    const dot = document.createElement("span");
    dot.className = "row-dot" + (entry.kind === "exam" ? " exam" : "") + (days !== null && days < 0 ? " overdue" : "");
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

function isStale() {
  if (!snapshot) return false;
  return (Date.now() - Date.parse(snapshot.generatedAt)) / 3600000 >= display().staleHours;
}

/** Today's homework that is due or overdue (older snapshots: derive from deadlines). */
function dueToday() {
  return snapshot?.today ?? (snapshot?.deadlines || []).filter((e) => e.kind === "homework" && (daysFrom(e) ?? 1) <= 0);
}

/**
 * What the compact pill says, by priority: a running timer, something
 * overdue, something due today, an exam within three days, the next task.
 */
function pillContent() {
  const app = appFocus();
  if (app || timer.running) {
    const seconds = app ? app.remaining : timer.remaining;
    const isBreak = app ? app.phase !== "work" : timer.mode === "break";
    const task = app?.task || snapshot?.focus?.task;
    return { tone: "live", text: isBreak ? "Pause" : task || "Fokus läuft", side: clock(seconds) };
  }
  if (!snapshot) return { tone: "muted", text: "Study Hub", side: "Strg+V" };
  const due = dueToday();
  const overdue = due.filter((e) => (daysFrom(e) ?? 0) < 0);
  if (overdue.length) {
    return { tone: "warn", text: overdue.length > 1 ? overdue.length + " überfällig" : overdue[0].title, side: overdue.length > 1 ? "" : "überfällig" };
  }
  if (due.length) {
    return { tone: "soon", text: due.length > 1 ? due.length + " heute fällig" : due[0].title, side: due.length > 1 ? "" : "heute" };
  }
  const examDays = snapshot.nextExam ? daysFrom(snapshot.nextExam) : null;
  if (examDays !== null && examDays >= 0 && examDays <= 3) {
    return { tone: "soon", text: snapshot.nextExam.title, side: examDays === 0 ? "Prüfung heute" : "Prüfung " + dayLabel(examDays) };
  }
  const start = snapshot.startHere;
  if (start) return { tone: "calm", text: start.title, side: dayLabel(daysFrom(start)) };
  return { tone: "done", text: "Alles erledigt", side: "" };
}

function renderPill() {
  const content = pillContent();
  const sh = $("sh");
  sh.dataset.tone = content.tone;
  sh.classList.toggle("stale", isStale());
  $("pill-text").textContent = content.text;
  $("pill-side").textContent = content.side;
  $("pill").title = content.side ? content.text + " · " + content.side : content.text;
}

function render() {
  applyAccent();
  const d = display();
  const start = snapshot?.startHere;
  const startDays = start ? daysFrom(start) : null;
  const overdue = startDays !== null && startDays < 0;

  // mini: the next thing
  $("next-label").textContent = start ? (overdue ? "Überfällig" : start.kind === "exam" ? "Prüfung" : "Als Nächstes") : "Als Nächstes";
  $("next-label").classList.toggle("overdue", overdue);
  $("next-title").textContent = start ? start.title : snapshot ? "Nichts Dringendes" : "Noch keine Daten";
  $("next-meta").textContent = start
    ? [start.date ? shortDate.format(new Date(start.date + "T00:00:00")) : null, dayLabel(startDays)].filter(Boolean).join(" · ")
    : snapshot
      ? "Keine offenen Aufgaben und keine Prüfung in Sicht."
      : "In Study Hub «Daten kopieren», dann hier Strg+V.";

  const cl = snapshot?.checklist;
  const pct = cl && cl.total ? Math.round((cl.done / cl.total) * 100) : 0;
  $("ring").hidden = !cl || !d.sections.checklist;
  $("ring-value").style.strokeDashoffset = String(94.25 * (1 - pct / 100));
  $("ring-text").textContent = cl ? cl.done + "/" + cl.total : "";
  $("ring").setAttribute("aria-label", cl ? "Checkliste: " + cl.done + " von " + cl.total + " erledigt" : "Checkliste");
  $("live").hidden = !d.sections.focus;
  $("timer-progress").hidden = !d.sections.focus;

  // full: details
  for (const key of SECTIONS) {
    const block = document.querySelector('.panel [data-section="' + key + '"]');
    if (block) block.hidden = !d.sections[key] || !snapshot;
  }
  const today = dueToday();
  const todayShown = today.filter((e) => !(start && e.title === start.title && e.date === start.date));
  $("today-count").textContent = today.length ? String(today.length) : "";
  list($("today-list"), todayShown, today.length ? "Nur die Aufgabe oben." : "Heute ist nichts fällig.");

  const deadlines = (snapshot?.deadlines || []).filter((e) => (daysFrom(e) ?? 1) > 0);
  $("open-count").textContent = snapshot ? snapshot.openHomeworkCount + " offen" : "";
  list($("deadline-list"), deadlines, "Keine weiteren Fristen.");

  $("checklist-count").textContent = cl ? cl.done + " von " + cl.total : "–";
  $("checklist-meter").style.setProperty("--value", pct + "%");
  $("checklist-meter").setAttribute("aria-valuenow", String(pct));
  if (!cl) document.querySelector('.panel [data-section="checklist"]').hidden = true;

  const exam = snapshot?.nextExam;
  $("exam-when").textContent = exam ? dayLabel(daysFrom(exam)) : "–";
  $("exam-name").textContent = exam ? exam.title : "Keine geplant";
  $("exam-name").title = exam ? exam.title : "";

  const minutes = snapshot?.focus?.minutesToday;
  $("focus-today").textContent = minutes ? minutes + " Min" : "–";
  const duo = document.querySelector(".duo");
  duo.hidden = [...duo.children].every((tile) => tile.hidden);

  renderFocus();
  renderStamp();
  layout();
}

function renderFocus() {
  const app = appFocus();
  let seconds;
  let running;
  let progress;
  const toggle = $("timer-toggle");
  if (app) {
    seconds = app.remaining;
    running = true;
    const total = (app.durationMs || 0) / 1000;
    progress = total ? Math.min(100, ((total - seconds) / total) * 100) : 0;
    $("timer-mode").textContent = app.phase === "work" ? "Läuft in Study Hub" : "Pause in Study Hub";
    toggle.dataset.icon = "open";
    $("timer-toggle-label").textContent = "Timer in Study Hub öffnen";
    $("timer-reset").hidden = true;
  } else {
    seconds = timer.remaining;
    running = timer.running;
    const total = DURATIONS[timer.mode];
    progress = ((total - timer.remaining) / total) * 100;
    $("timer-mode").textContent = timer.running
      ? (timer.mode === "focus" ? "Fokus läuft" : "Pause läuft")
      : timer.mode === "focus" ? (timer.remaining < total ? "Fokus pausiert" : "Bereit für 25 Min") : "Pause, 5 Min";
    toggle.dataset.icon = timer.running ? "pause" : "play";
    $("timer-toggle-label").textContent = timer.running ? "Timer pausieren" : "Fokus starten";
    $("timer-reset").hidden = false;
  }
  toggle.title = $("timer-toggle-label").textContent + " (F)";
  $("focus-task").textContent = app?.task || snapshot?.focus?.task || "";
  $("timer-display").textContent = clock(seconds);
  $("live").classList.toggle("running", running);
  $("timer-progress").style.setProperty("--value", Math.round(progress) + "%");
  $("timer-progress").setAttribute("aria-valuenow", String(Math.round(progress)));
  renderPill();
}

function renderStamp() {
  const el = $("stamp");
  if (!snapshot) {
    el.textContent = "Keine Daten · v" + VERSION;
    el.classList.remove("stale");
    return;
  }
  const generated = Date.parse(snapshot.generatedAt);
  const stale = isStale();
  const sameDay = todayKey(new Date(generated)) === todayKey();
  el.textContent = (stale ? "Veraltet · " : "Stand ") + (sameDay ? timeOf(snapshot.generatedAt) : shortDate.format(new Date(generated)));
  el.title = "Daten von " + new Date(generated).toLocaleString("de-CH") + " · Widget v" + VERSION;
  el.classList.toggle("stale", stale);
}

function showStatus(message, error = false) {
  const el = $("status");
  el.textContent = message;
  el.classList.toggle("error", error);
  clearTimeout(statusTimeout);
  statusTimeout = setTimeout(() => {
    el.textContent = "";
    layout();
  }, 5000);
  layout();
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
      saveTimer();
      renderFocus();
      if (display().autoPeek) announce(done === "focus" ? "Runde geschafft. Zeit für eine Pause." : "Pause vorbei. Bereit für die nächste Runde.");
      else showStatus(done === "focus" ? "Runde geschafft." : "Pause vorbei.");
    }
    saveTimer();
  }
  const f = snapshot?.focus;
  if (f?.status === "running" && f.endsAt && f.endsAt <= Date.now() && announcedAppEnd !== f.endsAt) {
    announcedAppEnd = f.endsAt;
    if (display().autoPeek) announce(f.phase === "work" ? "Die Runde in Study Hub ist vorbei." : "Die Pause in Study Hub ist vorbei.");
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
    timer.remaining = Math.max(0, Math.ceil((timer.endsAt - Date.now()) / 1000));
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
    hidePasteBox();
    return true;
  } catch (error) {
    announce(error instanceof SyntaxError ? "Das sind keine Study-Hub-Daten. In Study Hub auf «Daten kopieren» klicken." : error.message, true);
    return false;
  }
}

function hidePasteBox() {
  if ($("paste-box").hidden) return;
  $("paste-box").hidden = true;
  $("paste").focus({ preventScroll: true });
  layout();
}

document.addEventListener("paste", (event) => {
  const value = event.clipboardData?.getData("text/plain");
  if (!value) return;
  event.preventDefault();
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
  layout();
});

$("paste-box").addEventListener("blur", () => {
  setTimeout(() => {
    if (document.activeElement !== $("paste-box")) {
      $("paste-box").hidden = true;
      layout();
    }
  }, 0);
});

$("file-label").addEventListener("click", () => {
  filePicking = true;
});

$("snapshot-file").addEventListener("change", async (event) => {
  filePicking = false;
  const file = event.target.files?.[0];
  if (file) tryAccept(await file.text(), "file");
  event.target.value = "";
});

$("file-label").addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    event.stopPropagation();
    filePicking = true;
    $("snapshot-file").click();
  }
});

$("open-app").addEventListener("click", () => openApp());
$("timer-toggle").addEventListener("click", toggleTimer);
$("timer-reset").addEventListener("click", resetTimer);
$("pin").addEventListener("click", togglePin);

/* ------------------------------------------------------------------ */
/* Refresh, preview, startup                                           */
/* ------------------------------------------------------------------ */

/** Re-render on the chosen interval so "heute/morgen" and the stamp stay right. */
function scheduleRefresh() {
  clearInterval(refreshHandle);
  refreshHandle = setInterval(() => {
    const stored = loadSnapshot();
    if (inSeelen && stored && stored.generatedAt !== snapshot?.generatedAt) snapshot = stored;
    // Watchdog: a hover peek must never outlive the hover (e.g. a lost pointerleave).
    if (ui.state === "mini" && ui.source === "hover" && !isHovered()) setState("compact");
    render();
    if (appFocus()) startTicking();
  }, display().refreshMinutes * 60000);
}

/** Once a day, peek when something is overdue or due today. */
function announceUrgentOncePerDay() {
  if (!snapshot || !display().autoPeek) return;
  const due = dueToday();
  if (!due.length) return;
  const today = todayKey();
  if (read(ANNOUNCED_KEY, null) === today) return;
  write(ANNOUNCED_KEY, today);
  const overdue = due.filter((e) => (daysFrom(e) ?? 0) < 0).length;
  announce(overdue ? overdue + " überfällig, " + (due.length - overdue) + " heute fällig." : due.length + " heute fällig.");
}

// Preview inside Study Hub: the settings page sends its current data here.
if (!inSeelen) {
  window.addEventListener("message", (event) => {
    if (event.origin !== window.location.origin) return;
    const msg = event.data;
    if (msg?.type !== "studyhub:snapshot") return;
    try {
      snapshot = validateSnapshot(msg.snapshot);
      const wanted = ORDER.includes(msg.state) ? msg.state : typeof msg.expanded === "boolean" ? (msg.expanded ? "full" : "compact") : null;
      if (wanted && wanted !== ui.state) setState(wanted, "user");
      render();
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
  clearAllTimers();
});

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
      applyOnTop(config["always-on-top"] === true);
    };
    apply(await Settings.getAsync());
    await Settings.onChange(apply);
  } catch (error) {
    console.warn("[StudyHub] settings unavailable, using defaults", error);
  }
}

let onTop = null;
/** Optional: keep the island above other windows. Reports honestly if Seelen refuses. */
async function applyOnTop(value) {
  if (!inSeelen || onTop === value) return;
  onTop = value;
  try {
    await widget.window.setAlwaysOnTop(value);
  } catch (error) {
    console.warn("[StudyHub] always on top not available", error);
    if (value) showStatus("«Immer im Vordergrund» erlaubt diese Seelen-Version nicht.", true);
  }
}

async function start() {
  loadUiState();
  snapshot = loadSnapshot();
  syncDom();
  render();
  if (timer.running || appFocus()) startTicking();
  scheduleRefresh();
  if (!inSeelen) {
    document.documentElement.classList.add("preview");
    return;
  }
  try {
    await loadSettings();
    await widget.init({ saveAndRestoreLastRect: true });
    widgetReady = true;
    lastWindowHeight = 0;
    layout();
    await widget.ready();
    console.info("[StudyHub] widget ready", VERSION);
    announceUrgentOncePerDay();
  } catch (error) {
    console.error("[StudyHub] widget start failed", error);
    announce("Widget konnte nicht starten: " + (error?.message || error), true);
  }
}

start();
