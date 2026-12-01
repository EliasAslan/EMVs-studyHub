/**
 * Pomodoro state machine — pure, DOM-free, storage-free.
 * One timer, manual pause/resume. Lengths come from a `cycle` (the user's
 * prefs); the running state keeps the cycle it was started with so a reload
 * or another device shows the same numbers. An optional `link` names the
 * homework, exam or planned session the round is for.
 */

const MINUTE = 60_000;

export const POMODORO_DEFAULTS = Object.freeze({
  workMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  roundsBeforeLongBreak: 4,
});

export const PHASE = Object.freeze({
  work: 'work',
  shortBreak: 'shortBreak',
  longBreak: 'longBreak',
});

export const STATUS = Object.freeze({
  running: 'running',
  paused: 'paused',
  workDone: 'workDone',
  breakDone: 'breakDone',
});

export const LINK_KINDS = Object.freeze(['homework', 'exam', 'session']);

function num(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function clampInt(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

export function clampWorkMinutes(value) {
  const n = num(value, POMODORO_DEFAULTS.workMinutes);
  return Math.min(480, Math.max(1, Math.round(n)));
}

/**
 * Lengths and rhythm from prefs (or an older state). Accepts both the prefs
 * names (`longBreakEvery`) and the state names; always returns a full cycle.
 */
export function normalizeCycle(input = {}) {
  const src = input && typeof input === 'object' ? input : {};
  return {
    workMinutes: clampWorkMinutes(src.workMinutes ?? POMODORO_DEFAULTS.workMinutes),
    shortBreakMinutes: clampInt(src.shortBreakMinutes, 1, 60, POMODORO_DEFAULTS.shortBreakMinutes),
    longBreakMinutes: clampInt(src.longBreakMinutes, 1, 90, POMODORO_DEFAULTS.longBreakMinutes),
    longBreakEvery: clampInt(
      src.longBreakEvery ?? src.roundsBeforeLongBreak,
      2,
      12,
      POMODORO_DEFAULTS.roundsBeforeLongBreak,
    ),
  };
}

export function normalizeLink(link) {
  if (!link || typeof link !== 'object') return null;
  if (!LINK_KINDS.includes(link.kind) || typeof link.id !== 'string' || !link.id) return null;
  return { kind: link.kind, id: link.id };
}

function stateCycle(state) {
  return normalizeCycle(state?.cycle || {});
}

export function breakMinutes(type, cycle = POMODORO_DEFAULTS) {
  const c = normalizeCycle(cycle);
  return type === 'long' ? c.longBreakMinutes : c.shortBreakMinutes;
}

export function createWorkTimer({
  minutes = POMODORO_DEFAULTS.workMinutes,
  completedRounds = 0,
  now = Date.now(),
  cycle = null,
  link = null,
} = {}) {
  const workMinutes = clampWorkMinutes(minutes);
  const c = normalizeCycle({ ...(cycle || {}), workMinutes });
  return {
    version: 4,
    phase: PHASE.work,
    status: STATUS.running,
    durationMs: workMinutes * MINUTE,
    accumulatedMs: 0,
    runStartedAt: now,
    startedAt: now,
    completedRounds: Math.max(0, Math.round(num(completedRounds))),
    minutes: workMinutes,
    cycle: c,
    link: normalizeLink(link),
    updatedAt: now,
  };
}

export function activeElapsedMs(state, now = Date.now()) {
  if (!state) return 0;
  const accumulated = Math.max(0, num(state.accumulatedMs));
  const hasRunStart =
    state.runStartedAt !== null && state.runStartedAt !== undefined && Number.isFinite(Number(state.runStartedAt));
  const running = state.status === STATUS.running && hasRunStart;
  return Math.max(0, accumulated + (running ? Math.max(0, now - Number(state.runStartedAt)) : 0));
}

export function remainingMs(state, now = Date.now()) {
  if (!state) return 0;
  return Math.max(0, num(state.durationMs) - activeElapsedMs(state, now));
}

export function progressPct(state, now = Date.now()) {
  const total = num(state?.durationMs);
  if (total <= 0) return 100;
  return Math.min(100, Math.max(0, (1 - remainingMs(state, now) / total) * 100));
}

export function formatClock(ms) {
  const totalSeconds = Math.max(0, Math.ceil(num(ms) / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function pauseTimerState(state, now = Date.now()) {
  if (!state || state.status !== STATUS.running) return state;
  return {
    ...state,
    accumulatedMs: activeElapsedMs(state, now),
    runStartedAt: null,
    status: STATUS.paused,
    updatedAt: now,
  };
}

export function resumeTimerState(state, now = Date.now()) {
  if (!state || state.status !== STATUS.paused) return state;
  return { ...state, runStartedAt: now, status: STATUS.running, updatedAt: now };
}

export function tickPomodoro(state, now = Date.now()) {
  if (!state || state.status !== STATUS.running) return { state, event: null };
  if (remainingMs(state, now) > 0) return { state, event: null };
  if (state.phase === PHASE.work) {
    return {
      state: {
        ...state,
        status: STATUS.workDone,
        accumulatedMs: num(state.durationMs),
        runStartedAt: null,
        completedRounds: Math.max(0, Math.round(num(state.completedRounds))) + 1,
        updatedAt: now,
      },
      event: 'workDone',
    };
  }
  return {
    state: {
      ...state,
      status: STATUS.breakDone,
      accumulatedMs: num(state.durationMs),
      runStartedAt: null,
      updatedAt: now,
    },
    event: 'breakDone',
  };
}

/** Start a break. `cycle` (current prefs) wins over the one stored in the state. */
export function startBreakState(state, type, now = Date.now(), cycle = null) {
  if (!state) return state;
  if (state.status !== STATUS.workDone && state.status !== STATUS.breakDone) return state;
  const kind = type === 'long' ? 'long' : 'short';
  const c = cycle ? normalizeCycle({ ...cycle, workMinutes: state.minutes }) : stateCycle(state);
  return {
    ...state,
    phase: kind === 'long' ? PHASE.longBreak : PHASE.shortBreak,
    status: STATUS.running,
    durationMs: breakMinutes(kind, c) * MINUTE,
    accumulatedMs: 0,
    runStartedAt: now,
    startedAt: now,
    lastBreak: kind,
    cycle: c,
    updatedAt: now,
  };
}

export function startNextWork(state, now = Date.now(), cycle = null) {
  if (!state) return state;
  if (state.status !== STATUS.workDone && state.status !== STATUS.breakDone) return state;
  const c = cycle ? normalizeCycle(cycle) : stateCycle(state);
  const minutes = cycle ? c.workMinutes : clampWorkMinutes(state.minutes);
  return {
    ...state,
    phase: PHASE.work,
    status: STATUS.running,
    durationMs: minutes * MINUTE,
    accumulatedMs: 0,
    runStartedAt: now,
    startedAt: now,
    minutes,
    cycle: { ...c, workMinutes: minutes },
    updatedAt: now,
  };
}

export function recommendedBreakType(state, cycle = null) {
  if (!state) return 'short';
  const every = (cycle ? normalizeCycle(cycle) : stateCycle(state)).longBreakEvery;
  const rounds = Math.max(0, Math.round(num(state.completedRounds)));
  return rounds > 0 && rounds % every === 0 ? 'long' : 'short';
}

export function phaseLabel(state) {
  if (!state) return '';
  if (state.phase === PHASE.work) return state.status === STATUS.workDone ? 'Fokus beendet' : 'Fokus';
  return state.phase === PHASE.longBreak ? 'Lange Pause' : 'Kurze Pause';
}

export function roundLabel(state) {
  if (!state) return '';
  if (state.phase === PHASE.work && state.status !== STATUS.workDone) {
    const every = stateCycle(state).longBreakEvery;
    const rounds = Math.max(1, Math.round(num(state.completedRounds)) + 1);
    const inCycle = ((rounds - 1) % every) + 1;
    return `Runde ${inCycle}/${every}`;
  }
  return '';
}

/** Minutes of focus in a finished or interrupted work phase. */
export function focusedMinutes(state, now = Date.now()) {
  if (!state || state.phase !== PHASE.work) return 0;
  return Math.floor(Math.min(num(state.durationMs), activeElapsedMs(state, now)) / MINUTE);
}

export function normalizeTimerState(raw, now = Date.now()) {
  if (!raw || typeof raw !== 'object') return null;
  if (!Object.values(PHASE).includes(raw.phase)) return null;
  const status = Object.values(STATUS).includes(raw.status) ? raw.status : STATUS.paused;
  const durationMs = Math.max(1000, num(raw.durationMs, POMODORO_DEFAULTS.workMinutes * MINUTE));
  const minutes = clampWorkMinutes(raw.minutes || Math.round(durationMs / MINUTE));
  return {
    version: 4,
    phase: raw.phase,
    status,
    durationMs,
    accumulatedMs: Math.max(0, num(raw.accumulatedMs)),
    runStartedAt:
      status === STATUS.running && Number.isFinite(Number(raw.runStartedAt)) ? Number(raw.runStartedAt) : null,
    startedAt: num(raw.startedAt, now),
    completedRounds: Math.max(0, Math.round(num(raw.completedRounds))),
    minutes,
    cycle: normalizeCycle({ ...(raw.cycle || {}), workMinutes: minutes }),
    link: normalizeLink(raw.link),
    lastBreak: raw.lastBreak === 'long' ? 'long' : raw.lastBreak === 'short' ? 'short' : null,
    updatedAt: num(raw.updatedAt, now),
  };
}
