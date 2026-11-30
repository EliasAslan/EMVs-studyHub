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
    expect(d.accent).toBe('#6366f1');
    expect(d.refreshMinutes).toBe(1);
    expect(d.staleHours).toBe(24);
    expect(d.sections.today).toBe(false);
    expect(d.sections.focus).toBe(true);
    expect(normalizeWidgetDisplay({ accent: '#14B8A6' }).accent).toBe('#14b8a6');
  });

  it('keeps the island behaviour switches and defaults them on', () => {
    expect(normalizeWidgetDisplay(undefined)).toMatchObject({ hoverPeek: true, autoPeek: true });
    expect(normalizeWidgetDisplay({ hoverPeek: false, autoPeek: 'nein' })).toMatchObject({ hoverPeek: false, autoPeek: true });
  });
});

describe('Seelen widget bundle in public/seelen', () => {
  it('is built from the current widget sources (run npm run bundle in desktop/Seelen-StudyHub)', () => {
    const hash = createHash('sha256');
    for (const file of ['index.html', 'index.js', 'index.css', 'metadata.yml', 'package.json']) {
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
    expect(yml).toContain('key: always-on-top');
  });

  it('builds the three island layers and keeps the closed ones inert', () => {
    const html = widgetFile('index.html');
    for (const id of ['pill', 'peek', 'panel']) expect(html).toContain(`id="${id}"`);
    expect(html).toMatch(/id="peek"[^>]*\binert\b/);
    expect(html).toMatch(/id="panel"[^>]*\binert\b/);
    expect(widgetFile('index.css')).toMatch(/prefers-reduced-motion: reduce/);
  });
});
