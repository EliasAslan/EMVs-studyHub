import { writable } from 'svelte/store';
import { WIDGET_DISPLAY_DEFAULTS, normalizeWidgetDisplay } from '../data/widgetSnapshot.js';

/** Device-level view preference (filters, layout) persisted in localStorage. */
export function persistedStore(key, initial) {
  let start = initial;
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) start = JSON.parse(raw);
  } catch {
    start = initial;
  }
  const store = writable(start);
  store.subscribe((value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* preferences are best-effort */
    }
  });
  return store;
}

/**
 * Window layout per device: 'zen' (floating frame, tinted sidebar, tiles) or
 * 'classic' (solid sidebar, plain list, docked tab bar). Not synced: it is a
 * display choice like the collapsed sidebar.
 */
export const LAYOUTS = ['zen', 'classic'];
export const layoutPref = persistedStore('studyhub_layout', { mode: 'zen' });

export function applyLayout(mode) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.layout = LAYOUTS.includes(mode) ? mode : 'zen';
}

/** Shared layout preference used by the calendar and its settings control. */
export const calendarPrefs = persistedStore('studyhub_calendar_prefs', { agenda: 'list' });

/**
 * What the focus timer is working on: { kind: 'homework' | 'exam' | 'session', id } or
 * null. Device-local, like the timer itself.
 */
export const focusTask = persistedStore('studyhub_focus_task', null);

/** Hash path that opens Focus with a task picked. */
export function focusPath(kind, id) {
  const param = kind === 'exam' ? 'exam' : kind === 'session' ? 'session' : 'hw';
  return `/focus?${param}=${encodeURIComponent(id)}`;
}

/**
 * Look of the Seelen UI desktop widget (sections, accent, refresh). Chosen in
 * Settings and carried to the widget inside every snapshot. Device-local.
 */
export const widgetPrefs = persistedStore('studyhub_widget_prefs', normalizeWidgetDisplay(WIDGET_DISPLAY_DEFAULTS));
