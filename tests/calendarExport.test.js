import { describe, expect, it } from 'vitest';
import { buildEvents, buildIcs, icsEscape, foldLine } from '../src/lib/services/calendarExport.js';
import { planPush, eventHash, googleEventId, busyByDate } from '../src/lib/services/calendarSync/diff.js';
import { dateKey } from '../src/lib/data/dates.js';
import { normalizeState } from '../src/lib/data/entities.js';

function sample() {
  return normalizeState({
    modules: [{ id: 'm1', programId: 'program-emvs', code: 'M1', title: 'Mathe' }],
    homework: [
      { id: 'h1', title: 'Blatt; 3, Teil', dueDate: '2026-12-09', moduleId: 'm1' },
      { id: 'h2', title: 'Fertig', dueDate: '2026-12-09', done: true },
    ],
    exams: [
      { id: 'e1', title: 'Test', date: '2026-12-10', time: '08:15', durationMinutes: 90 },
      { id: 'e2', title: 'Ganztag', date: '2026-12-11' },
    ],
    sessions: [
      { id: 's1', title: 'Lernen', date: '2026-12-08', start: '14:00', minutes: 60 },
      { id: 's2', title: 'Offen', date: '2026-12-08', minutes: 30 },
      { id: 's3', title: 'Ausgelassen', date: '2026-12-08', start: '16:00', minutes: 30, status: 'skipped' },
    ],
    lessons: [{ id: 'l1', dayOfWeek: 1, start: '08:00', end: '09:30', moduleId: 'm1', room: 'B1' }],
    settings: { freeDays: [{ from: '2026-12-14', to: '2026-12-14', label: 'Frei' }] },
  });
}

describe('calendar export', () => {
  it('builds events for sessions, exams and open homework in range', () => {
    const ev = buildEvents(sample(), { from: '2026-12-07', to: '2026-12-20' });
    const uids = ev.map((e) => e.uid);
    expect(uids).toContain('session-s1@studyhub');
    expect(uids).toContain('session-s2@studyhub');
    expect(uids).not.toContain('session-s3@studyhub');
    expect(uids).not.toContain('homework-h2@studyhub');
    expect(ev.find((e) => e.uid === 'session-s1@studyhub')).toMatchObject({ allDay: false, startMin: 840, endMin: 900 });
    expect(ev.find((e) => e.uid === 'session-s2@studyhub').allDay).toBe(true);
    expect(ev.find((e) => e.uid === 'exam-e1@studyhub')).toMatchObject({ startMin: 495, endMin: 585 });
    expect(ev.some((e) => e.kind === 'lesson')).toBe(false);
  });

  it('adds lessons per date and skips free days', () => {
    const ev = buildEvents(sample(), { from: '2026-12-07', to: '2026-12-20', include: { lessons: true } });
    const lessons = ev.filter((e) => e.kind === 'lesson').map((e) => e.date);
    expect(lessons).toEqual(['2026-12-07']);
  });

  it('writes valid iCalendar text', () => {
    const ics = buildIcs(sample(), { from: '2026-12-07', to: '2026-12-20' });
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics.trimEnd().endsWith('END:VCALENDAR')).toBe(true);
    expect(ics).toContain('DTSTART:20261208T140000');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261208');
    expect(ics).toContain('DTEND;VALUE=DATE:20261210');
    expect(ics).toContain(String.raw`SUMMARY:Fällig: Blatt\; 3\, Teil`);
    expect(icsEscape('a\nb')).toBe(String.raw`a\nb`);
    const long = 'X'.repeat(160);
    expect(foldLine(long).split('\r\n').every((l) => l.length <= 75)).toBe(true);
  });
});

describe('calendar mirror diff', () => {
  const ev = (uid, summary = 'A') => ({ uid, summary, description: '', date: '2026-12-08', startMin: 600, endMin: 660, allDay: false });

  it('creates, updates, keeps and removes', () => {
    const a = ev('a');
    const b = ev('b');
    const mapping = {
      a: { remoteId: 'ra', hash: eventHash(a) },
      b: { remoteId: 'rb', hash: 'old' },
      gone: { remoteId: 'rg', hash: 'x' },
    };
    const plan = planPush([a, b, ev('c')], mapping);
    expect(plan.keep).toEqual(['a']);
    expect(plan.update.map((u) => u.remoteId)).toEqual(['rb']);
    expect(plan.create.map((c) => c.ev.uid)).toEqual(['c']);
    expect(plan.remove).toEqual([{ uid: 'gone', remoteId: 'rg' }]);
  });

  it('makes stable Google ids in base32hex', () => {
    const id = googleEventId('session-s1@studyhub');
    expect(id).toBe(googleEventId('session-s1@studyhub'));
    expect(id).not.toBe(googleEventId('session-s2@studyhub'));
    expect(id).toMatch(/^[a-v0-9]{5,1024}$/);
  });

  it('splits busy ranges per local day', () => {
    const start = new Date(2026, 11, 8, 22, 0).toISOString();
    const end = new Date(2026, 11, 9, 1, 30).toISOString();
    const byDate = busyByDate([{ start, end, source: 'Google' }], (d) => dateKey(d));
    expect(byDate['2026-12-08']).toEqual([{ start: 1320, end: 1440, source: 'Google' }]);
    expect(byDate['2026-12-09']).toEqual([{ start: 0, end: 90, source: 'Google' }]);
  });
});
