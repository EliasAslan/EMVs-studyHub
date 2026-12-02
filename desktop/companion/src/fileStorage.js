/**
 * Storage adapter for the companion: Study Hub's documents live as JSON files
 * in the app's data folder (written atomically by the shell, previous copy
 * kept as .bak), not in browser storage. Reads come from memory after one
 * load at start; writes go out shortly after, one at a time per document.
 *
 * Implements the contract of src/lib/services/storageAdapter.js.
 */

import { StorageError } from '../../../src/lib/services/storageAdapter.js';

export const FILE_KEYS = new Set(['studyhub_v1', 'studyhub_timer_v1', 'studyhub_pomodoro_prefs_v1', 'studyhub_pomodoro_history_v1', 'companion_prefs_v1']);
const WRITE_DELAY_MS = 120;

function parses(text) {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Loads every document once. An unreadable document is replaced by its
 * backup when that one is fine (reported in `recovered`).
 */
export async function createFileAdapter(invoke) {
  const cache = new Map();
  const recovered = [];
  const texts = (await invoke('store_read_all')) || {};
  for (const [key, text] of Object.entries(texts)) {
    if (!FILE_KEYS.has(key)) continue;
    if (parses(text)) {
      cache.set(key, text);
      continue;
    }
    const backup = await invoke('store_read_backup', { key }).catch(() => null);
    if (backup && parses(backup)) {
      cache.set(key, backup);
      recovered.push(key);
    } else {
      // Keep the broken text: reads fail loudly and saving stays off for it.
      cache.set(key, text);
    }
  }

  const timers = new Map();
  const chains = new Map();
  const listeners = new Set();
  let lastError = null;

  function report(error) {
    lastError = error ? String(error?.message || error) : null;
    for (const fn of listeners) {
      try {
        fn(lastError);
      } catch {}
    }
  }

  function writeNow(key) {
    clearTimeout(timers.get(key));
    timers.delete(key);
    const value = cache.has(key) ? cache.get(key) : null;
    const previous = chains.get(key) || Promise.resolve();
    const next = previous
      .then(() => invoke('store_write', { key, value }))
      .then(() => {
        if (lastError) report(null);
      })
      .catch((error) => report(error));
    chains.set(key, next);
    return next;
  }

  function schedule(key) {
    clearTimeout(timers.get(key));
    timers.set(key, setTimeout(() => writeNow(key), WRITE_DELAY_MS));
  }

  return {
    recovered,
    getItem(key) {
      if (!FILE_KEYS.has(key)) {
        const raw = localStorage.getItem(key);
        return raw === null ? null : JSON.parse(raw);
      }
      const raw = cache.has(key) ? cache.get(key) : null;
      if (raw === null) return null;
      try {
        return JSON.parse(raw);
      } catch (e) {
        throw new StorageError(key, 'PARSE_FAILED', e);
      }
    },
    setItem(key, value) {
      if (!FILE_KEYS.has(key)) {
        try {
          localStorage.setItem(key, JSON.stringify(value));
          return true;
        } catch {
          return false;
        }
      }
      try {
        cache.set(key, JSON.stringify(value));
      } catch {
        return false;
      }
      schedule(key);
      return true;
    },
    removeItem(key) {
      if (!FILE_KEYS.has(key)) {
        localStorage.removeItem(key);
        return true;
      }
      cache.delete(key);
      schedule(key);
      return true;
    },
    /** Write everything that is still waiting (before quitting). */
    async flush() {
      const keys = [...timers.keys()];
      await Promise.all([...keys.map((key) => writeNow(key)), ...chains.values()]);
    },
    onError(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    get lastError() {
      return lastError;
    },
  };
}
