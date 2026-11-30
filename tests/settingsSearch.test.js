import { describe, expect, it } from 'vitest';
import { searchSettings, SETTINGS_INDEX } from '../src/lib/data/search.js';

const labels = (q) => searchSettings(q).map((r) => r.label);

describe('settings search', () => {
  it('finds settings by their name', () => {
    expect(labels('Cloud')[0]).toBe('Cloud');
    expect(labels('stundenplan')[0]).toBe('Stundenplan');
    expect(labels('back')[0]).toBe('Backup');
  });

  it('finds settings by words people type for them', () => {
    expect(labels('widget')).toEqual(expect.arrayContaining(['Desktop-Widget', 'Seelen-UI-Widget einrichten']));
    expect(labels('seelen')[0]).toBe('Seelen-UI-Widget einrichten');
    expect(labels('dark mode')[0]).toBe('Darstellung');
    expect(labels('farbe')[0]).toBe('Akzentfarbe');
    expect(labels('export')[0]).toBe('Backup');
    expect(labels('sync')[0]).toBe('Cloud');
    expect(labels('ki')[0]).toBe('Lokale KI');
    expect(labels('mail')[0]).toBe('Erinnerungen');
  });

  it('links to the card on the settings page, or to its own page', () => {
    expect(searchSettings('stundenplan')[0].href).toBe('#/settings?section=settings-schedule');
    expect(searchSettings('seelen')[0].href).toBe('#/settings/widget');
  });

  it('returns nothing for an empty or unrelated query and respects the limit', () => {
    expect(searchSettings('')).toEqual([]);
    expect(searchSettings('xyzzy')).toEqual([]);
    expect(searchSettings('e', 3).length).toBeLessThanOrEqual(3);
  });

  it('has unique ids', () => {
    expect(new Set(SETTINGS_INDEX.map((e) => e.id)).size).toBe(SETTINGS_INDEX.length);
  });
});
