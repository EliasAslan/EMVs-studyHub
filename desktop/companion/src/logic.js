/**
 * Pure rules of the desktop companion: window sizes and placement, what the
 * island shows, which reminders are due. No DOM, no Tauri — tested in
 * tests/companion.test.js.
 */

import { todayKey } from '../../../src/lib/data/dates.js';
import { toMinutes, fromMinutes, lessonsOnDate, sessionsOnDate } from '../../../src/lib/data/planning.js';
import { lessonLabel } from '../../../src/lib/data/schedule.js';
import { STATUS, PHASE, remainingMs, progressPct, formatClock } from '../../../src/lib/services/pomodoro.js';

/** Window size per state, in logical pixels (the island leaves room for its shadow). */
export const MODES = Object.freeze({
  island: { width: 360, height: 76 },
  overview: { width: 392, height: 620 },
  panel: { width: 940, height: 640 },
});

export const POSITIONS = Object.freeze([
  { id: 'top-center', label: 'Oben Mitte' },
  { id: 'top-right', label: 'Oben rechts' },
  { id: 'bottom-right', label: 'Unten rechts' },
  { id: 'free', label: 'Frei (ziehen)' },
]);

export const PREFS_KEY = 'companion_prefs_v1';

export const PREFS_DEFAULTS = Object.freeze({
  position: 'top-center',
  anchor: null, // {x, y} of the island window when moved by hand
  onTop: true,
  notifyTimer: true,
  notifySessions: true,
  signedOut: false, // signed out here on purpose: the local copy is no longer "linked"
  reminded: { date: null, keys: [] },
});

export function normalizePrefs(raw) {
  const p = raw && typeof raw === 'object' ? raw : {};
  const anchor = p.anchor && Number.isFinite(p.anchor.x) && Number.isFinite(p.anchor.y) ? { x: p.anchor.x, y: p.anchor.y } : null;
  return {
    position: POSITIONS.some((x) => x.id === p.position) ? p.position : PREFS_DEFAULTS.position,
    anchor,
    onTop: p.onTop !== false,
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
 * Where the window goes for a state. `work` is the screen's work area
 * (without the taskbar). Presets pin an edge; a hand-placed island keeps its
 * centre, and grows downwards from the top half or upwards from the bottom half.
 */
export function placeWindow(prefs, mode, work) {
  const size = MODES[mode] || MODES.island;
  const island = MODES.island;
  let x;
  let y;
  if (prefs.position === 'free' && prefs.anchor) {
    const cx = prefs.anchor.x + island.width / 2;
    const lower = prefs.anchor.y + island.height / 2 > work.y + work.height / 2;
    x = cx - size.width / 2;
    y = lower ? prefs.anchor.y + island.height - size.height : prefs.anchor.y;
  } else if (prefs.position === 'top-right') {
    x = work.x + work.width - size.width - MARGIN;
    y = work.y + MARGIN;
  } else if (prefs.position === 'bottom-right') {
    x = work.x + work.width - size.width - MARGIN;
    y = work.y + work.height - size.height - MARGIN;
  } else {
    x = work.x + (work.width - size.width) / 2;
    y = work.y + MARGIN;
  }
  x = clamp(x, work.x + MARGIN, work.x + work.width - size.width - MARGIN);
  y = clamp(y, work.y + MARGIN, work.y + work.height - size.height - MARGIN);
  return { x: Math.round(x), y: Math.round(y), width: size.width, height: size.height };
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
