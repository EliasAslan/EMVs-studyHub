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
    expect(labels('ki')[0]).toBe('KI-Assistent');
    expect(labels('mail')[0]).toBe('Erinnerungen');
  });

  it('links to the card on the settings page, or to its own page', () => {
    expect(searchSettings('stundenplan')[0].href).toBe('#/settings/schedule?section=settings-schedule');
    expect(searchSettings('pomodoro')[0].href).toBe('#/settings/study?section=settings-focus');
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

import { parseHash } from '../src/lib/router.js';
import { SETTINGS_CATEGORIES, categoryForSection, categoryHref } from '../src/lib/data/settingsNav.js';

describe('settings pages', () => {
  it('gives every category its own address', () => {
    expect(parseHash('#/settings')).toMatchObject({ name: 'settings', section: 'overview' });
    expect(parseHash('#/settings/schedule')).toMatchObject({ name: 'settings', section: 'schedule', path: '/settings/schedule' });
    expect(parseHash('#/settings/widget')).toMatchObject({ name: 'widget' });
    expect(parseHash('#/settings/nonsense')).toMatchObject({ name: 'settings', section: 'overview' });
    expect(parseHash('#/settings/data?section=settings-cloud').query.section).toBe('settings-cloud');
  });

  it('finds the page for every card, so old links still work', () => {
    expect(categoryForSection('settings-schedule')).toBe('schedule');
    expect(categoryForSection('settings-cloud')).toBe('data');
    expect(categoryForSection('settings-focus')).toBe('study');
    expect(categoryHref('overview')).toBe('#/settings');
    // The widget category leads to the desktop app's page (download, Seelen widget).
    expect(categoryHref('widget')).toBe('#/desktop');
    const sections = SETTINGS_CATEGORIES.flatMap((c) => c.sections);
    expect(new Set(sections).size).toBe(sections.length);
  });
});
