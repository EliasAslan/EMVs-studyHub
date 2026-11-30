/**
 * The companion's state machine. Pure: no DOM, no timers, no Seelen.
 *
 *   docked    a short status bar at the edge; the companion's resting state
 *             after a few seconds without interaction, or when put away
 *   compact   the pill
 *   preview   pill + a short glance, opened by hover or by an event
 *   expanded  the mini app, opened on purpose (click, key, trigger)
 *
 * `source` records why the island is open, which decides how it closes:
 *   hover     preview from resting the mouse; closes when the mouse leaves
 *   announce  preview from an event (timer done, due today); closes by itself
 *   user      opened on purpose; only Esc, click outside or the pill close it,
 *             and a pinned panel ignores click outside
 *
 * transition() returns the same object when nothing changes, so callers can
 * skip work with a cheap identity check.
 */

export const STATES = ["docked", "compact", "preview", "expanded"];
const LEVELS = ["compact", "preview", "expanded"];

/** Events a resting mouse can cause. They respect a short dwell time (see index.js). */
export const HOVER_EVENTS = new Set(["hover-open", "hover-close", "wake", "idle"]);

export function createUi(saved) {
  const pinned = saved?.pinned === true;
  // Only a pinned panel comes back after a restart. Anything else starts as
  // the pill (and docks after the idle delay), so nothing stays stuck open.
  const state = pinned && saved?.state === "expanded" ? "expanded" : "compact";
  return { state, source: state === "expanded" ? "user" : null, pinned };
}

/** What is worth keeping across restarts. */
export function persistable(ui) {
  return { pinned: ui.pinned, state: ui.pinned && ui.state === "expanded" ? "expanded" : "compact" };
}

function to(ui, state, source = "user", extra = {}) {
  const next = { ...ui, ...extra, state, source: state === "compact" || state === "docked" ? null : source };
  if (next.state === ui.state && next.source === ui.source && next.pinned === ui.pinned) return ui;
  return next;
}

/**
 * @param {{state: string, source: string|null, pinned: boolean}} ui
 * @param {string} event
 * @param {{hoverPeek?: boolean}} [options]
 */
export function transition(ui, event, options = {}) {
  const { state, source, pinned } = ui;
  switch (event) {
    case "hover-open":
      return state === "compact" && options.hoverPeek !== false ? to(ui, "preview", "hover") : ui;
    case "hover-close":
      return state === "preview" && source !== "user" ? to(ui, "compact") : ui;
    case "pill":
      // The pill is the one big toggle: open the app, or put it away.
      if (state === "expanded") return to(ui, "compact");
      if (state === "docked") return to(ui, "compact");
      return to(ui, "expanded", "user");
    case "open":
      return to(ui, "expanded", "user");
    case "outside":
      if (state === "expanded" && pinned) return ui;
      return state === "expanded" || state === "preview" ? to(ui, "compact") : ui;
    case "escape":
      // One level per press: panel or glance -> pill -> bar.
      if (state === "expanded" || state === "preview") return to(ui, "compact");
      if (state === "compact") return to(ui, "docked", null, { pinned: false });
      return ui;
    case "hotkey":
      return state === "expanded" ? to(ui, "compact") : to(ui, "expanded", "user");
    case "dock":
      // Put away on purpose (button, key).
      return to(ui, "docked", null, { pinned: false });
    case "idle":
      // Nobody touched the pill for a while: rest at the edge. Never from an
      // open state and never while pinned.
      return state === "compact" && !pinned ? to(ui, "docked") : ui;
    case "wake":
      return state === "docked" ? to(ui, "compact") : ui;
    case "announce":
      return state === "compact" || state === "docked" ? to(ui, "preview", "announce") : ui;
    case "announce-end":
      return state === "preview" && source === "announce" ? to(ui, "compact") : ui;
    case "watched":
      // The user looked at an announcement: it now closes like a hover.
      return state === "preview" && source === "announce" ? to(ui, "preview", "hover") : ui;
    case "pin":
      if (pinned) return { ...ui, pinned: false };
      return to(ui, "expanded", "user", { pinned: true });
    case "step-up":
    case "step-down": {
      if (state === "docked") return event === "step-down" ? to(ui, "compact") : ui;
      const level = LEVELS.indexOf(state) + (event === "step-down" ? 1 : -1);
      if (level < 0 || level >= LEVELS.length) return ui;
      return to(ui, LEVELS[level], "user");
    }
    default:
      return ui;
  }
}

/** How far open the island is: docked -1, compact 0, preview 1, expanded 2. */
export function level(state) {
  return STATES.indexOf(state) - 1;
}

/**
 * Whether the pill may dock now. Pure so the rules are testable:
 * not while open, pinned, under the mouse, or (optionally) while a timer runs.
 */
export function mayDock({ ui, delayMs, pointerInside, timerRunning, stayWhileTimer }) {
  if (!Number.isFinite(delayMs) || delayMs <= 0) return false;
  if (ui.state !== "compact" || ui.pinned || pointerInside) return false;
  if (timerRunning && stayWhileTimer) return false;
  return true;
}
