/**
 * Widget snapshot — minimal read-only view of Study Hub data for desktop
 * companions (Rainmeter, future PWA widgets).
 *
 * Pure and DOM-free. Never mutates state and never imports data back, so
 * Study Hub stays the single source of truth.
 *
 * Excludes note bodies, grades, emails, attachment metadata and any private
 * fields so the export stays safe to write to a plain desktop file. The only
 * IDs are the opaque ones of today's homework and checklist items, so the
 * widget can send ticks back (see widgetActions.js).
 *
 * Shape (version 1):
 *   {
 *     version, generatedAt,
 *     startHere: {kind, title, date, days, overdue} | null,
 *     deadlines: [{kind, title, date, days, overdue}],   // max 3
 *     openHomeworkCount: number,
 *     nextExam: {title, date, days, overdue} | null,
 *     // Optional, added for the Seelen UI widget (older readers ignore them):
 *     today: [{id, kind, title, date, days, overdue}],      // due today or overdue, max 5
 *     checklist: {done, total, items: [{id, text, checked, kind}]}, // today's checklist, max 8 items
 *     focus: {phase, status, endsAt, remainingMs, durationMs, minutesToday, task, workMinutes, breakMinutes} | null,
 *     display: {sections, accent, refreshMinutes, staleHours, hoverPeek, autoPeek, pillPin} // chosen in Study Hub
 *   }
 */

import { pickStartHere, openHomework } from './startHere.js';
import { upcomingDeadlines } from './deadlines.js';
import { todayKey, daysUntil } from './dates.js';
import { checklistForDay } from './checklist.js';

/** Sections the Seelen widget can show, in display order. */
export const WIDGET_SECTIONS = ['today', 'deadlines', 'checklist', 'focus', 'exam'];

export const WIDGET_DISPLAY_DEFAULTS = Object.freeze({
  sections: Object.freeze({ today: true, deadlines: true, checklist: true, focus: true, exam: true }),
  accent: '#3987f6',
  theme: 'dark',
  refreshMinutes: 1,
  staleHours: 24,
  // Island behaviour: open a short preview on mouse hover, and on events
  // (timer finished, something due today).
  hoverPeek: true,
  autoPeek: true,
  // What the compact pill keeps showing: auto (by priority), focus, exam, tasks.
  pillPin: 'auto',
});

export const WIDGET_PILL_PINS = ['auto', 'focus', 'exam', 'tasks'];

/** Clamp display preferences to known values so the widget never gets junk. */
export function normalizeWidgetDisplay(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const sections = {};
  for (const key of WIDGET_SECTIONS) {
    const value = src.sections?.[key];
    sections[key] = typeof value === 'boolean' ? value : WIDGET_DISPLAY_DEFAULTS.sections[key];
  }
  const accent = typeof src.accent === 'string' && /^#[0-9a-f]{6}$/i.test(src.accent) ? src.accent.toLowerCase() : WIDGET_DISPLAY_DEFAULTS.accent;
  const refresh = Number(src.refreshMinutes);
  const stale = Number(src.staleHours);
  return {
    sections,
    accent,
    theme: ['light', 'dark'].includes(src.theme) ? src.theme : WIDGET_DISPLAY_DEFAULTS.theme,
    refreshMinutes: [1, 5, 15].includes(refresh) ? refresh : WIDGET_DISPLAY_DEFAULTS.refreshMinutes,
    staleHours: [6, 12, 24, 48].includes(stale) ? stale : WIDGET_DISPLAY_DEFAULTS.staleHours,
    hoverPeek: typeof src.hoverPeek === 'boolean' ? src.hoverPeek : WIDGET_DISPLAY_DEFAULTS.hoverPeek,
    autoPeek: typeof src.autoPeek === 'boolean' ? src.autoPeek : WIDGET_DISPLAY_DEFAULTS.autoPeek,
    pillPin: WIDGET_PILL_PINS.includes(src.pillPin) ? src.pillPin : WIDGET_DISPLAY_DEFAULTS.pillPin,
  };
}

export const SNAPSHOT_VERSION = 1;

const MAX_TITLE = 80;

function cleanTitle(value) {
  if (typeof value !== 'string') return '(ohne Titel)';
  const trimmed = value.replace(/\s+/g, ' ').trim().slice(0, MAX_TITLE);
  return trimmed || '(ohne Titel)';
}

function sanitizeForText(value) {
  return String(value ?? '')
    .replace(/\|/g, '¦')
    .replace(/\r?\n|\r/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function objectItems(items) {
  return asArray(items).filter((item) => item && typeof item === 'object');
}

/** Return a state view whose collections are safe to hand to the selectors. */
function sanitizedState(state) {
  const s = state && typeof state === 'object' ? state : {};
  return {
    ...s,
    homework: objectItems(s.homework),
    exams: objectItems(s.exams),
  };
}

function startHereEntry(state, now) {
  const picked = pickStartHere(state, now);
  if (!picked) return null;
  const item = picked.item || {};
  const date = picked.kind === 'exam' ? item.date : item.dueDate;
  return {
    kind: picked.kind,
    title: cleanTitle(item.title),
    date: typeof date === 'string' ? date : null,
    days: typeof picked.days === 'number' ? picked.days : null,
    overdue: typeof picked.days === 'number' ? picked.days < 0 : false,
  };
}

function deadlinesEntries(state, now) {
  const entries = upcomingDeadlines(state, {
    now,
    limit: 3,
    includeOverdue: true,
    includePastExams: false,
  });
  return (entries || []).map((entry) => {
    const item = entry.item || {};
    const days = typeof entry.days === 'number' ? entry.days : null;
    return {
      kind: entry.kind,
      title: cleanTitle(item.title),
      date: typeof entry.date === 'string' ? entry.date : null,
      days,
      overdue: days !== null && days < 0,
    };
  });
}

function openHomeworkCount(state) {
  return openHomework(state).length;
}

function nextExam(state, now) {
  const today = todayKey(now);
  const exams = state.exams
    .filter((e) => typeof e.date === 'string' && e.date && e.date >= today)
    .sort((a, b) =>
      a.date < b.date
        ? -1
        : a.date > b.date
          ? 1
          : (a.createdAt || 0) - (b.createdAt || 0),
    );
  const e = exams[0];
  if (!e) return null;
  const days = daysUntil(e.date, now);
  return {
    title: cleanTitle(e.title),
    date: e.date,
    days: typeof days === 'number' ? days : null,
    overdue: false,
  };
}

function todayEntries(state, now) {
  const today = todayKey(now);
  return openHomework(state)
    .filter((h) => typeof h.dueDate === 'string' && h.dueDate && h.dueDate <= today)
    .sort((a, b) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : (a.createdAt || 0) - (b.createdAt || 0)))
    .slice(0, 5)
    .map((h) => {
      const days = daysUntil(h.dueDate, now);
      return {
        id: typeof h.id === 'string' ? h.id : null,
        kind: 'homework',
        title: cleanTitle(h.title),
        date: h.dueDate,
        days: typeof days === 'number' ? days : null,
        overdue: typeof days === 'number' && days < 0,
      };
    });
}

function checklistProgress(state, now) {
  try {
    const items = checklistForDay({ ...state, checklistItems: objectItems(state.checklistItems) }, now).items;
    return {
      done: items.filter((i) => i.checked).length,
      total: items.length,
      items: items.slice(0, 8).map((i) => ({
        id: String(i.id),
        text: cleanTitle(i.text ?? i.title),
        checked: Boolean(i.checked),
        kind: i.kind === 'homework' ? 'homework' : 'custom',
      })),
    };
  } catch {
    return { done: 0, total: 0, items: [] };
  }
}

/**
 * Focus timer as the widget needs it. Only times and counts, plus the title
 * of the task picked in Focus (already shown on the desktop anyway).
 */
function focusEntry(focus) {
  if (!focus || typeof focus !== 'object') return null;
  const timer = focus.timer && typeof focus.timer === 'object' ? focus.timer : null;
  const minutesToday = Math.max(0, Math.round(Number(focus.minutesToday) || 0));
  const task = typeof focus.task === 'string' && focus.task.trim() ? cleanTitle(focus.task) : null;
  const lengths = {
    workMinutes: inRange(focus.workMinutes, 5, 120),
    breakMinutes: inRange(focus.breakMinutes, 1, 60),
  };
  if (!timer) return { phase: null, status: 'idle', endsAt: null, remainingMs: null, durationMs: null, minutesToday, task, ...lengths };
  const running = timer.status === 'running';
  const remaining = Math.max(0, Math.round(Number(timer.remainingMs) || 0));
  return {
    phase: timer.phase === 'work' ? 'work' : 'break',
    status: ['running', 'paused', 'workDone', 'breakDone'].includes(timer.status) ? timer.status : 'idle',
    endsAt: running && Number.isFinite(Number(timer.now)) ? Number(timer.now) + remaining : null,
    remainingMs: remaining,
    durationMs: Math.max(0, Math.round(Number(timer.durationMs) || 0)),
    minutesToday,
    task,
    ...lengths,
  };
}

function inRange(value, min, max) {
  const n = Number(value);
  return Number.isFinite(n) && n >= min && n <= max ? Math.round(n) : null;
}

/**
 * @param {object} state  app state
 * @param {Date} now
 * @param {{focus?: object, display?: object}} [extras]  browser-only data the
 *   service layer adds (timer state, widget look); omitted in pure callers.
 */
export function buildSnapshot(state = {}, now = new Date(), extras = {}) {
  const reference = now instanceof Date ? now : new Date();
  const safe = sanitizedState(state);
  return {
    version: SNAPSHOT_VERSION,
    generatedAt: reference.toISOString(),
    startHere: startHereEntry(safe, reference),
    deadlines: deadlinesEntries(safe, reference),
    openHomeworkCount: openHomeworkCount(safe),
    nextExam: nextExam(safe, reference),
    today: todayEntries(safe, reference),
    checklist: checklistProgress(safe, reference),
    focus: focusEntry(extras?.focus),
    display: normalizeWidgetDisplay(extras?.display),
  };
}

/** Date-based snapshot file name, e.g. `study-hub-widget-2026-11-10.txt`. */
export function widgetSnapshotFilename(suffix = 'json', now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `study-hub-widget-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.${suffix}`;
}

export function snapshotToJson(snapshot) {
  return JSON.stringify(snapshot, null, 2);
}

export function snapshotToText(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') return '';
  const lines = [];
  lines.push(`version=${snapshot.version ?? SNAPSHOT_VERSION}`);
  lines.push(`generatedAt=${sanitizeForText(snapshot.generatedAt ?? '')}`);

  const sh = snapshot.startHere;
  if (sh) {
    lines.push(`startKind=${sh.kind ?? ''}`);
    lines.push(`startTitle=${sanitizeForText(sh.title ?? '')}`);
    lines.push(`startDate=${sanitizeForText(sh.date ?? '')}`);
    lines.push(`startDays=${typeof sh.days === 'number' ? sh.days : ''}`);
    lines.push(`startOverdue=${sh.overdue ? '1' : '0'}`);
  } else {
    lines.push('startTitle=');
  }

  lines.push(
    `openCount=${typeof snapshot.openHomeworkCount === 'number' ? snapshot.openHomeworkCount : 0}`,
  );

  const deadlines = Array.isArray(snapshot.deadlines) ? snapshot.deadlines : [];
  for (let i = 0; i < deadlines.length; i++) {
    const d = deadlines[i] || {};
    const n = i + 1;
    lines.push(`deadline${n}Kind=${d.kind ?? ''}`);
    lines.push(`deadline${n}Title=${sanitizeForText(d.title ?? '')}`);
    lines.push(`deadline${n}Date=${sanitizeForText(d.date ?? '')}`);
    lines.push(`deadline${n}Days=${typeof d.days === 'number' ? d.days : ''}`);
    lines.push(`deadline${n}Overdue=${d.overdue ? '1' : '0'}`);
  }

  const ne = snapshot.nextExam;
  if (ne) {
    lines.push(`nextExamTitle=${sanitizeForText(ne.title ?? '')}`);
    lines.push(`nextExamDate=${sanitizeForText(ne.date ?? '')}`);
    lines.push(`nextExamDays=${typeof ne.days === 'number' ? ne.days : ''}`);
  } else {
    lines.push('nextExamTitle=');
  }

  return lines.join('\n');
}
