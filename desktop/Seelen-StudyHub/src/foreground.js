/**
 * What the foreground window means for the companion. Pure: Seelen's
 * `global-focus-changed` payload (FocusedApp) in, a decision out.
 *
 * Seelen sends this event when another window takes the foreground, and
 * also while the same window changes (its title, maximise, fullscreen), so
 * a browser or a music player can send it every few seconds. Only a real
 * change of the foreground window counts as a click outside.
 */

/** The layer rule: always on top, never, or on top unless a fullscreen app owns this screen. */
export function wantsOnTop(layer, fullscreenHere) {
  if (layer === "top") return true;
  if (layer === "desktop") return false;
  return !fullscreenHere;
}

export const FOREGROUND_START = Object.freeze({ hwnd: null, fullscreenHere: false, maximized: false });

/**
 * @param {{hwnd: number|null, fullscreenHere: boolean, maximized: boolean}} prev
 * @param {object} payload FocusedApp from Seelen
 * @param {{ownHwnd?: number, monitorId?: string|null}} ctx
 * @returns {{hwnd, fullscreenHere, maximized, own, switched, enteredFullscreen, maximizedHere}}
 *   own                the companion itself (or a window it owns) took focus
 *   switched           a different window than before took the foreground
 *   enteredFullscreen  a fullscreen app just took over the companion's screen
 *   maximizedHere      a window just became (or took focus as) maximised on the companion's screen
 */
export function readForeground(prev, payload, { ownHwnd = 0, monitorId = null } = {}) {
  const before = prev && typeof prev === "object" ? prev : FOREGROUND_START;
  const quiet = { hwnd: before.hwnd, fullscreenHere: !!before.fullscreenHere, maximized: !!before.maximized, own: false, switched: false, enteredFullscreen: false, maximizedHere: false };
  if (!payload || typeof payload !== "object") return quiet;
  const hwnd = Number.isFinite(payload.hwnd) ? payload.hwnd : null;
  const switched = hwnd !== before.hwnd;
  const own = Boolean(ownHwnd) && (payload.hwnd === ownHwnd || payload.ownerHwnd === ownHwnd);
  if (own) return { ...quiet, hwnd, own: true, switched };
  // No monitor in the event, or none known for the companion: assume the same screen.
  const sameScreen = !payload.monitor || !monitorId || payload.monitor === monitorId;
  // A window on another screen says nothing about this one: a video left
  // fullscreen here keeps the companion back while the user works there.
  const fullscreenHere = sameScreen ? payload.isFullscreened === true : !!before.fullscreenHere;
  const maximized = sameScreen && payload.isMaximized === true && payload.isFullscreened !== true;
  return {
    hwnd,
    fullscreenHere,
    maximized,
    own: false,
    switched,
    enteredFullscreen: fullscreenHere && !before.fullscreenHere,
    // Only on the change, not on every title update of the same maximised window.
    maximizedHere: maximized && (switched || !before.maximized),
  };
}
