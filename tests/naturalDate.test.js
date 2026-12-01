import { describe, expect, it } from 'vitest';
import { parseCapture } from '../src/lib/data/naturalDate.js';

// Monday 2026-12-07, 10:00
const NOW = new Date(2026, 11, 7, 10, 0);
const state = { modules: [{ id: 'm1', code: 'M294', title: 'Frontend' }, { id: 'm2', code: 'DE', title: 'Deutsch' }] };

describe('quick capture words', () => {
  it('reads relative days and weekdays', () => {
    expect(parseCapture('Blatt 3 morgen', state, NOW)).toMatchObject({ title: 'Blatt 3', dueDate: '2026-12-08' });
    expect(parseCapture('Vokabeln bis fr', state, NOW)).toMatchObject({ title: 'Vokabeln', dueDate: '2026-12-11' });
    expect(parseCapture('Lesen Montag', state, NOW).dueDate).toBe('2026-12-14');
    expect(parseCapture('Projekt nächste Woche', state, NOW)).toMatchObject({ title: 'Projekt', dueDate: '2026-12-14' });
    expect(parseCapture('Aufsatz in 3 Tagen', state, NOW)).toMatchObject({ title: 'Aufsatz', dueDate: '2026-12-10' });
    expect(parseCapture('Vortrag in 2 Wochen', state, NOW).dueDate).toBe('2026-12-21');
  });

  it('reads dates and rolls a past date to next year', () => {
    expect(parseCapture('Test am 12.12.', state, NOW)).toMatchObject({ title: 'Test', dueDate: '2026-12-12' });
    expect(parseCapture('Abgabe 3.1.', state, NOW).dueDate).toBe('2027-01-03');
    expect(parseCapture('Abgabe 31.2.', state, NOW).dueDate).toBeNull();
  });

  it('reads module codes, importance and estimates', () => {
    const r = parseCapture('M294 Auftrag 4 morgen 45min !', state, NOW);
    expect(r).toMatchObject({ title: 'Auftrag 4', moduleId: 'm1', dueDate: '2026-12-08', estimateMinutes: 45, important: true });
    expect(parseCapture('#de Gedicht 1h', state, NOW)).toMatchObject({ title: 'Gedicht', moduleId: 'm2', estimateMinutes: 60 });
    expect(parseCapture('Lernen wichtig', state, NOW)).toMatchObject({ title: 'Lernen', important: true });
  });

  it('leaves ordinary words alone', () => {
    const r = parseCapture('Mo und Di Notizen vergleichen', state, NOW);
    // Only the first date word is taken.
    expect(r.dueDate).toBe('2026-12-14');
    expect(r.title).toBe('und Di Notizen vergleichen');
    expect(parseCapture('de Text lesen', state, NOW).moduleId).toBeNull();
  });
});
