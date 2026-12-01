/**
 * Pure rules of the widget bridge (src/bridge/main.js), kept apart so they
 * can be tested without a frame, a cloud client or a DOM.
 */

/** How often a signed-in bridge pulls the cloud on its own (new homework, exams …). */
export const BRIDGE_SYNC_MS = 5 * 60_000;

/** How often the bridge tells the widget it is alive. The widget's watchdog allows ~3 of these. */
export const BRIDGE_HEARTBEAT_MS = 60_000;

/**
 * An origin postMessage can target. Opaque origins ("null") and anything
 * that is not a plain scheme://host[:port] are refused: postMessage would
 * throw on them and the bridge must never fall back to "*".
 */
export function safeTargetOrigin(origin) {
  if (typeof origin !== 'string' || !origin || origin === 'null') return '';
  try {
    const url = new URL(origin);
    if (url.origin === 'null' || url.origin !== origin) return '';
    return origin;
  } catch {
    return '';
  }
}

/**
 * Where the bridge's data comes from:
 *   'cloud'  signed in, synced like another device
 *   'local'  this browser's own Study Hub data (same browser as the app)
 *   null     nothing usable: the widget asks the user to sign in
 *
 * Embedded on another origin (Seelen's webview) the bridge has its own
 * storage that only ever held cloud data. Without a session that copy is
 * neither live nor this browser's own data, so it must not be reported as
 * "ready": a lapsed session shows as needs-login instead of silently
 * showing stale data as live. Without a cloud at all, local data is all
 * there is.
 */
export function bridgeMode({ hasSession, sameOrigin, cloudConfigured, hasLocalData }) {
  if (hasSession) return 'cloud';
  if (!hasLocalData) return null;
  if (sameOrigin || !cloudConfigured) return 'local';
  return null;
}

export function bridgeStatus({ originAllowed, mode }) {
  if (!originAllowed) return 'needs-consent';
  if (!mode) return 'needs-login';
  return 'ready';
}

/** An error that means the session is gone or its token no longer works. */
export function isAuthError(error) {
  if (!error) return false;
  const status = Number(error.status ?? error.statusCode);
  if (status === 401 || status === 403) return true;
  if (['PGRST301', 'PGRST302', 'AUTH', 'UNAUTHORIZED', 'invalid_jwt', 'session_expired'].includes(error.code)) return true;
  return /jwt|token.*(expired|invalid)|unauthori[sz]ed|not authenticated|session.*(expired|not found)|bitte melde dich/i.test(String(error.message || ''));
}
