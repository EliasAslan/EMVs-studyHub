import { describe, expect, it } from 'vitest';
import {
  createWorkTimer,
  tickPomodoro,
  startBreakState,
  startNextWork,
  recommendedBreakType,
  roundLabel,
  normalizeCycle,
  normalizeTimerState,
  focusedMinutes,
  pauseTimerState,
  STATUS,
  PHASE,
} from '../src/lib/services/pomodoro.js';

const MIN = 60_000;

describe('timer cycle from prefs', () => {
  it('clamps and fills a cycle, accepting the prefs names', () => {
    expect(normalizeCycle({})).toEqual({ workMinutes: 25, shortBreakMinutes: 5, longBreakMinutes: 15, longBreakEvery: 4 });
    expect(normalizeCycle({ workMinutes: 50, shortBreakMinutes: 10, longBreakMinutes: 30, longBreakEvery: 3 })).toEqual({
      workMinutes: 50,
      shortBreakMinutes: 10,
      longBreakMinutes: 30,
      longBreakEvery: 3,
    });
    expect(normalizeCycle({ shortBreakMinutes: 0, longBreakMinutes: 500, longBreakEvery: 1 })).toMatchObject({
      shortBreakMinutes: 1,
      longBreakMinutes: 90,
      longBreakEvery: 2,
    });
    expect(normalizeCycle({ roundsBeforeLongBreak: 6 }).longBreakEvery).toBe(6);
  });

  it('uses the custom break lengths and long-break rhythm', () => {
    const cycle = { workMinutes: 30, shortBreakMinutes: 7, longBreakMinutes: 20, longBreakEvery: 2 };
    let s = createWorkTimer({ now: 0, cycle, minutes: 30 });
    expect(roundLabel(s)).toBe('Runde 1/2');
    s = tickPomodoro(s, 30 * MIN).state;
    expect(recommendedBreakType(s)).toBe('short');
    s = startBreakState(s, 'short', 30 * MIN);
    expect(s.durationMs).toBe(7 * MIN);
    s = tickPomodoro(s, 37 * MIN).state;
    s = startNextWork(s, 37 * MIN);
    expect(s.durationMs).toBe(30 * MIN);
    expect(roundLabel(s)).toBe('Runde 2/2');
    s = tickPomodoro(s, 67 * MIN).state;
    expect(recommendedBreakType(s)).toBe('long');
    s = startBreakState(s, 'long', 67 * MIN);
    expect(s.durationMs).toBe(20 * MIN);
  });

  it('lets current prefs override the stored cycle for the next phase', () => {
    let s = createWorkTimer({ now: 0, minutes: 25 });
    s = tickPomodoro(s, 25 * MIN).state;
    s = startBreakState(s, 'short', 25 * MIN, { shortBreakMinutes: 9 });
    expect(s.durationMs).toBe(9 * MIN);
    s = tickPomodoro(s, 34 * MIN).state;
    s = startNextWork(s, 34 * MIN, { workMinutes: 45 });
    expect(s.durationMs).toBe(45 * MIN);
    expect(s.minutes).toBe(45);
  });

  it('keeps a link and reads version 3 states', () => {
    const s = createWorkTimer({ now: 0, link: { kind: 'homework', id: 'h1' } });
    expect(s.link).toEqual({ kind: 'homework', id: 'h1' });
    expect(createWorkTimer({ link: { kind: 'nope', id: 'x' } }).link).toBeNull();
    const old = normalizeTimerState({ phase: PHASE.work, status: STATUS.paused, durationMs: 25 * MIN, minutes: 25 });
    expect(old.cycle.longBreakEvery).toBe(4);
    expect(old.link).toBeNull();
    expect(old.version).toBe(4);
  });

  it('counts focused minutes of an interrupted round', () => {
    let s = createWorkTimer({ now: 0, minutes: 25 });
    s = pauseTimerState(s, 12.5 * MIN);
    expect(focusedMinutes(s, 99 * MIN)).toBe(12);
  });
});
