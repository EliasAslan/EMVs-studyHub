/**
 * Synonym groups for search. Every word in a group finds every other word in
 * it, so "test", "exam", "klausur" and "prüfung" all lead to Prüfungen, and
 * English input finds German labels. Pure and DOM-free.
 *
 * Add a word to the group it means; a word may sit in two groups when it is
 * ambiguous ("note" is a Notiz in English and a grade in German).
 */
export const SYNONYM_GROUPS = [
  // places in the app
  ['heute', 'today', 'startseite', 'home', 'übersicht', 'dashboard'],
  ['hausaufgabe', 'hausaufgaben', 'aufgabe', 'aufgaben', 'homework', 'task', 'tasks', 'todo', 'to-do', 'assignment', 'assignments', 'auftrag', 'aufträge'],
  ['prüfung', 'prüfungen', 'test', 'tests', 'exam', 'exams', 'examen', 'klausur', 'klausuren', 'lb', 'leistungsbeurteilung', 'quiz', 'schularbeit'],
  ['modul', 'module', 'modules', 'fach', 'fächer', 'kurs', 'kurse', 'course', 'courses', 'subject', 'subjects'],
  ['notiz', 'notizen', 'note', 'notes', 'mitschrift', 'mitschriften', 'memo', 'notizbuch', 'notebook'],
  ['kalender', 'calendar', 'termin', 'termine', 'agenda', 'woche', 'week', 'monat', 'month'],
  ['link', 'links', 'lesezeichen', 'bookmark', 'bookmarks', 'url', 'website', 'webseite'],
  ['fokus', 'focus', 'pomodoro', 'timer', 'konzentration', 'lernzeit', 'deep work', 'study session'],
  ['einstellungen', 'einstellung', 'settings', 'setting', 'optionen', 'options', 'konfiguration', 'preferences', 'setup'],
  ['assistent', 'assistant', 'ki', 'ai', 'chat', 'chatbot', 'llm', 'ollama', 'künstliche intelligenz', 'helfer'],

  // actions
  ['neu', 'neue', 'neues', 'neuer', 'new', 'erstellen', 'create', 'anlegen', 'hinzufügen', 'add', 'erfassen'],
  ['suche', 'suchen', 'search', 'finden', 'find'],
  ['export', 'exportieren', 'backup', 'sicherung', 'datensicherung', 'import', 'importieren', 'json', 'speichern', 'save'],
  ['zurücksetzen', 'reset', 'löschen', 'delete', 'entfernen', 'remove'],

  // settings
  ['darstellung', 'design', 'theme', 'aussehen', 'appearance', 'dark mode', 'light mode', 'dunkel', 'dark', 'hell', 'light', 'modus'],
  ['farbe', 'akzentfarbe', 'akzent', 'color', 'colour', 'accent'],
  ['stundenplan', 'timetable', 'schedule', 'lektion', 'lektionen', 'lesson', 'lessons', 'unterricht', 'stunde', 'stunden'],
  ['erinnerung', 'erinnerungen', 'reminder', 'reminders', 'benachrichtigung', 'benachrichtigungen', 'notification', 'notifications', 'e-mail', 'email', 'mail'],
  ['cloud', 'sync', 'synchronisieren', 'synchronisation', 'konto', 'account', 'login', 'anmelden', 'abmelden', 'logout', 'registrieren', 'sign in'],
  ['widget', 'desktop', 'seelen', 'rainmeter', 'insel', 'island'],
  ['programm', 'programme', 'program', 'programs', 'studiengang', 'lehrgang', 'semester', 'schule', 'school'],

  // study words
  ['checkliste', 'checklist', 'abhaken', 'check'],
  ['note', 'noten', 'grade', 'grades', 'bewertung', 'zensur'],
  ['frist', 'fristen', 'deadline', 'deadlines', 'fällig', 'due', 'abgabe'],
  ['fehler', 'mistake', 'mistakes', 'error', 'irrtum'],
  ['frage', 'fragen', 'question', 'questions'],
  ['zusammenfassung', 'zusammenfassungen', 'summary', 'summaries', 'überblick', 'overview', 'recap'],
];

function norm(value) {
  return String(value || '').toLowerCase().trim();
}

/** term -> groups that contain it, built once. */
const BY_TERM = new Map();
for (const group of SYNONYM_GROUPS) {
  for (const term of group) {
    const key = norm(term);
    if (!BY_TERM.has(key)) BY_TERM.set(key, []);
    BY_TERM.get(key).push(group);
  }
}

/**
 * The word itself plus all its synonyms. A word of four or more letters also
 * expands through the terms it starts, so "prüf" or "klaus" already find exams.
 * @returns {string[]} first entry is the word as typed
 */
export function expandWord(word) {
  const w = norm(word);
  if (!w) return [];
  const out = new Set([w]);
  const groups = new Set(BY_TERM.get(w) || []);
  if (w.length >= 4) {
    for (const [term, termGroups] of BY_TERM) {
      if (term.startsWith(w)) termGroups.forEach((g) => groups.add(g));
    }
  }
  for (const group of groups) group.forEach((t) => out.add(norm(t)));
  return [...out];
}

/**
 * The query as a whole phrase (when it is a known term, e.g. "dark mode") and
 * word by word. Each entry is a list of alternatives; all entries must match.
 * @returns {string[][]}
 */
export function expandQuery(query) {
  const q = norm(query);
  if (!q) return [];
  if (q.includes(' ') && BY_TERM.has(q)) return [expandWord(q)];
  return q.split(/\s+/).map(expandWord);
}

/**
 * Whether `text` contains `term`. What the user typed (`literal`) matches
 * anywhere. Synonyms are stricter so they do not hit inside other words:
 * one or two letters ("ki", "lb") must be a whole word, three or four
 * ("fach", "kurs") must start a word, so "fach" misses "einfach".
 */
export function containsTerm(text, term, literal = false) {
  const t = norm(text);
  if (literal || term.length > 4) return t.includes(term);
  const words = t.split(/[^\p{L}\p{N}]+/u);
  return term.length <= 2 ? words.includes(term) : words.some((w) => w.startsWith(term));
}
