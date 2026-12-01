/**
 * Restore points: a copy of the local data taken right before something
 * replaces it from outside (cloud merge, backup import, reset). Kept in
 * IndexedDB so they don't eat into the localStorage quota; the newest
 * MAX_POINTS survive. Never synced, never part of a backup.
 */

const DB_NAME = 'studyhub_restore_v1';
const STORE = 'points';
export const MAX_POINTS = 5;

export const RESTORE_REASONS = Object.freeze({
  cloud: 'Vor dem Abgleich mit der Cloud',
  import: 'Vor dem Import eines Backups',
  reset: 'Vor dem Zurücksetzen',
  restore: 'Vor dem Wiederherstellen',
  storage: 'Vor dem Umzug des Speichers',
});

const COLLECTIONS = ['programs', 'modules', 'topics', 'notes', 'homework', 'exams', 'links', 'lessons', 'sessions', 'checklistItems'];

/** Content signature: ignores settings bookkeeping so a no-op merge saves nothing. */
export function contentSignature(state) {
  if (!state || typeof state !== 'object') return '';
  const parts = COLLECTIONS.map((c) =>
    (Array.isArray(state[c]) ? state[c] : [])
      .map((item) => `${item?.id}:${item?.updatedAt ?? 0}`)
      .sort()
      .join(','),
  );
  const tombs = (state.tombstones || []).map((t) => `${t?.collection}/${t?.id}`).sort().join(',');
  return parts.join('|') + '#' + tombs;
}

/** Counts shown next to a point so the user can tell them apart. */
export function summarize(state) {
  const n = (c) => (Array.isArray(state?.[c]) ? state[c].length : 0);
  return { notes: n('notes'), homework: n('homework'), exams: n('exams'), modules: n('modules'), sessions: n('sessions') };
}

/** Which ids to delete so only the newest `max` stay. Pure. */
export function idsToPrune(points, max = MAX_POINTS) {
  return [...(points || [])]
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .slice(max)
    .map((p) => p.id);
}

let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB fehlt.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Wiederherstellungspunkte nicht verfügbar.'));
  });
  dbPromise.catch(() => {
    dbPromise = null;
  });
  return dbPromise;
}

function done(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/**
 * Save a copy of `state`. The copy is taken synchronously (JSON) so callers
 * may replace the state right after calling this without awaiting.
 */
export function saveRestorePoint(state, reason = 'cloud') {
  let json;
  try {
    json = JSON.stringify(state);
  } catch {
    return Promise.resolve(null);
  }
  const point = {
    id: `rp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: Date.now(),
    reason: RESTORE_REASONS[reason] ? reason : 'cloud',
    counts: summarize(state),
    bytes: json.length,
    json,
  };
  return (async () => {
    try {
      const db = await openDb();
      await done(db.transaction(STORE, 'readwrite').objectStore(STORE).put(point));
      const all = await listRestorePoints();
      const drop = idsToPrune(all);
      if (drop.length) {
        const store = db.transaction(STORE, 'readwrite').objectStore(STORE);
        await Promise.all(drop.map((id) => done(store.delete(id))));
      }
      return point.id;
    } catch (e) {
      console.warn('Restore point not saved:', e);
      return null;
    }
  })();
}

/** Newest first, without the payload. */
export async function listRestorePoints() {
  try {
    const db = await openDb();
    const all = await done(db.transaction(STORE, 'readonly').objectStore(STORE).getAll());
    return (all || [])
      .map(({ json, ...meta }) => meta)
      .sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

export async function loadRestorePoint(id) {
  const db = await openDb();
  const point = await done(db.transaction(STORE, 'readonly').objectStore(STORE).get(id));
  if (!point) throw new Error('Wiederherstellungspunkt nicht gefunden.');
  return JSON.parse(point.json);
}

export async function deleteRestorePoint(id) {
  const db = await openDb();
  await done(db.transaction(STORE, 'readwrite').objectStore(STORE).delete(id));
}
