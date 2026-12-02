/**
 * Pure rules of the desktop companion: window sizes and placement, what the
 * island shows, which reminders are due. No DOM, no Tauri — tested in
 * tests/companion.test.js.
 */

import { todayKey } from '../../../src/lib/data/dates.js';
import { toMinutes, fromMinutes, lessonsOnDate, sessionsOnDate } from '../../../src/lib/data/planning.js';
import { lessonLabel } from '../../../src/lib/data/schedule.js';
import { STATUS, PHASE, remainingMs, progressPct, formatClock } from '../../../src/lib/services/pomodoro.js';

/**
 * The four states. Notch, pill and expanded live in one fixed "stage" window
 * at the screen edge and only the shape inside it changes, so switching is a
 * CSS animation without resizing the window. The panel is its own size.
 */
export const STATES = Object.freeze(['notch', 'pill', 'expanded', 'panel']);
export const STAGE_STATES = Object.freeze(['notch', 'pill', 'expanded']);

/** The visible shape per stage state, logical pixels. */
export const SHAPES = Object.freeze({
  notch: { width: 196, height: 6, gap: 0 },
  pill: { width: 340, height: 44, gap: 8 },
  expanded: { width: 400, height: 580, gap: 8 },
});
/** Room beside the expanded shape (clicking it folds back to the pill) and for its shadow. */
const SIDE = 24;
const SHADOW = 28;
/**
 * Top right: the shapes keep clear of the minimise, maximise and close
 * buttons of a maximised window below (3 × 46 px in Windows 11, plus air).
 */
export const CAPTION_CLEAR = 150;

/** Window size per state, in logical pixels (the stage is wider at the top right, see CAPTION_CLEAR). */
export const MODES = Object.freeze({
  stage: { width: SHAPES.expanded.width + 2 * SIDE, height: SHAPES.expanded.gap + SHAPES.expanded.height + SHADOW },
  panel: { width: 940, height: 640 },
});

function stageSize(prefs) {
  const right = prefs.position === 'top-right';
  return { width: MODES.stage.width + (right ? CAPTION_CLEAR : 0), height: MODES.stage.height };
}

/** The notch always hangs from the top edge of the screen. */
export const POSITIONS = Object.freeze([
  { id: 'top-center', label: 'Oben Mitte' },
  { id: 'top-right', label: 'Oben rechts' },
]);

/** Milliseconds with the pointer away before the pill folds into the notch. */
export const IDLE_MS = 3000;
/** The expanded view waits longer: it is read, often with the pointer resting elsewhere. */
export const EXPANDED_IDLE_MS = 8000;
/** Hovering this long over the notch opens the pill (passing over it on the way to a tab does not). */
export const HOVER_OPEN_MS = 110;

export const PREFS_KEY = 'companion_prefs_v1';

export const PREFS_DEFAULTS = Object.freeze({
  position: 'top-center',

  onTop: true,
  notifyTimer: true,
  notifySessions: true,
  signedOut: false, // signed out here on purpose: the local copy is no longer "linked"
  reminded: { date: null, keys: [] },
});

export function normalizePrefs(raw) {
  const p = raw && typeof raw === 'object' ? raw : {};
  return {
    // A hand-placed island ("free") from version 1.0 becomes the notch at the
    // top; the old bottom-right corner becomes the top-right one.
    position: p.position === 'bottom-right' ? 'top-right' : POSITIONS.some((x) => x.id === p.position) ? p.position : PREFS_DEFAULTS.position,
    // The notch only works above other windows, so it is no longer a choice.
    onTop: true,
    notifyTimer: p.notifyTimer !== false,
    notifySessions: p.notifySessions !== false,
    signedOut: p.signedOut === true,
    reminded:
      p.reminded && typeof p.reminded === 'object' && Array.isArray(p.reminded.keys)
        ? { date: p.reminded.date || null, keys: p.reminded.keys.slice(-50) }
        : { date: null, keys: [] },
  };
}

const MARGIN = 8;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

/**
 * How the window is pinned for a state (the shell computes the pixels per
 * monitor and scale): the stage sits flush on the edge so the notch touches
 * it; the panel keeps a small margin.
 */
export function windowPlacement(prefs, state) {
  const size = state === 'panel' ? MODES.panel : stageSize(prefs);
  return {
    width: size.width,
    height: size.height,
    edgeBottom: false,
    alignRight: prefs.position === 'top-right',
    margin: state === 'panel' ? MARGIN : 0,
  };
}

/**
 * The same placement in logical pixels for a given work area: used by the
 * browser preview and the tests (the shell does it in physical pixels).
 */
export function placeWindow(prefs, state, work) {
  const p = windowPlacement(prefs, state);
  let x = p.alignRight ? work.x + work.width - p.width - p.margin : work.x + (work.width - p.width) / 2;
  let y = p.edgeBottom ? work.y + work.height - p.height - p.margin : work.y + p.margin;
  x = clamp(x, work.x, work.x + work.width - p.width);
  y = clamp(y, work.y, work.y + work.height - p.height);
  return { x: Math.round(x), y: Math.round(y), width: p.width, height: p.height };
}

/**
 * Where the shape of a stage state sits inside the stage window, and the part
 * of the window that takes the mouse (outside it, clicks go through to the
 * desktop). One source for the page's layout and the shell's hit test.
 */
export function stageLayout(prefs, state) {
  const stage = stageSize(prefs);
  const shape = SHAPES[state] || SHAPES.notch;
  const right = prefs.position === 'top-right';
  // The strip over a maximised window's caption buttons stays click-through.
  const clear = right ? CAPTION_CLEAR : 0;
  // Right-aligned shapes line up on the expanded view's right edge.
  const x = right ? stage.width - clear - SIDE - shape.width : (stage.width - shape.width) / 2;
  const y = shape.gap;
  const rect = { x, y, width: shape.width, height: shape.height };
  let hit;
  if (state === 'notch') {
    // A little more than the 6 px bar. The screen edge stops the pointer, so
    // this is easy to reach while taking as little as possible of the title
    // bar of a maximised window below (dragging, double-click).
    const w = shape.width + 24;
    const h = 10;
    hit = { x: x - 12, y: 0, width: w, height: h };
  } else if (state === 'pill') {
    // The pill and the gap to the edge, plus a little slack around it.
    hit = { x: x - 8, y: 0, width: shape.width + 16, height: shape.height + shape.gap + 8 };
  } else {
    // Expanded: the whole stage but the caption strip. Clicks beside the shape fold it to the pill.
    hit = { x: 0, y: 0, width: stage.width - clear, height: stage.height };
  }
  return { stage, rect, hit, edge: 'top', align: right ? 'right' : 'center' };
}

function linkTitle(state, link) {
  if (!link) return '';
  const list = link.kind === 'homework' ? state.homework : link.kind === 'exam' ? state.exams : state.sessions;
  const item = (list || []).find((x) => x.id === link.id);
  return item?.title || (link.kind === 'session' ? 'Lernzeit' : '');
}

/**
 * The one line the collapsed island shows, most important first:
 * a running round, a session now or soon, the lesson now, the next action.
 */
export function islandContent({ state, timer, now = new Date(), linked = true, primary = null }) {
  if (!linked) return { kind: 'setup', title: 'Study Hub verbinden', detail: 'Einmal anmelden', value: '', tone: 'quiet' };
  const nowMs = now.getTime();
  if (timer) {
    const title = linkTitle(state, timer.link) || (timer.phase === PHASE.work ? 'Fokus' : 'Pause');
    if (timer.status === STATUS.workDone) return { kind: 'timer-done', title: 'Runde geschafft', detail: title, value: '', tone: 'accent' };
    if (timer.status === STATUS.breakDone) return { kind: 'timer-done', title: 'Pause vorbei', detail: 'Nächste Runde?', value: '', tone: 'accent' };
    return {
      kind: 'timer',
      title,
      detail: timer.status === STATUS.paused ? 'Pausiert' : timer.phase === PHASE.work ? 'Fokus' : 'Pause',
      value: formatClock(remainingMs(timer, nowMs)),
      progress: progressPct(timer, nowMs) / 100,
      paused: timer.status === STATUS.paused,
      tone: timer.phase === PHASE.work ? 'accent' : 'calm',
    };
  }
  const key = todayKey(now);
  const minute = now.getHours() * 60 + now.getMinutes();
  for (const s of sessionsOnDate(state, key)) {
    if (s.status !== 'planned' || !s.start) continue;
    const start = toMinutes(s.start);
    const end = start + (Number(s.minutes) || 0);
    if (start <= minute && minute < end) return { kind: 'session', title: s.title || 'Lernzeit', detail: `Lernzeit bis ${fromMinutes(end)}`, value: '', tone: 'accent', id: s.id };
    if (start > minute && start - minute <= 15) return { kind: 'session', title: s.title || 'Lernzeit', detail: `Lernzeit in ${start - minute} Min`, value: s.start, tone: 'accent', id: s.id };
  }
  const lesson = lessonsOnDate(state, key).find((l) => toMinutes(l.start) <= minute && minute < toMinutes(l.end));
  if (lesson) return { kind: 'lesson', title: lessonLabel(state, lesson), detail: `bis ${lesson.end}${lesson.room ? ` · ${lesson.room}` : ''}`, value: '', tone: 'quiet' };
  if (primary) return { kind: 'next', title: primary.title, detail: primary.reasons?.[0] || 'Als Nächstes', value: '', tone: 'quiet' };
  return { kind: 'idle', title: 'Nichts drängt', detail: 'Study Hub', value: '', tone: 'quiet' };
}

/**
 * Reminders to show now: a planned session starting within five minutes and,
 * from 18:00 the evening before, an exam tomorrow. `sent` holds keys already
 * shown today.
 */
export function dueReminders(state, now = new Date(), sent = []) {
  const done = new Set(sent);
  const out = [];
  const key = todayKey(now);
  const minute = now.getHours() * 60 + now.getMinutes();
  for (const s of sessionsOnDate(state, key)) {
    if (s.status !== 'planned' || !s.start) continue;
    const start = toMinutes(s.start);
    const id = `session:${s.id}:${s.date}:${s.start}`;
    if (start - minute <= 5 && start - minute >= 0 && !done.has(id)) {
      out.push({ key: id, title: start === minute ? 'Lernzeit beginnt' : `Lernzeit in ${start - minute} Min`, body: s.title || 'Lernzeit' });
    }
  }
  if (minute >= 18 * 60) {
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const tKey = todayKey(tomorrow);
    for (const e of state?.exams || []) {
      const id = `exam:${e.id}:${e.date}`;
      if (e.date === tKey && !done.has(id)) out.push({ key: id, title: 'Prüfung morgen', body: `${e.title || 'Prüfung'}${e.time ? ` um ${e.time}` : ''}` });
    }
  }
  return out;
}

/** "1.2.0" > "1.1.9"; tags may start with "companion-v". */
export function isNewerVersion(candidate, current) {
  const parse = (v) =>
    String(v || '')
      .replace(/^companion-v|^v/, '')
      .split('.')
      .map((n) => parseInt(n, 10) || 0);
  const a = parse(candidate);
  const b = parse(current);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
  }
  return false;
}
