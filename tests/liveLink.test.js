import { describe, expect, it } from 'vitest';
import { applyTimerCommand, rowIsNewer } from '../src/lib/services/liveTimer.js';
import { bridgeTarget, linkLabel, appTimer, timerButton, timerModeText } from '../desktop/Seelen-StudyHub/src/link.js';

const MIN = 60_000;

describe('shared timer commands', () => {
  it('starts, pauses, resumes and stops with the sender cycle', () => {
    let s = applyTimerCommand(null, 'start', { cycle: { workMinutes: 30 }, now: 0 });
    expect(s).toMatchObject({ phase: 'work', status: 'running', durationMs: 30 * MIN });
    s = applyTimerCommand(s, 'toggle', { now: 10 * MIN });
    expect(s.status).toBe('paused');
    s = applyTimerCommand(s, 'toggle', { now: 12 * MIN });
    expect(s.status).toBe('running');
    expect(applyTimerCommand(s, 'stop', { now: 13 * MIN })).toBeNull();
  });

  it('finishes a round on the way and offers the break, then the next round', () => {
    let s = applyTimerCommand(null, 'start', { cycle: { workMinutes: 25, shortBreakMinutes: 7 }, now: 0 });
    s = applyTimerCommand(s, 'toggle', { cycle: { shortBreakMinutes: 7 }, now: 26 * MIN });
    expect(s).toMatchObject({ phase: 'shortBreak', status: 'running', durationMs: 7 * MIN });
    s = applyTimerCommand(s, 'skip', { now: 27 * MIN });
    expect(s.status).toBe('breakDone');
    s = applyTimerCommand(s, 'toggle', { cycle: { workMinutes: 25 }, now: 28 * MIN });
    expect(s).toMatchObject({ phase: 'work', status: 'running' });
  });

  it('does not restart a running round on "start"', () => {
    const s = applyTimerCommand(null, 'start', { now: 0 });
    expect(applyTimerCommand(s, 'start', { now: 5 * MIN }).startedAt).toBe(0);
  });

  it('compares the row with the local state', () => {
    expect(rowIsNewer({ state: { updatedAt: 5 } }, { updatedAt: 4 })).toBe(true);
    expect(rowIsNewer({ state: { updatedAt: 3 } }, { updatedAt: 4 })).toBe(false);
    expect(rowIsNewer({ state: null, updated_at: 9 }, { updatedAt: 4 })).toBe(true);
    expect(rowIsNewer(null, { updatedAt: 4 })).toBe(false);
  });
});

describe('widget link helpers', () => {
  it('builds the bridge address from the app url', () => {
    expect(bridgeTarget('https://em-vs-study-hub.vercel.app/')).toEqual({
      url: 'https://em-vs-study-hub.vercel.app/widget-bridge.html',
      origin: 'https://em-vs-study-hub.vercel.app',
    });
    expect(bridgeTarget('javascript:alert(1)')).toBeNull();
    expect(bridgeTarget('nope')).toBeNull();
  });

  it('labels link states', () => {
    expect(linkLabel('ready', 'cloud')).toBe('Live');
    expect(linkLabel('needs-login')).toBe('Verbinden …');
    expect(linkLabel('off')).toBe('');
  });

  it('reads Study Hub timers in every state', () => {
    const now = 1_000_000;
    const running = appTimer({ focus: { status: 'running', phase: 'work', endsAt: now + 90_000, durationMs: 25 * MIN } }, now);
    expect(running).toMatchObject({ status: 'running', remaining: 90 });
    expect(timerButton(running).action).toBe('pause');
    const paused = appTimer({ focus: { status: 'paused', phase: 'work', remainingMs: 61_000, durationMs: 25 * MIN } }, now);
    expect(paused.remaining).toBe(61);
    expect(timerButton(paused).action).toBe('resume');
    expect(timerModeText(paused)).toBe('Fokus pausiert');
    expect(timerButton(appTimer({ focus: { status: 'workDone', phase: 'work' } }, now)).action).toBe('break');
    expect(timerButton(appTimer({ focus: { status: 'breakDone', phase: 'break' } }, now)).action).toBe('next');
    expect(appTimer({ focus: { status: 'idle' } }, now)).toBeNull();
    expect(timerButton(null).action).toBe('start');
  });
});
