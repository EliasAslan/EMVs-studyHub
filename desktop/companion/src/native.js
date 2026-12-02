/**
 * The bridge to the Tauri shell (src-tauri/src/lib.rs). In a normal browser
 * (development preview, end-to-end tests) a stand-in keeps everything in
 * localStorage under its own prefix, so the preview never touches the data of
 * a Study Hub tab on the same address.
 */

const tauri = typeof window !== 'undefined' ? window.__TAURI__ : undefined;

export const isNative = !!tauri?.core?.invoke;

const PREVIEW_PREFIX = 'companion-preview:';
const STORE_KEYS = ['studyhub_v1', 'studyhub_timer_v1', 'studyhub_pomodoro_prefs_v1', 'studyhub_pomodoro_history_v1', 'companion_prefs_v1'];

/** What the preview did, for tests: window geometry, notifications, opened links. */
export const previewLog = { geometry: [], notifications: [], opened: [], autostart: false, shown: false };
if (!isNative && typeof window !== 'undefined') window.__companionPreview = previewLog;

const preview = {
  store_read_all() {
    const out = {};
    for (const key of STORE_KEYS) {
      const text = localStorage.getItem(PREVIEW_PREFIX + key);
      if (text !== null) out[key] = text;
    }
    return out;
  },
  store_read_backup() {
    return null;
  },
  store_write({ key, value }) {
    if (!STORE_KEYS.includes(key)) throw new Error(`unknown store key: ${key}`);
    if (value === null || value === undefined) localStorage.removeItem(PREVIEW_PREFIX + key);
    else localStorage.setItem(PREVIEW_PREFIX + key, value);
  },
  store_location() {
    return 'Browser-Vorschau (localStorage)';
  },
  open_data_folder() {},
  window_geometry(args) {
    previewLog.geometry.push(args);
    document.documentElement.style.setProperty('--preview-w', `${args.width}px`);
    document.documentElement.style.setProperty('--preview-h', `${args.height}px`);
  },
  window_show() {
    previewLog.shown = true;
  },
  window_hide() {
    previewLog.shown = false;
  },
  window_layer() {},
  notify({ title, body }) {
    previewLog.notifications.push({ title, body });
  },
  autostart_get() {
    return previewLog.autostart;
  },
  autostart_set({ enabled }) {
    previewLog.autostart = !!enabled;
  },
  open_external({ url }) {
    previewLog.opened.push(url);
  },
  app_info() {
    return { version: '1.0.0', updater: false, autostarted: false, preview: true };
  },
  update_check() {
    return null;
  },
  update_install() {},
  app_quit() {},
};

export async function invoke(command, args = {}) {
  if (isNative) return tauri.core.invoke(command, args);
  const fn = preview[command];
  if (!fn) throw new Error(`unknown command: ${command}`);
  return fn(args);
}

/** Listen to an event from the shell; returns an unlisten function (async). */
export async function listen(event, handler) {
  if (!isNative || !tauri.event?.listen) return () => {};
  return tauri.event.listen(event, (e) => handler(e.payload));
}

/** Work area of the screen the window is on, in logical (CSS) pixels. */
export function workArea() {
  const s = window.screen || {};
  return {
    x: Number.isFinite(s.availLeft) ? s.availLeft : 0,
    y: Number.isFinite(s.availTop) ? s.availTop : 0,
    width: s.availWidth || window.innerWidth,
    height: s.availHeight || window.innerHeight,
  };
}

/** Where the window is now (top-left, logical pixels). */
export function windowPosition() {
  return { x: window.screenX || 0, y: window.screenY || 0 };
}
