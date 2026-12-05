import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildSnapshot, normalizeWidgetDisplay, WIDGET_DISPLAY_DEFAULTS } from '../src/lib/data/widgetSnapshot.js';

const NOW = new Date(2026, 10, 10, 8, 15, 0);
const widgetFile = (name) => readFileSync(new URL(`../desktop/Seelen-StudyHub/${name}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const publicFile = (name) => readFileSync(new URL(`../public/seelen/${name}`, import.meta.url), 'utf8');

describe('widget snapshot for Seelen UI', () => {
  const state = {
    homework: [
      { id: 'a', title: 'Überfällig', dueDate: '2026-11-08', done: false },
      { id: 'b', title: 'Heute', dueDate: '2026-11-10', done: false },
      { id: 'c', title: 'Später', dueDate: '2026-11-14', done: false },
      { id: 'd', title: 'Erledigt', dueDate: '2026-11-10', done: true },
    ],
    exams: [{ id: 'e', title: 'LB1', date: '2026-11-20' }],
    checklistItems: [{ id: 'studied', text: 'studiert heute', kind: 'studied' }],
    checklist: { date: '2026-11-10', checked: { studied: true } },
  };

  it('lists what is due today or overdue, oldest first', () => {
    const snap = buildSnapshot(state, NOW);
    expect(snap.today.map((t) => t.title)).toEqual(['Überfällig', 'Heute']);
    expect(snap.today[0].overdue).toBe(true);
  });

  it('reports checklist progress for today', () => {
    const snap = buildSnapshot(state, NOW);
    expect(snap.checklist.total).toBeGreaterThan(0);
    expect(snap.checklist.done).toBe(1);
  });

  it('keeps the v1 fields older readers (Rainmeter) depend on', () => {
    const snap = buildSnapshot(state, NOW);
    expect(snap.version).toBe(1);
    expect(snap.openHomeworkCount).toBe(3);
    expect(snap.deadlines.length).toBeLessThanOrEqual(3);
    expect(snap.nextExam.title).toBe('LB1');
  });

  it('turns a running timer into an end time and leaves notes out', () => {
    const snap = buildSnapshot(state, NOW, {
      focus: { timer: { phase: 'work', status: 'running', durationMs: 1500000, remainingMs: 600000, now: 1000 }, minutesToday: 50, task: 'Heute' },
    });
    expect(snap.focus).toMatchObject({ phase: 'work', status: 'running', endsAt: 601000, minutesToday: 50, task: 'Heute' });
    expect(JSON.stringify(snap)).not.toMatch(/body|grade|email/i);
  });

  it('has no focus block without timer data and an idle one with only minutes', () => {
    expect(buildSnapshot(state, NOW).focus).toBeNull();
    expect(buildSnapshot(state, NOW, { focus: { minutesToday: 25 } }).focus).toMatchObject({ status: 'idle', minutesToday: 25 });
  });

  it('normalizes display preferences and rejects junk', () => {
    expect(normalizeWidgetDisplay(undefined)).toEqual(normalizeWidgetDisplay(WIDGET_DISPLAY_DEFAULTS));
    const d = normalizeWidgetDisplay({ accent: 'red; background:url(x)', refreshMinutes: 2, staleHours: 999, sections: { today: false, focus: 'no' } });
    expect(d.accent).toBe('#3987f6');
    expect(d.refreshMinutes).toBe(1);
    expect(d.staleHours).toBe(24);
    expect(d.sections.today).toBe(false);
    expect(d.sections.focus).toBe(true);
    expect(normalizeWidgetDisplay({ accent: '#14B8A6' }).accent).toBe('#14b8a6');
  });

  it('keeps the island behaviour switches and defaults them on', () => {
    expect(normalizeWidgetDisplay(undefined)).toMatchObject({ hoverPeek: true, autoPeek: true, theme: "dark" });
    expect(normalizeWidgetDisplay({ hoverPeek: false, autoPeek: 'nein', theme: 'light' })).toMatchObject({ hoverPeek: false, autoPeek: true, theme: 'light' });
    expect(normalizeWidgetDisplay({ theme: 'sepia' }).theme).toBe('dark');
  });

  it('sends the Pomodoro round length for the widget timer', () => {
    const snap = buildSnapshot(state, NOW, { focus: { minutesToday: 0, workMinutes: 45, breakMinutes: 5 } });
    expect(snap.focus).toMatchObject({ workMinutes: 45, breakMinutes: 5 });
    expect(buildSnapshot(state, NOW, { focus: { workMinutes: 999 } }).focus.workMinutes).toBeNull();
  });

  it('keeps the pill pin and rejects unknown ones', () => {
    expect(normalizeWidgetDisplay(undefined).pillPin).toBe('auto');
    expect(normalizeWidgetDisplay({ pillPin: 'exam' }).pillPin).toBe('exam');
    expect(normalizeWidgetDisplay({ pillPin: 'everything' }).pillPin).toBe('auto');
  });

  it('sends ids and checklist items so the widget can tick them', () => {
    const snap = buildSnapshot(state, NOW);
    expect(snap.today[0].id).toBe('a');
    expect(snap.checklist.items.length).toBe(snap.checklist.total);
    expect(snap.checklist.items.find((i) => i.id === 'studied')).toMatchObject({ checked: true });
    expect(snap.checklist.items.find((i) => i.id === 'hw:b')).toMatchObject({ text: 'Heute', checked: false, kind: 'homework' });
  });
});

describe('Seelen widget bundle in public/seelen', () => {
  it('is built from the current widget sources (run npm run bundle in desktop/Seelen-StudyHub)', () => {
    const hash = createHash('sha256');
    // Same list as SOURCES in desktop/Seelen-StudyHub/scripts/bundle.mjs.
    for (const file of ['index.html', 'index.js', 'index.css', 'metadata.yml', 'package.json', 'src/state.js', 'src/placement.js', 'src/content.js', 'src/link.js', 'src/foreground.js']) {
      hash.update(file + '\n' + widgetFile(file) + '\n');
    }
    const expected = hash.digest('hex').slice(0, 16);
    const version = JSON.parse(publicFile('version.json'));
    expect(version.hash).toBe(expected);
    expect(version.version).toBe(JSON.parse(widgetFile('package.json')).version);
  });

  it('is one self-contained file with the widget id and version', () => {
    const yml = publicFile('studyhub-widget.yml');
    const { version } = JSON.parse(publicFile('version.json'));
    expect(yml).toContain('id: "@eliasaslan/studyhub-card"');
    expect(yml).toContain(`version: "${version}"`);
    expect(yml).not.toContain('!include');
    expect(yml).toMatch(/^html: \|2-$/m);
    expect(yml).toMatch(/^js: \|2-$/m);
    expect(yml).toMatch(/^css: \|2-$/m);
    for (const key of ['position', 'edge-offset', 'edge-gap', 'monitor', 'collapse-after', 'hover-preview', 'stay-while-timer', 'layer', 'dock-on-maximized', 'shadow', 'motion', 'app-url', 'live-link']) {
      expect(yml).toContain('key: ' + key);
    }
    expect(yml.match(/- group:/g)).toHaveLength(5);
    // Seelen reads the setting kinds by their exact names (Switch, Select, ...).
    expect(yml).not.toMatch(/^\s*- type: [a-z]/m);
  });

  it('builds the three island layers and keeps the closed ones inert', () => {
    const html = widgetFile('index.html');
    for (const id of ['pill', 'peek', 'panel', 'handle', 'sync-apply', 'dock', 'seelen-settings']) expect(html).toContain(`id="${id}"`);
    expect(html).toMatch(/id="peek"[^>]*\binert\b/);
    expect(html).toMatch(/id="panel"[^>]*\binert\b/);
    expect(widgetFile('index.css')).toMatch(/prefers-reduced-motion: reduce/);
    expect(widgetFile('index.css')).toMatch(/:root\[data-motion="reduced"\]/);
  });
});
