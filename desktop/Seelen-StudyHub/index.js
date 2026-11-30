import "./index.css";
import { ConnectedMonitorList, Settings, SeelenCommand, SeelenEvent, Widget, invoke, subscribe } from "@seelen-ui/lib";
import { createUi, level, persistable, transition } from "./src/state.js";
import { EDGES, frameFor, growDirection, nextMonitor, normalizePlacement, pickMonitor, placementAfterDrag, sameFrame } from "./src/placement.js";
import {
  DURATIONS,
  NOT_STUDY_HUB,
  SECTIONS,
  appFocus,
  checklistRows,
  cleanDisplay,
  clock,
  dayLabel,
  daysFrom,
  dueToday,
  pendingChanges,
  pillContent,
  todayKey,
  validateSnapshot,
  widgetActionsPath,
} from "./src/content.js";

/* global __WIDGET_VERSION__ */
const VERSION = typeof __WIDGET_VERSION__ === "string" ? __WIDGET_VERSION__ : "dev";
const $ = (id) => document.getElementById(id);

const DEFAULT_APP_URL = "https://em-vs-study-hub.vercel.app";
const SNAPSHOT_KEY = "studyhub-seelen-snapshot-v1";
const TIMER_KEY = "studyhub-seelen-timer-v1";
const STATE_KEY = "studyhub-seelen-ui-state-v3";
const ANNOUNCED_KEY = "studyhub-seelen-announced-v1";
const PLACE_KEY = "studyhub-seelen-place-v1";
const PENDING_KEY = "studyhub-seelen-pending-v1";

/*
 * Geometry in logical (CSS) px. The window always hugs the island plus a
 * margin for its shadow, so the rest of the desktop stays clickable.
 */
const MARGIN = 8;
const OPEN_WIDTH = 340;
const PILL_H = 40;
const PILL_MIN = 168;
const PILL_MAX = 300;
const TAB_W = 44;
const TAB_H = 104;
const HANDLE_LONG = 56;
const HANDLE_THIN = 6;
const MOTION_MS = 340; // keep in sync with --motion in index.css

/* Interaction timing: long enough to ignore a mouse passing by, short enough to feel direct. */
const HOVER_OPEN_MS = 220;
const HOVER_CLOSE_MS = 450;
const REVEAL_MS = 160;
const ANNOUNCE_MS = 6000;
const DRAG_THRESHOLD = 4;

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
let snapshot = null;
let timer = loadTimer();
let pending = {};
let timerInterval = null;
let refreshHandle = null;
let statusTimeout = null;
let widgetReady = false;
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
  // The preview inside Study Hub shares the app's storage: keep it clean.
  if (!inSeelen && key !== SNAPSHOT_KEY) return;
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

function loadPending() {
  const saved = read(PENDING_KEY, null);
  if (!saved || typeof saved !== "object") return {};
  return Object.fromEntries(Object.entries(saved).filter(([, value]) => typeof value === "boolean"));
}

/** Ticks Study Hub has taken over (or items that are gone) need no reminder any more. */
function prunePending() {
  const items = snapshot?.checklist?.items || [];
  const next = {};
  for (const [id, checked] of Object.entries(pending)) {
    const item = items.find((i) => i.id === id);
    if (item && item.checked !== checked) next[id] = checked;
  }
  pending = next;
  write(PENDING_KEY, pending);
}

function acceptSnapshot(raw, source) {
  const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
  snapshot = validateSnapshot(parsed);
  announcedAppEnd = null;
  write(SNAPSHOT_KEY, snapshot);
  prunePending();
  render();
  scheduleRefresh();
  if (appFocus(snapshot)) startTicking();
  if (source) announce("Daten übernommen (Stand " + timeOf(snapshot.generatedAt) + ").");
  return snapshot;
}

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

const shortDate = new Intl.DateTimeFormat("de-CH", { weekday: "short", day: "numeric", month: "short" });

function timeOf(iso) {
  return new Date(iso).toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" });
}

function display() {
  return snapshot?.display || cleanDisplay(null);
}

function isStale() {
  if (!snapshot) return false;
  return (Date.now() - Date.parse(snapshot.generatedAt)) / 3600000 >= display().staleHours;
}

function prefersReducedMotion() {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */
/*
 * Every change goes through dispatch(): the pure state machine decides, then
 * the DOM and the window follow. Dispatch is synchronous, so fast clicks,
 * keys and hovers can never leave two transitions half done; CSS transitions
 * simply retarget, and window moves carry a generation number so a late
 * shrink can never undo a newer expand.
 */
let ui = createUi(read(STATE_KEY, null));
const timers = { hoverOpen: 0, hoverClose: 0, announce: 0, reveal: 0 };
let hoverLatch = false; // set after closing under the mouse: no re-open until it leaves
let revealLatch = false; // set when the pill comes back from the handle: no glance until the mouse leaves the window

function clearTimer(name) {
  clearTimeout(timers[name]);
  timers[name] = 0;
}

function clearAllTimers() {
  for (const name of Object.keys(timers)) clearTimer(name);
}

function dispatch(event) {
  const next = transition(ui, event, { hoverPeek: display().hoverPeek });
  if (next === ui) return false;
  const stateChanged = next.state !== ui.state;
  ui = next;
  if (stateChanged) clearAllTimers();
  syncDom();
  write(STATE_KEY, persistable(ui));
  if (stateChanged) layout();
  return true;
}

function syncDom() {
  const sh = $("sh");
  const lv = level(ui.state);
  sh.dataset.state = ui.state;
  sh.dataset.source = ui.source || "";
  sh.classList.toggle("pinned", ui.pinned);
  $("peek").inert = lv < 1;
  $("panel").inert = lv < 2;
  $("island").inert = lv < 0;
  $("peek").setAttribute("aria-hidden", String(lv < 1));
  $("panel").setAttribute("aria-hidden", String(lv < 2));
  $("pill").setAttribute("aria-expanded", String(lv > 0));
  $("handle").tabIndex = lv < 0 ? 0 : -1;
  $("pin").setAttribute("aria-pressed", String(ui.pinned));
  $("pin").querySelector("span").textContent = ui.pinned ? "Angeheftet" : "Anheften";
  // Never leave keyboard focus inside a part that just closed.
  const active = document.activeElement;
  if (active && active !== document.body) {
    const closed = (lv < 1 && $("peek").contains(active)) || (lv < 2 && $("panel").contains(active)) || (lv < 0 && $("island").contains(active));
    if (closed) (lv < 0 ? $("handle") : $("pill")).focus({ preventScroll: true });
  }
}

/** Briefly show the glance for an event, without taking over a state the user chose. */
function announce(message, isError = false) {
  if (message) showStatus(message, isError);
  if (!dispatch("announce")) return;
  timers.announce = setTimeout(() => {
    if (!isHovered()) dispatch("announce-end");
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
  if (event.pointerType === "touch" || drag.active) return;
  clearTimer("hoverClose");
  if (ui.state === "preview" && ui.source === "announce") {
    clearTimer("announce");
    dispatch("watched");
    return;
  }
  if (ui.state !== "compact" || hoverLatch || revealLatch || !display().hoverPeek) return;
  clearTimer("hoverOpen");
  timers.hoverOpen = setTimeout(() => {
    if (isHovered() && !drag.active) dispatch("hover-open");
  }, HOVER_OPEN_MS);
});

$("island").addEventListener("pointerleave", () => {
  hoverLatch = false;
  clearTimer("hoverOpen");
  if (ui.state === "preview" && ui.source !== "user") {
    clearTimer("hoverClose");
    timers.hoverClose = setTimeout(() => dispatch("hover-close"), HOVER_CLOSE_MS);
  }
});

// Hidden: resting on the handle (or anywhere in the small window) brings the pill back.
document.documentElement.addEventListener("pointerenter", () => {
  if (ui.state !== "hidden") return;
  clearTimer("reveal");
  timers.reveal = setTimeout(() => {
    // Show the pill, not the glance, until the mouse has left the window once.
    // (The island grows under the mouse, which can fire leave/enter on it.)
    revealLatch = true;
    dispatch("reveal");
  }, REVEAL_MS);
});

document.documentElement.addEventListener("pointerleave", () => {
  clearTimer("reveal");
  revealLatch = false;
});

$("handle").addEventListener("click", () => dispatch("reveal"));

$("pill").addEventListener("click", () => {
  if (drag.suppressClick) return;
  const wasOpen = ui.state === "expanded";
  dispatch("pill");
  if (wasOpen) hoverLatch = true; // the mouse is still on the pill: do not peek again right away
});

// A click on the glance (not on a button) opens the mini app.
$("peek").addEventListener("click", (event) => {
  if (ui.state !== "preview" || event.target.closest("button, a, label, textarea, input")) return;
  dispatch("open");
});

// Click outside the island, but still inside the widget window (its margin).
document.addEventListener("pointerdown", (event) => {
  if (!$("island").contains(event.target) && !$("handle").contains(event.target)) dispatch("outside");
});

// Click anywhere else on the screen: the widget window loses focus.
window.addEventListener("blur", () => {
  if (filePicking || drag.active) return; // a file dialog or a drag took focus, the user is still here
  hoverLatch = false;
  dispatch("outside");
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
  h: () => dispatch("hide"),
  m: () => moveToNextMonitor(),
};

document.addEventListener("keydown", (event) => {
  const typing = event.target.closest?.("textarea, input");
  if (event.key === "Escape") {
    if (typing && event.target.id === "paste-box") {
      hidePasteBox();
      event.preventDefault();
      return;
    }
    if (dispatch("escape")) event.preventDefault();
    return;
  }
  if (typing || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    // Arrows only resize from the pill, so they never fight scrolling in the panel.
    if (event.target !== $("pill")) return;
    event.preventDefault();
    const inward = growDirection(placement()) === "up" ? "ArrowUp" : "ArrowDown";
    dispatch(event.key === inward ? "step-down" : "step-up");
    return;
  }
  const action = ACTION_KEYS[event.key.toLowerCase()];
  if (action && !event.repeat && ui.state !== "hidden") {
    event.preventDefault();
    action();
  }
});

function togglePin() {
  dispatch("pin");
  showStatus(ui.pinned ? "Angeheftet: bleibt offen, bis du es schliesst." : "Nicht mehr angeheftet.");
}

/* ------------------------------------------------------------------ */
/* Placement: edge, monitor, free position                             */
/* ------------------------------------------------------------------ */

const config = { edge: "top", offset: 0.5, gap: 12 };
let monitors = [];
let previewEdge = null;

function placement() {
  const local = read(PLACE_KEY, {}) || {};
  return normalizePlacement({ ...local, ...config, edge: previewEdge || config.edge });
}

function currentMonitor() {
  return pickMonitor(monitors, placement().monitorId);
}

function savePlace(patch) {
  const local = read(PLACE_KEY, {}) || {};
  write(PLACE_KEY, { ...local, ...patch });
}

function moveToNextMonitor() {
  const next = nextMonitor(monitors, currentMonitor()?.id);
  if (!next) return;
  savePlace({ monitorId: next.id });
  lastFrame = null;
  layout();
  showStatus("Auf Bildschirm " + (monitors.indexOf(next) + 1) + " verschoben.");
}

function syncEdge() {
  const p = placement();
  const sh = $("sh");
  sh.dataset.edge = p.edge;
  sh.dataset.grow = growDirection(p);
  $("move-screen").hidden = monitors.length < 2;
}

/* ---------- drag (free position only) ---------- */

const drag = { start: null, active: false, suppressClick: false, settle: 0 };

$("pill").addEventListener("pointerdown", (event) => {
  if (event.button !== 0 || !inSeelen || placement().edge !== "free") return;
  drag.start = { x: event.screenX, y: event.screenY };
});

$("pill").addEventListener("pointermove", (event) => {
  if (!drag.start || drag.active || !(event.buttons & 1)) return;
  if (Math.hypot(event.screenX - drag.start.x, event.screenY - drag.start.y) < DRAG_THRESHOLD) return;
  drag.start = null;
  drag.active = true;
  drag.suppressClick = true;
  clearAllTimers();
  if (ui.state !== "compact") dispatch("outside");
  widget.window.startDragging().catch((error) => {
    console.warn("[StudyHub] dragging not allowed", error);
    showStatus("Ziehen erlaubt diese Seelen-Version nicht. Position in den Seelen-Einstellungen wählen.", true);
    endDrag();
  });
});

window.addEventListener("pointerup", () => {
  drag.start = null;
  setTimeout(() => {
    drag.suppressClick = false;
  }, 0);
});

function endDrag() {
  drag.active = false;
  drag.start = null;
  setTimeout(() => {
    drag.suppressClick = false;
  }, 250);
}

async function finishDrag() {
  try {
    const position = await widget.window.outerPosition();
    const size = lastFrame ? { width: lastFrame.right - lastFrame.left, height: lastFrame.bottom - lastFrame.top } : { width: 0, height: 0 };
    const next = placementAfterDrag(placement(), monitors, position, size);
    savePlace({ monitorId: next.monitorId, anchorX: next.anchorX, anchorY: next.anchorY });
  } catch (error) {
    console.warn("[StudyHub] could not read the new position", error);
  }
  endDrag();
  lastFrame = null; // the window is where the user left it; place it properly from there
  syncEdge();
  layout();
}

/* ------------------------------------------------------------------ */
/* Layout and window                                                   */
/* ------------------------------------------------------------------ */

let lastFrame = null;
let lastSize = null;
let moveGeneration = 0;
let shrinkHandle = null;

/** The pill's natural width: what its words need, within limits, in 8 px steps. */
function compactWidth() {
  const pill = $("pill");
  const probe = pill.cloneNode(true);
  probe.removeAttribute("id");
  probe.classList.add("probe");
  pill.parentElement.append(probe);
  const width = probe.scrollWidth;
  probe.remove();
  return Math.min(PILL_MAX, Math.max(PILL_MIN, Math.ceil(width / 8) * 8));
}

function layerHeight(el) {
  return Math.ceil(el.scrollHeight);
}

/**
 * Sets the island's size (CSS animates it) and moves the window: grow first,
 * shrink only after the animation, so nothing is ever clipped.
 */
function layout() {
  syncEdge();
  const lv = level(ui.state);
  const edge = placement().edge;
  const side = edge === "left" || edge === "right";
  const monitor = currentMonitor();
  const screenH = monitor ? (monitor.rect.bottom - monitor.rect.top) / (monitor.scaleFactor || 1) : window.screen?.availHeight || 900;
  document.documentElement.style.setProperty("--scroll-max", Math.max(160, Math.min(420, Math.round(screenH * 0.62) - 200)) + "px");

  const peekH = lv >= 1 ? layerHeight($("peek")) : 0;
  const panelH = lv >= 2 ? layerHeight($("panel")) : 0;
  $("peek").style.height = peekH + "px";
  $("panel").style.height = panelH + "px";

  let width;
  let height;
  if (lv < 0) {
    const free = edge === "free";
    width = free ? 14 : side ? HANDLE_THIN : HANDLE_LONG;
    height = free ? 14 : side ? HANDLE_LONG : HANDLE_THIN;
  } else if (lv === 0) {
    width = side ? TAB_W : compactWidth();
    height = side ? TAB_H : PILL_H;
  } else {
    width = OPEN_WIDTH;
    height = PILL_H + peekH + panelH;
  }
  const sh = $("sh");
  sh.style.setProperty("--island-w", width + "px");
  sh.style.setProperty("--island-h", height + "px");
  const compactW = side ? TAB_W : lv === 0 ? width : lastCompactWidth;
  if (lv === 0 && !side) lastCompactWidth = width;
  sizeWindow(
    { width: width + 2 * MARGIN + 2, height: height + 2 * MARGIN + 2 },
    { width: compactW + 2 * MARGIN + 2, height: (side ? TAB_H : PILL_H) + 2 * MARGIN + 2 },
  );
}
let lastCompactWidth = PILL_MIN;

function sizeWindow(size, compact) {
  const generation = ++moveGeneration;
  clearTimeout(shrinkHandle);
  const prev = lastSize || size;
  const union = { width: Math.max(prev.width, size.width), height: Math.max(prev.height, size.height) };
  lastSize = size;
  applyWindow(union, compact);
  if (union.width !== size.width || union.height !== size.height) {
    shrinkHandle = setTimeout(() => {
      if (generation === moveGeneration) applyWindow(size, compact);
    }, prefersReducedMotion() ? 0 : MOTION_MS + 40);
  }
}

function applyWindow(size, compact) {
  if (!inSeelen) {
    if (window.parent !== window) {
      window.parent.postMessage({ type: "studyhub:size", width: size.width, height: size.height, edge: placement().edge }, window.location.origin);
    }
    return;
  }
  if (!widgetReady || drag.active) return;
  const monitor = currentMonitor();
  if (!monitor) return;
  const frame = frameFor(placement(), monitor, size, compact);
  if (sameFrame(frame, lastFrame)) return;
  lastFrame = frame;
  widget.setPosition(frame).catch((error) => console.warn("[StudyHub] move failed", error));
}

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */

function applyAccent() {
  document.documentElement.style.setProperty("--accent", display().accent);
}

function emptyRow(el, message) {
  const li = document.createElement("li");
  li.className = "empty";
  li.textContent = message;
  el.append(li);
}

/** A row that opens the matching place in Study Hub. */
function entryRow(entry) {
  const days = daysFrom(entry);
  const li = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "row";
  button.title = entry.title + " · in Study Hub öffnen";
  button.addEventListener("click", () => openApp(entry.kind === "exam" ? "/exams" : "/homework"));
  const dot = document.createElement("span");
  dot.className = "row-dot" + (entry.kind === "exam" ? " exam" : "") + (days !== null && days < 0 ? " overdue" : "");
  const title = document.createElement("span");
  title.className = "row-title";
  title.textContent = entry.title;
  const due = document.createElement("span");
  due.className = "row-due" + (days !== null && days < 0 ? " overdue" : "");
  due.textContent = entry.kind === "exam" ? "Prüfung " + dayLabel(days) : dayLabel(days);
  button.append(dot, title, due);
  li.append(button);
  return li;
}

/** A checklist row the user can tick here; Study Hub takes it over later. */
function checkRow(item) {
  const li = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "row check" + (item.checked ? " is-checked" : "") + (item.pending ? " is-pending" : "");
  button.setAttribute("role", "checkbox");
  button.setAttribute("aria-checked", String(item.checked));
  button.addEventListener("click", () => toggleCheck(item.id));
  const box = document.createElement("span");
  box.className = "box";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>';
  const title = document.createElement("span");
  title.className = "row-title";
  title.textContent = item.text;
  button.append(box, title);
  if (item.pending) {
    const mark = document.createElement("span");
    mark.className = "row-due";
    mark.textContent = "neu";
    button.append(mark);
  }
  li.append(button);
  return li;
}

function toggleCheck(id) {
  const item = snapshot?.checklist?.items?.find((i) => i.id === id);
  if (!item) return;
  const current = Object.hasOwn(pending, id) ? pending[id] : item.checked;
  const wanted = !current;
  if (wanted === item.checked) delete pending[id];
  else pending[id] = wanted;
  write(PENDING_KEY, pending);
  renderToday();
  renderPill();
  layout();
}

function renderToday() {
  const d = display();
  const list = $("today-list");
  list.replaceChildren();
  const rows = checklistRows(snapshot, pending);
  if (rows && d.sections.checklist) {
    const done = rows.filter((r) => r.checked).length;
    $("today-count").textContent = rows.length ? done + " von " + rows.length : "";
    if (rows.length) rows.forEach((row) => list.append(checkRow(row)));
    else emptyRow(list, "Heute steht nichts an.");
  } else {
    const due = dueToday(snapshot);
    $("today-count").textContent = due.length ? String(due.length) : "";
    if (due.length) due.forEach((entry) => list.append(entryRow(entry)));
    else emptyRow(list, "Heute ist nichts fällig.");
  }
  const changes = pendingChanges(snapshot, pending);
  $("sync").hidden = !changes.length;
  $("sync-text").textContent = changes.length === 1 ? "1 Änderung noch nicht in Study Hub" : changes.length + " Änderungen noch nicht in Study Hub";
}

function renderDeadlines() {
  const d = display();
  const list = $("deadline-list");
  list.replaceChildren();
  let entries = (snapshot?.deadlines || []).filter((e) => (daysFrom(e) ?? 1) > 0);
  if (!d.sections.exam) entries = entries.filter((e) => e.kind !== "exam");
  const exam = snapshot?.nextExam;
  if (d.sections.exam && exam && !entries.some((e) => e.kind === "exam" && e.title === exam.title && e.date === exam.date)) {
    entries = [...entries, { ...exam, kind: "exam" }];
  }
  $("open-count").textContent = snapshot ? snapshot.openHomeworkCount + " offen" : "";
  if (entries.length) entries.slice(0, 4).forEach((entry) => list.append(entryRow(entry)));
  else emptyRow(list, "Keine weiteren Fristen.");
}

function renderPill() {
  const content = pillContent({ snapshot, timer, pin: display().pillPin });
  const sh = $("sh");
  sh.dataset.tone = content.tone;
  sh.classList.toggle("stale", isStale());
  const changed = $("pill-text").textContent !== content.text;
  $("pill-text").textContent = content.text;
  $("pill-side").textContent = content.side;
  $("pill-short").textContent = content.short;
  $("pill").title = content.side ? content.text + " · " + content.side : content.text;
  $("pill").setAttribute("aria-label", "Study Hub: " + $("pill").title);
  // A new message fades in; a ticking clock does not.
  if (changed && content.tone !== "live") {
    $("pill").classList.remove("swap");
    void $("pill").offsetWidth;
    $("pill").classList.add("swap");
  }
  return changed;
}

function render() {
  applyAccent();
  const d = display();
  const start = snapshot?.startHere;
  const startDays = start ? daysFrom(start) : null;
  const overdue = startDays !== null && startDays < 0;

  // preview: the next thing
  $("next-label").textContent = start ? (overdue ? "Überfällig" : start.kind === "exam" ? "Prüfung" : "Als Nächstes") : "Als Nächstes";
  $("next-label").classList.toggle("overdue", overdue);
  $("next-title").textContent = start ? start.title : snapshot ? "Nichts Dringendes" : "Noch keine Daten";
  $("next-meta").textContent = start
    ? [start.date ? shortDate.format(new Date(start.date + "T00:00:00")) : null, dayLabel(startDays)].filter(Boolean).join(" · ")
    : snapshot
      ? "Keine offenen Aufgaben und keine Prüfung in Sicht."
      : "In Study Hub «Daten kopieren», dann hier Strg+V.";

  const rows = checklistRows(snapshot, pending);
  const cl = snapshot?.checklist;
  const done = rows ? rows.filter((r) => r.checked).length : cl?.done || 0;
  const total = rows ? rows.length : cl?.total || 0;
  const pct = total ? Math.round((done / total) * 100) : 0;
  $("ring").hidden = !cl || !total || !d.sections.checklist;
  $("ring-value").style.strokeDashoffset = String(94.25 * (1 - pct / 100));
  $("ring-text").textContent = total ? done + "/" + total : "";
  $("ring").setAttribute("aria-label", "Checkliste: " + done + " von " + total + " erledigt");
  $("live").hidden = !d.sections.focus;
  $("timer-progress").hidden = !d.sections.focus;

  for (const key of SECTIONS) {
    const block = document.querySelector('.panel [data-section="' + key + '"]');
    if (block) block.hidden = !d.sections[key] || !snapshot;
  }
  if (!d.sections.today && d.sections.checklist && snapshot) document.querySelector('.panel [data-section="today"]').hidden = false;

  renderToday();
  renderDeadlines();
  renderFocus();
  renderStamp();
  layout();
}

function renderFocus() {
  const app = appFocus(snapshot);
  let seconds;
  let running;
  let progress;
  const toggle = $("timer-toggle");
  const minutes = snapshot?.focus?.minutesToday;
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
      ? timer.mode === "focus" ? "Fokus läuft" : "Pause läuft"
      : timer.mode === "focus"
        ? timer.remaining < total ? "Fokus pausiert" : minutes ? minutes + " Min heute" : "Bereit für 25 Min"
        : "Pause, 5 Min";
    toggle.dataset.icon = timer.running ? "pause" : "play";
    $("timer-toggle-label").textContent = timer.running ? "Timer pausieren" : timer.remaining < total ? "Fortsetzen" : "Fokus starten";
    $("timer-reset").hidden = !timer.running && timer.remaining === total && timer.mode === "focus";
  }
  toggle.title = $("timer-toggle-label").textContent + " (F)";
  $("focus-task").textContent = app?.task || snapshot?.focus?.task || "";
  $("timer-display").textContent = clock(seconds);
  $("live").classList.toggle("running", running);
  $("timer-progress").style.setProperty("--value", Math.round(progress) + "%");
  $("timer-progress").setAttribute("aria-valuenow", String(Math.round(progress)));
  // Only a different message can change the pill's width.
  if (renderPill() && ui.state === "compact") layout();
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
      const message = done === "focus" ? "Runde geschafft. Zeit für eine Pause." : "Pause vorbei. Bereit für die nächste Runde.";
      if (display().autoPeek) announce(message);
      else showStatus(message);
    }
    saveTimer();
  }
  const f = snapshot?.focus;
  if (f?.status === "running" && f.endsAt && f.endsAt <= Date.now() && announcedAppEnd !== f.endsAt) {
    announcedAppEnd = f.endsAt;
    if (display().autoPeek) announce(f.phase === "work" ? "Die Runde in Study Hub ist vorbei." : "Die Pause in Study Hub ist vorbei.");
  }
  renderFocus();
  if (!timer.running && !appFocus(snapshot)) stopTicking();
}

function startTicking() {
  if (!timerInterval) timerInterval = setInterval(tick, 1000);
}

function stopTicking() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function toggleTimer() {
  if (appFocus(snapshot)) {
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
  layout();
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
    announce(error instanceof SyntaxError ? NOT_STUDY_HUB : error.message, true);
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

$("sync-apply").addEventListener("click", () => {
  const changes = pendingChanges(snapshot, pending);
  if (!changes.length) return;
  openApp(widgetActionsPath(changes));
  showStatus("Study Hub übernimmt die Häkchen. Danach dort «Daten kopieren» und hier Strg+V.");
});

$("open-app").addEventListener("click", () => openApp());
$("timer-toggle").addEventListener("click", toggleTimer);
$("timer-reset").addEventListener("click", resetTimer);
$("pin").addEventListener("click", togglePin);
$("hide").addEventListener("click", () => dispatch("hide"));
$("move-screen").addEventListener("click", moveToNextMonitor);

/* ------------------------------------------------------------------ */
/* Refresh, preview, startup                                           */
/* ------------------------------------------------------------------ */

/** Re-render on the chosen interval so "heute/morgen" and the stamp stay right. */
function scheduleRefresh() {
  clearInterval(refreshHandle);
  refreshHandle = setInterval(() => {
    const stored = loadSnapshot();
    if (inSeelen && stored && stored.generatedAt !== snapshot?.generatedAt) {
      snapshot = stored;
      prunePending();
    }
    // Watchdog: a hover glance must never outlive the hover (e.g. a lost pointerleave).
    if (ui.state === "preview" && ui.source === "hover" && !isHovered()) dispatch("hover-close");
    render();
    if (appFocus(snapshot)) startTicking();
  }, display().refreshMinutes * 60000);
}

/** Once a day, show the glance when something is overdue or due today. */
function announceUrgentOncePerDay() {
  if (!snapshot || !display().autoPeek) return;
  const due = dueToday(snapshot);
  if (!due.length) return;
  const today = todayKey();
  if (read(ANNOUNCED_KEY, null) === today) return;
  write(ANNOUNCED_KEY, today);
  const overdue = due.filter((e) => (daysFrom(e) ?? 0) < 0).length;
  announce(overdue ? overdue + " überfällig, " + (due.length - overdue) + " heute fällig." : due.length + " heute fällig.");
}

const LEGACY_STATES = { mini: "preview", full: "expanded" };

// Preview inside Study Hub: the settings page sends its current data here.
if (!inSeelen) {
  window.addEventListener("message", (event) => {
    if (event.origin !== window.location.origin) return;
    const msg = event.data;
    if (msg?.type !== "studyhub:snapshot") return;
    try {
      snapshot = validateSnapshot(msg.snapshot);
      if (EDGES.includes(msg.edge)) previewEdge = msg.edge;
      const wanted = LEGACY_STATES[msg.state] || msg.state || (typeof msg.expanded === "boolean" ? (msg.expanded ? "expanded" : "compact") : null);
      if (wanted && wanted !== ui.state) {
        ui = { ...ui, state: wanted, source: wanted === "compact" || wanted === "hidden" ? null : "user" };
        clearAllTimers();
        syncDom();
      }
      render();
      scheduleRefresh();
      if (appFocus(snapshot)) startTicking();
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

function applyConfig(raw) {
  try {
    const url = new URL(String(raw["app-url"] || DEFAULT_APP_URL));
    appUrl = ["https:", "http:"].includes(url.protocol) ? url.href.replace(/\/$/, "") : DEFAULT_APP_URL;
  } catch {
    appUrl = DEFAULT_APP_URL;
  }
  const edge = EDGES.includes(raw.position) ? raw.position : "top";
  const offset = Number(raw["edge-offset"]);
  const gap = Number(raw["edge-gap"]);
  const changed = edge !== config.edge || offset / 100 !== config.offset || gap !== config.gap;
  config.edge = edge;
  config.offset = Number.isFinite(offset) ? offset / 100 : 0.5;
  config.gap = Number.isFinite(gap) ? gap : 12;
  applyOnTop(raw["always-on-top"] === true);
  if (changed && widgetReady) {
    lastFrame = null;
    layout();
  }
}

async function loadSettings() {
  if (!inSeelen) return;
  try {
    const apply = (instance) => applyConfig(instance.getCurrentWidgetConfig?.() || {});
    apply(await Settings.getAsync());
    await Settings.onChange(apply);
  } catch (error) {
    console.warn("[StudyHub] settings unavailable, using defaults", error);
  }
}

async function loadMonitors() {
  try {
    monitors = (await ConnectedMonitorList.getAsync()).all();
    await ConnectedMonitorList.onChange((list) => {
      monitors = list.all();
      // A monitor came or went: re-place from scratch, on the saved monitor
      // if it is back, else on the main one. Only the pill moves screens.
      lastFrame = null;
      if (ui.state !== "compact" && ui.state !== "hidden") dispatch("outside");
      layout();
    });
  } catch (error) {
    console.warn("[StudyHub] monitors unavailable", error);
    monitors = [];
  }
}

/** Click outside, even when the widget never had keyboard focus. */
function watchGlobalFocus() {
  try {
    subscribe(SeelenEvent.GlobalFocusChanged, ({ payload }) => {
      const own = widget?.runtimeState?.hwnd;
      if (!own || drag.active || filePicking || isHovered()) return;
      if (payload?.hwnd !== own && payload?.ownerHwnd !== own) dispatch("outside");
    });
  } catch (error) {
    console.warn("[StudyHub] focus events unavailable", error);
  }
}

function watchMoves() {
  widget.window
    .onMoved(() => {
      if (!drag.active) return;
      clearTimeout(drag.settle);
      drag.settle = setTimeout(finishDrag, 350);
    })
    .catch((error) => console.warn("[StudyHub] move events unavailable", error));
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
  snapshot = loadSnapshot();
  pending = loadPending();
  prunePending();
  syncDom();
  render();
  if (timer.running || appFocus(snapshot)) startTicking();
  scheduleRefresh();
  if (!inSeelen) {
    document.documentElement.classList.add("preview");
    return;
  }
  try {
    await loadSettings();
    await loadMonitors();
    // Position is ours: edge + monitor + offset, not the last pixel rect.
    await widget.init({ saveAndRestoreLastRect: false });
    widgetReady = true;
    lastFrame = null;
    lastSize = null;
    layout();
    watchGlobalFocus();
    watchMoves();
    // A trigger from Seelen (a shortcut, if your Seelen version can bind one
    // to this widget) toggles the mini app.
    widget.onTrigger(() => dispatch("hotkey"));
    await widget.ready();
    console.info("[StudyHub] widget ready", VERSION);
    announceUrgentOncePerDay();
  } catch (error) {
    console.error("[StudyHub] widget start failed", error);
    announce("Widget konnte nicht starten: " + (error?.message || error), true);
  }
}

start();
