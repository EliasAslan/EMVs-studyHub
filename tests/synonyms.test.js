import { describe, expect, it } from 'vitest';
import { SYNONYM_GROUPS, expandWord, expandQuery, containsTerm } from '../src/lib/data/synonyms.js';
import { matchesQuery, searchAll, searchSettings } from '../src/lib/data/search.js';

describe('synonym groups', () => {
  it('every word finds every other word of its group, both ways', () => {
    for (const group of SYNONYM_GROUPS) {
      for (const word of group) {
        const expanded = expandWord(word);
        for (const other of group) expect(expanded, `${word} -> ${other}`).toContain(other.toLowerCase());
      }
    }
  });

  it('has no duplicate word inside a group', () => {
    for (const group of SYNONYM_GROUPS) expect(new Set(group).size, group[0]).toBe(group.length);
  });

  it('expands word starts of four letters and more, not shorter ones', () => {
    expect(expandWord('prüf')).toContain('exam');
    expect(expandWord('klaus')).toContain('prüfung');
    expect(expandWord('exa')).toEqual(['exa']);
  });

  it('treats known phrases as one term and other queries word by word', () => {
    expect(expandQuery('dark mode')).toHaveLength(1);
    expect(expandQuery('new exam')).toHaveLength(2);
  });

  it('keeps short synonyms from matching inside other words', () => {
    expect(containsTerm('Mail', 'ai')).toBe(false);
    expect(containsTerm('KI Tools', 'ki')).toBe(true);
    expect(containsTerm('einfach erklärt', 'fach')).toBe(false);
    expect(containsTerm('Fachbereich', 'fach')).toBe(true);
    expect(containsTerm('einfach', 'fach', true)).toBe(true);
  });
});

describe('search with synonyms', () => {
  const nav = ['Heute', 'Hausaufgaben', 'Module', 'Notizen', 'Prüfungen', 'Kalender', 'Links', 'Fokus', 'Einstellungen'];
  const navFor = (q) => nav.filter((label) => matchesQuery(label, q));

  it('finds the right page for German and English words', () => {
    const cases = {
      test: 'Prüfungen', exam: 'Prüfungen', klausur: 'Prüfungen', quiz: 'Prüfungen',
      homework: 'Hausaufgaben', task: 'Hausaufgaben', aufgabe: 'Hausaufgaben', todo: 'Hausaufgaben',
      subject: 'Module', fach: 'Module', course: 'Module',
      notes: 'Notizen', mitschrift: 'Notizen',
      calendar: 'Kalender', termin: 'Kalender',
      bookmark: 'Links', lesezeichen: 'Links',
      pomodoro: 'Fokus', timer: 'Fokus', focus: 'Fokus',
      settings: 'Einstellungen', optionen: 'Einstellungen', preferences: 'Einstellungen',
      today: 'Heute', dashboard: 'Heute',
    };
    for (const [query, label] of Object.entries(cases)) expect(navFor(query), query).toContain(label);
  });

  it('matches commands made of two words', () => {
    expect(matchesQuery('Neue Prüfung Erstellen', 'new exam')).toBe(true);
    expect(matchesQuery('Neue Notiz Erstellen', 'create note')).toBe(true);
    expect(matchesQuery('Neue Notiz Erstellen', 'new exam')).toBe(false);
  });

  it('finds content through synonyms but ranks literal hits first', () => {
    const state = {
      notes: [],
      homework: [],
      modules: [],
      links: [],
      exams: [
        { id: 'p', title: 'Prüfung Mathe', date: '2026-12-01' },
        { id: 't', title: 'Test Physik', date: '2026-12-05' },
      ],
    };
    expect(searchAll(state, 'test').exams.map((e) => e.id)).toEqual(['t', 'p']);
    expect(searchAll(state, 'exam').exams.map((e) => e.id)).toEqual(['p', 't']);
  });

  it('finds settings through synonyms', () => {
    expect(searchSettings('appearance')[0].label).toBe('Darstellung');
    expect(searchSettings('notification')[0].label).toBe('Erinnerungen');
    expect(searchSettings('account')[0].label).toBe('Cloud');
    expect(searchSettings('lessons')[0].label).toBe('Stundenplan');
    expect(searchSettings('assistant')[0].label).toBe('KI-Assistent');
  });
});
