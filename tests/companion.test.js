import { describe, it, expect, vi } from 'vitest';
import { normalizeState } from '../src/lib/data/entities.js';
import { MODES, SHAPES, CAPTION_CLEAR, placeWindow, windowPlacement, stageLayout, normalizePrefs, islandContent, dueReminders, isNewerVersion } from '../desktop/companion/src/logic.js';
import { createFileAdapter } from '../desktop/companion/src/fileStorage.js';
import { pickCompanionRelease, formatBytes } from '../src/lib/services/companionRelease.js';
import { createWorkTimer, pauseTimerState, STATUS } from '../src/lib/services/pomodoro.js';

const work = { x: 0, y: 0, width: 1920, height: 1040 };
const at = (h, m = 0) => new Date(2026, 11, 2, h, m);

describe('placeWindow', () => {
  it('puts the stage flush on the top edge, centred, by default', () => {
    const p = placeWindow(normalizePrefs({}), 'stage', work);
    expect(p).toEqual({ x: (1920 - MODES.stage.width) / 2, y: 0, width: MODES.stage.width, height: MODES.stage.height });
  });

  it('pins the top right corner to the edge; the panel keeps a margin', () => {
    const stage = placeWindow(normalizePrefs({ position: 'top-right' }), 'stage', work);
    expect(stage.x + stage.width).toBe(1920);
    expect(stage.y).toBe(0);
    const panel = placeWindow(normalizePrefs({ position: 'top-right' }), 'panel', work);
    expect(panel.x + panel.width).toBe(1920 - 8);
    expect(panel.y).toBe(8);
  });

  it('never leaves the work area', () => {
    const p = placeWindow(normalizePrefs({}), 'panel', { x: 0, y: 0, width: 800, height: 500 });
    expect(p.x).toBeGreaterThanOrEqual(0);
    expect(p.y).toBeGreaterThanOrEqual(0);
  });

  it('works on a second screen with an offset', () => {
    const p = placeWindow(normalizePrefs({}), 'stage', { x: 1920, y: 0, width: 1280, height: 680 });
    expect(p.x).toBe(1920 + (1280 - MODES.stage.width) / 2);
  });

  it('tells the shell the edge and alignment, not pixels (it scales per monitor)', () => {
    expect(windowPlacement(normalizePrefs({}), 'notch')).toMatchObject({ edgeBottom: false, alignRight: false, margin: 0 });
    expect(windowPlacement(normalizePrefs({ position: 'top-right' }), 'panel')).toMatchObject({ edgeBottom: false, alignRight: true, margin: 8 });
  });
});

describe('stageLayout', () => {
  const prefs = normalizePrefs({});
  const inside = (outer, inner) =>
    inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.width <= outer.x + outer.width && inner.y + inner.height <= outer.y + outer.height;

  it('keeps every shape inside the stage window', () => {
    for (const position of ['top-center', 'top-right']) {
      for (const state of ['notch', 'pill', 'expanded']) {
        const { rect, stage } = stageLayout(normalizePrefs({ position }), state);
        expect(inside({ x: 0, y: 0, width: stage.width, height: stage.height }, rect)).toBe(true);
      }
    }
  });

  it('touches the screen edge with the notch and centres it', () => {
    const { rect, stage } = stageLayout(prefs, 'notch');
    expect(rect.y).toBe(0);
    expect(rect.x + rect.width / 2).toBe(stage.width / 2);
    expect(rect.height).toBe(SHAPES.notch.height);
  });

  it('keeps the notch at the top edge in every position', () => {
    for (const position of ['top-center', 'top-right', 'bottom-right']) {
      expect(stageLayout(normalizePrefs({ position }), 'notch').rect.y).toBe(0);
      expect(windowPlacement(normalizePrefs({ position }), 'stage').edgeBottom).toBe(false);
    }
  });

  it('top right: nothing takes the mouse over the caption buttons of a maximised window', () => {
    const prefs = normalizePrefs({ position: 'top-right' });
    for (const state of ['notch', 'pill', 'expanded']) {
      const { hit, rect, stage } = stageLayout(prefs, state);
      expect(hit.x + hit.width).toBeLessThanOrEqual(stage.width - CAPTION_CLEAR);
      expect(rect.x + rect.width).toBeLessThanOrEqual(stage.width - CAPTION_CLEAR);
    }
  });

  it('keeps the notch mouse area thin, so title bars below stay usable', () => {
    expect(stageLayout(prefs, 'notch').hit.height).toBeLessThanOrEqual(10);
  });

  it('gives the notch a larger mouse area than the bar, and the pill covers it', () => {
    const notch = stageLayout(prefs, 'notch');
    const pill = stageLayout(prefs, 'pill');
    expect(notch.hit.height).toBeGreaterThan(notch.rect.height);
    expect(inside(notch.hit, notch.rect)).toBe(true);
    // The pointer that opened the pill is still over it, so it does not flicker back.
    expect(inside(pill.hit, notch.hit)).toBe(true);
    expect(inside(pill.hit, pill.rect)).toBe(true);
  });

  it('takes the whole stage when expanded (centred), so clicks beside it fold it back', () => {
    const { hit, stage } = stageLayout(prefs, 'expanded');
    expect(hit).toEqual({ x: 0, y: 0, width: stage.width, height: stage.height });
  });
});

describe('normalizePrefs', () => {
  it('falls back to defaults for junk', () => {
    expect(normalizePrefs({ position: 'nowhere', anchor: { x: 'a' }, onTop: 'no' })).toMatchObject({ position: 'top-center', onTop: true });
    expect(normalizePrefs(null).reminded).toEqual({ date: null, keys: [] });
  });

  it('turns a hand-placed island from 1.0 into the notch at the top', () => {
    expect(normalizePrefs({ position: 'free', anchor: { x: 10, y: 10 } }).position).toBe('top-center');
  });

  it('moves the old bottom-right corner to the top right and keeps the notch on top', () => {
    expect(normalizePrefs({ position: 'bottom-right', onTop: false })).toMatchObject({ position: 'top-right', onTop: true });
  });
});

describe('islandContent', () => {
  const state = normalizeState({
    modules: [{ id: 'm', code: 'MAT', title: 'Mathematik' }],
    lessons: [{ id: 'l', dayOfWeek: 3, start: '08:00', end: '09:30', moduleId: 'm', room: 'B2' }],
    homework: [{ id: 'hw', title: 'Aufgaben S. 84', dueDate: '2026-12-03' }],
    sessions: [{ id: 's', title: 'Üben', date: '2026-12-02', start: '15:00', minutes: 45 }],
  });

  it('asks to connect when not linked', () => {
    expect(islandContent({ state, timer: null, now: at(10), linked: false }).kind).toBe('setup');
  });

  it('shows a running round first, with the linked title and the time left', () => {
    const timer = createWorkTimer({ minutes: 25, now: at(10).getTime(), link: { kind: 'homework', id: 'hw' } });
    const c = islandContent({ state, timer, now: new Date(at(10).getTime() + 60_000) });
    expect(c).toMatchObject({ kind: 'timer', title: 'Aufgaben S. 84', value: '24:00' });
    const paused = islandContent({ state, timer: pauseTimerState(timer, at(10).getTime() + 1000), now: at(10, 5) });
    expect(paused).toMatchObject({ kind: 'timer', detail: 'Pausiert', paused: true });
  });

  it('then a session now or within 15 minutes, then the lesson now', () => {
    expect(islandContent({ state, timer: null, now: at(14, 50) })).toMatchObject({ kind: 'session', detail: 'Lernzeit in 10 Min' });
    expect(islandContent({ state, timer: null, now: at(15, 10) })).toMatchObject({ kind: 'session', detail: 'Lernzeit bis 15:45' });
    expect(islandContent({ state, timer: null, now: at(8, 30) })).toMatchObject({ kind: 'lesson', title: 'Mathematik', detail: 'bis 09:30 · B2' });
  });

  it('otherwise the next action, or a quiet line', () => {
    const primary = { title: 'Aufgaben S. 84', reasons: ['Morgen fällig'] };
    expect(islandContent({ state, timer: null, now: at(12), primary })).toMatchObject({ kind: 'next', detail: 'Morgen fällig' });
    expect(islandContent({ state, timer: null, now: at(12) }).kind).toBe('idle');
  });

  it('marks a finished round', () => {
    const timer = { ...createWorkTimer({ minutes: 25, now: at(10).getTime() }), status: STATUS.workDone };
    expect(islandContent({ state, timer, now: at(11) }).kind).toBe('timer-done');
  });
});

describe('dueReminders', () => {
  const state = normalizeState({
    sessions: [{ id: 's', title: 'Üben', date: '2026-12-02', start: '15:00', minutes: 45 }],
    exams: [{ id: 'e', title: 'Funktionen', date: '2026-12-03', time: '08:00' }],
  });

  it('reminds five minutes before a session, once', () => {
    expect(dueReminders(state, at(14, 50))).toHaveLength(0);
    const due = dueReminders(state, at(14, 56));
    expect(due).toHaveLength(1);
    expect(due[0]).toMatchObject({ title: 'Lernzeit in 4 Min', body: 'Üben' });
    expect(dueReminders(state, at(14, 57), [due[0].key])).toHaveLength(0);
  });

  it('reminds of tomorrow\'s exam from 18:00', () => {
    expect(dueReminders(state, at(17, 59)).some((r) => r.title === 'Prüfung morgen')).toBe(false);
    expect(dueReminders(state, at(18, 0)).find((r) => r.title === 'Prüfung morgen')?.body).toBe('Funktionen um 08:00');
  });
});

describe('isNewerVersion', () => {
  it('compares tags and plain versions', () => {
    expect(isNewerVersion('companion-v1.2.0', '1.1.9')).toBe(true);
    expect(isNewerVersion('1.0.0', '1.0.0')).toBe(false);
    expect(isNewerVersion('v1.0.10', '1.0.9')).toBe(true);
    expect(isNewerVersion('0.9', '1.0.0')).toBe(false);
  });
});

describe('createFileAdapter', () => {
  function fakeShell(files = {}, backups = {}) {
    const disk = { ...files };
    const writes = [];
    const invoke = vi.fn(async (cmd, args) => {
      if (cmd === 'store_read_all') return { ...disk };
      if (cmd === 'store_read_backup') return backups[args.key] ?? null;
      if (cmd === 'store_write') {
        writes.push(args);
        if (args.value === null) delete disk[args.key];
        else disk[args.key] = args.value;
        return null;
      }
      throw new Error(cmd);
    });
    return { invoke, disk, writes };
  }

  it('reads documents and writes changes to disk shortly after', async () => {
    const shell = fakeShell({ studyhub_v1: JSON.stringify({ a: 1 }) });
    const adapter = await createFileAdapter(shell.invoke);
    expect(adapter.getItem('studyhub_v1')).toEqual({ a: 1 });
    expect(adapter.setItem('studyhub_v1', { a: 2 })).toBe(true);
    adapter.setItem('studyhub_v1', { a: 3 });
    // Read-your-writes before the file is written.
    expect(adapter.getItem('studyhub_v1')).toEqual({ a: 3 });
    await adapter.flush();
    expect(JSON.parse(shell.disk.studyhub_v1)).toEqual({ a: 3 });
    expect(shell.writes).toHaveLength(1);
  });

  it('falls back to the backup when a document is broken', async () => {
    const shell = fakeShell({ studyhub_v1: '{"a":' }, { studyhub_v1: '{"a":0}' });
    const adapter = await createFileAdapter(shell.invoke);
    expect(adapter.recovered).toEqual(['studyhub_v1']);
    expect(adapter.getItem('studyhub_v1')).toEqual({ a: 0 });
  });

  it('reports an unreadable document as a storage error', async () => {
    const shell = fakeShell({ studyhub_v1: 'nope' });
    const adapter = await createFileAdapter(shell.invoke);
    expect(() => adapter.getItem('studyhub_v1')).toThrow(/PARSE_FAILED/);
  });

  it('removes documents and reports write failures', async () => {
    const shell = fakeShell({ studyhub_timer_v1: '{}' });
    const adapter = await createFileAdapter(shell.invoke);
    adapter.removeItem('studyhub_timer_v1');
    await adapter.flush();
    expect(shell.disk.studyhub_timer_v1).toBeUndefined();

    const errors = [];
    adapter.onError((e) => errors.push(e));
    shell.invoke.mockImplementationOnce(async () => {
      throw new Error('disk full');
    });
    adapter.setItem('studyhub_v1', { b: 1 });
    await adapter.flush();
    expect(errors).toEqual(['disk full']);
    expect(adapter.lastError).toBe('disk full');
  });
});

describe('pickCompanionRelease', () => {
  const asset = (name, size = 4_200_000) => ({ name, size, browser_download_url: `https://example.test/${name}` });

  it('takes the newest published companion release with an installer', () => {
    const picked = pickCompanionRelease([
      { tag_name: 'v2.3.0', published_at: '2026-12-01', assets: [asset('web.zip')] },
      { tag_name: 'companion-v1.1.0', draft: true, published_at: '2026-12-03', assets: [asset('Study Hub_1.1.0_x64-setup.exe')] },
      { tag_name: 'companion-v1.0.0', published_at: '2026-12-02', html_url: 'https://example.test/r', assets: [asset('Study Hub_1.0.0_x64-setup.exe')] },
    ]);
    expect(picked).toMatchObject({ version: '1.0.0', name: 'Study Hub_1.0.0_x64-setup.exe', size: 4_200_000 });
  });

  it('returns null without a usable release', () => {
    expect(pickCompanionRelease([])).toBeNull();
    expect(pickCompanionRelease([{ tag_name: 'companion-v1.0.0', assets: [] }])).toBeNull();
    expect(pickCompanionRelease('junk')).toBeNull();
  });

  it('formats sizes', () => {
    expect(formatBytes(4_200_000)).toBe('4,0 MB');
    expect(formatBytes(900)).toBe('1 KB');
  });
});
