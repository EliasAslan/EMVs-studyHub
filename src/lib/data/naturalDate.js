/**
 * Quick capture understands a few words in the title, locally and without
 * AI: dates ("morgen", "fr", "nächste Woche", "in 3 Tagen", "12.12."), a
 * module code ("M294"), "!" or "wichtig", and a time estimate ("30min",
 * "1h"). The recognised words are removed from the title. Pure.
 */

import { addDays, todayKey, dateKey, isValidDateKey } from './dates.js';

const WEEKDAYS = [
  ['mo', 'montag', 1],
  ['di', 'dienstag', 2],
  ['mi', 'mittwoch', 3],
  ['do', 'donnerstag', 4],
  ['fr', 'freitag', 5],
  ['sa', 'samstag', 6],
  ['so', 'sonntag', 7],
];

function isoDow(key) {
  const [y, m, d] = key.split('-').map(Number);
  const day = new Date(y, m - 1, d).getDay();
  return day === 0 ? 7 : day;
}

/** Next date (after today) that falls on ISO weekday `dow`. */
function nextWeekday(today, dow) {
  const diff = (dow - isoDow(today) + 7) % 7 || 7;
  return addDays(today, diff);
}

/** "12.12." / "12.12.26" / "12.12.2026" → key; past dates without a year roll over. */
function explicitDate(text, today) {
  const m = /^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})?$/.exec(text);
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  let year = m[3] ? Number(m[3].length === 2 ? `20${m[3]}` : m[3]) : Number(today.slice(0, 4));
  let key = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  if (!isValidDateKey(key)) return null;
  if (!m[3] && key < today) {
    year += 1;
    key = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }
  return isValidDateKey(key) ? key : null;
}

/**
 * @param {string} input   raw title
 * @param {{modules?: Array}} state
 * @returns {{title, dueDate, moduleId, important, estimateMinutes, matched: string[]}}
 */
export function parseCapture(input, state = {}, now = new Date()) {
  const today = todayKey(now);
  const out = { title: '', dueDate: null, moduleId: null, important: false, estimateMinutes: null, matched: [] };
  let words = String(input || '').split(/\s+/).filter(Boolean);
  const lower = () => words.map((w) => w.toLowerCase().replace(/[,;]$/, ''));
  const take = (start, count, label) => {
    out.matched.push(label || words.slice(start, start + count).join(' '));
    words.splice(start, count);
  };

  // Multi-word phrases first.
  for (let i = 0; i < words.length && !out.dueDate; i++) {
    const w = lower();
    const prefix = w[i] === 'bis' || w[i] === 'am' ? 1 : 0;
    const a = w[i + prefix];
    const b = w[i + prefix + 1];
    if ((a === 'nächste' || a === 'naechste' || a === 'nächsten') && (b === 'woche' || b === 'montag')) {
      out.dueDate = nextWeekday(today, 1);
      take(i, prefix + 2);
    } else if (a === 'in' && /^\d{1,3}$/.test(b || '') && /^(tag|tagen|tage|woche|wochen)$/.test(w[i + prefix + 2] || '')) {
      const n = Number(b);
      out.dueDate = addDays(today, /^woche/.test(w[i + prefix + 2]) ? n * 7 : n);
      take(i, prefix + 3);
    }
  }

  // Single words.
  for (let i = 0; i < words.length; i++) {
    const raw = words[i];
    const w = raw.toLowerCase().replace(/[,;]$/, '');
    if (!out.dueDate) {
      let date = null;
      if (w === 'heute') date = today;
      else if (w === 'morgen') date = addDays(today, 1);
      else if (w === 'übermorgen' || w === 'uebermorgen') date = addDays(today, 2);
      else {
        const wd = WEEKDAYS.find(([short, long]) => w === short || w === long || w === `${short}.`);
        if (wd) date = nextWeekday(today, wd[2]);
        else date = explicitDate(w, today);
      }
      if (date) {
        // "bis fr" / "am 12.12.": drop the little word before it too.
        const prev = (words[i - 1] || '').toLowerCase();
        const start = prev === 'bis' || prev === 'am' ? i - 1 : i;
        out.dueDate = date;
        take(start, i - start + 1);
        i = start - 1;
        continue;
      }
    }
    if (w === '!' || w === 'wichtig' || w === '!!') {
      out.important = true;
      take(i, 1);
      i -= 1;
      continue;
    }
    const est = /^(\d{1,3})(min|m|h|std)$/.exec(w);
    if (est && !out.estimateMinutes) {
      const n = Number(est[1]);
      out.estimateMinutes = est[2] === 'h' || est[2] === 'std' ? n * 60 : n;
      take(i, 1);
      i -= 1;
      continue;
    }
    if (!out.moduleId) {
      const code = w.replace(/^#/, '');
      const mod = (state.modules || []).find((m) => m.code && m.code.toLowerCase() === code);
      if (mod && (raw.startsWith('#') || /\d/.test(code) || raw === raw.toUpperCase())) {
        out.moduleId = mod.id;
        take(i, 1, mod.code);
        i -= 1;
      }
    }
  }
  if (/!$/.test(words[words.length - 1] || '') && !out.important) {
    out.important = true;
    words[words.length - 1] = words[words.length - 1].replace(/!+$/, '');
  }
  out.title = words.join(' ').replace(/\s+/g, ' ').trim();
  return out;
}

export { dateKey };
