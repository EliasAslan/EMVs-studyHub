import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const outDir = 'C:/Users/e3953/AppData/Local/Temp/opencode/design';
fs.mkdirSync(outDir, { recursive: true });

const now = Date.now();
const pad = (n) => String(n).padStart(2, '0');
const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = new Date();
const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
const todayK = key(today);
const tomorrowK = key(addDays(today, 1));
const dow = addDays(today, 1).getDay() === 0 ? 7 : addDays(today, 1).getDay();

function seed(theme, accent) {
  return {
    schemaVersion: 1,
    programs: [
      { id: 'program-emvs', name: 'EMVs', code: 'EMVs', accent: '#2b2b28', order: 0, createdAt: now, updatedAt: now },
      { id: 'program-bm', name: 'BM', code: 'BM', accent: '#8a6d3b', order: 1, createdAt: now, updatedAt: now },
    ],
    modules: [
      { id: 'm1', programId: 'program-emvs', code: 'M294', title: 'Mathematik', accent: '#2b2b28', order: 0, createdAt: now, updatedAt: now },
      { id: 'm2', programId: 'program-emvs', code: 'M114', title: 'Physik', accent: '#8a6d3b', order: 1, createdAt: now, updatedAt: now },
    ],
    topics: [],
    notes: [
      { id: 'n1', moduleId: 'm1', title: 'Quadratische Gleichungen', body: 'Mitternachtsformel: x = (-b ± √(b²-4ac)) / 2a. Die Diskriminante bestimmt die Anzahl der Lösungen.', type: 'summary', attachments: [], createdAt: now - 3 * 86400000, updatedAt: now - 3600000 },
    ],
    homework: [
      { id: 'h1', moduleId: 'm1', topicId: null, title: 'Mathematik-Übung 4.2', dueDate: todayK, done: false, doneAt: null, recurrence: null, createdAt: now - 86400000, updatedAt: now - 86400000 },
      { id: 'h2', moduleId: 'm2', topicId: null, title: 'Physik-Versuchsprotokoll', dueDate: tomorrowK, done: false, doneAt: null, recurrence: null, createdAt: now - 2 * 86400000, updatedAt: now - 2 * 86400000 },
    ],
    exams: [
      { id: 'e1', moduleId: 'm1', topicIds: [], title: 'Prüfung Mathematik', date: key(addDays(today, 3)), notes: 'Kapitel 1–4', grade: null, gradeNote: '', createdAt: now - 86400000, updatedAt: now - 86400000 },
    ],
    links: [
      { id: 'l1', moduleId: 'm1', label: 'Mathe-Formelsammlung', url: 'https://example.com/mathe', kind: 'website', color: '#2563eb', order: 0, createdAt: now, updatedAt: now },
    ],
    lessons: [
      { id: 'le1', dayOfWeek: dow, start: '08:15', end: '09:45', moduleId: 'm1', label: 'Mathematik', room: 'A102', createdAt: now, updatedAt: now },
    ],
    checklistItems: [
      { id: 'studied', text: 'studiert heute', kind: 'studied', order: 0, createdAt: now, updatedAt: now },
    ],
    checklist: { date: todayK, checked: {} },
    tombstones: [],
    settings: {
      theme, accent, navCollapsed: false, email: '', emailReminders: false, remindersDay: 5,
      remindersContent: 'todo', lastExportAt: null, changeCount: 0, widgetAutoSave: false,
      currentProgramId: 'program-emvs', updatedAt: 0,
    },
  };
}

async function launch() {
  try {
    return await chromium.launch({ channel: 'msedge', headless: true });
  } catch {
    return await chromium.launch({ headless: true });
  }
}

const browser = await launch();

async function shot(theme, accent, route, name) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.error('PAGE EXCEPTION:', e.message));
  await page.addInitScript((s) => localStorage.setItem('studyhub_v1', JSON.stringify(s)), seed(theme, accent));
  await page.goto(`http://localhost:5173/#${route}`, { waitUntil: 'load' });
  await page.waitForTimeout(700);

  const applied = await page.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    accent: document.documentElement.dataset.accent,
    accentVar: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),
  }));

  const file = path.join(outDir, `${name}.png`);
  if (route === '/settings') {
    const section = page.locator('#settings-theme');
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await page.screenshot({ path: file, fullPage: false });
  } else {
    await page.screenshot({ path: file, fullPage: false });
  }
  await context.close();
  return { file, applied };
}

const results = {};
results.settingsLight = await shot('light', 'ink', '/settings', 'settings-accents-light');
results.settingsDark = await shot('dark', 'ink', '/settings', 'settings-accents-dark');
results.homeIndigo = await shot('light', 'indigo', '/', 'today-indigo-light');
results.homeOchre = await shot('light', 'ochre', '/', 'today-ochre-light');
results.homeIndigoDark = await shot('dark', 'indigo', '/', 'today-indigo-dark');
results.homeOchreDark = await shot('dark', 'ochre', '/', 'today-ochre-dark');

await browser.close();
console.log(JSON.stringify(results, null, 2));
