/**
 * Live link to Study Hub through the widget bridge: a frame with
 * <app-url>/widget-bridge.html that runs Study Hub's own data and timer code.
 * Messages are accepted only from that frame and that origin, and sent only
 * to that origin. Pure helpers below are unit-tested.
 */

export const BRIDGE_PATH = "/widget-bridge.html";
export const LINK_STATES = ["off", "connecting", "ready", "needs-login", "needs-consent", "offline", "error"];

/** Bridge URL and its origin for an app address, or null when unusable. */
export function bridgeTarget(appUrl) {
  try {
    const url = new URL(String(appUrl));
    if (!["https:", "http:"].includes(url.protocol)) return null;
    return { url: url.origin + BRIDGE_PATH, origin: url.origin };
  } catch {
    return null;
  }
}

/** Short German label for the footer. */
export function linkLabel(state, mode) {
  switch (state) {
    case "ready":
      return mode === "cloud" ? "Live" : "Live (Browser)";
    case "connecting":
      return "Verbinde …";
    case "needs-login":
    case "needs-consent":
      return "Verbinden …";
    case "offline":
      return "Offline";
    case "error":
      return "Verbindung gestört";
    default:
      return "";
  }
}

/**
 * The timer that Study Hub reports in a snapshot, in every state the widget
 * shows: running (counting), paused, workDone, breakDone. Null when idle.
 */
export function appTimer(snapshot, now = Date.now()) {
  const f = snapshot?.focus;
  if (!f || !["running", "paused", "workDone", "breakDone"].includes(f.status)) return null;
  const durationMs = Number(f.durationMs) || 0;
  let remaining;
  if (f.status === "running") {
    if (!f.endsAt) return null;
    remaining = Math.max(0, Math.ceil((f.endsAt - now) / 1000));
  } else if (f.status === "paused") remaining = Math.max(0, Math.ceil((Number(f.remainingMs) || 0) / 1000));
  else remaining = 0;
  return { status: f.status, phase: f.phase, remaining, durationMs };
}

/** What the round button does and says for an app timer (when linked). */
export function timerButton(t) {
  if (!t) return { action: "start", icon: "play", label: "Fokus starten" };
  if (t.status === "running") return { action: "pause", icon: "pause", label: "Pausieren" };
  if (t.status === "paused") return { action: "resume", icon: "play", label: "Fortsetzen" };
  if (t.status === "workDone") return { action: "break", icon: "play", label: "Pause starten" };
  return { action: "next", icon: "play", label: "Nächste Runde" };
}

export function timerModeText(t) {
  if (!t) return "";
  const what = t.phase === "work" ? "Fokus" : "Pause";
  if (t.status === "running") return what + " läuft";
  if (t.status === "paused") return what + " pausiert";
  if (t.status === "workDone") return "Runde geschafft";
  return "Pause vorbei";
}

/** The bridge reports at least once a minute; this long without a word means the link is gone. */
export const LINK_SILENCE_MS = 180_000;

/**
 * Wait before reconnect attempt `attempt` (0, 1, 2 …): 15 s, 30 s, 60 s …
 * up to 5 min. Covers a Seelen start before the network is up (Windows
 * login), Wi-Fi dropping and Study Hub being briefly unreachable.
 */
export function reconnectDelay(attempt) {
  const n = Number.isFinite(attempt) && attempt > 0 ? Math.floor(attempt) : 0;
  return Math.min(300_000, 15_000 * 2 ** Math.min(n, 10));
}

/**
 * Has a link that once answered gone quiet? `lastHeardAt` is 0 before the
 * first message (the start timeout handles that case).
 */
export function linkSilent({ lastHeardAt, now = Date.now(), silenceMs = LINK_SILENCE_MS }) {
  return lastHeardAt > 0 && now - lastHeardAt > silenceMs;
}

/** Link states after which the widget tries again by itself. */
export function shouldReconnect(state) {
  return state === "error" || state === "offline";
}

/**
 * Create the frame and the message channel. `onMessage(msg)` gets the
 * bridge's messages; returns {send, setVisible, destroy}.
 */
export function createLink({ appUrl, container, onMessage, onTimeout, timeoutMs = 15000 }) {
  const target = bridgeTarget(appUrl);
  if (!target || typeof document === "undefined") return null;
  const frame = document.createElement("iframe");
  frame.className = "bridge-frame";
  frame.title = "Verbindung zu Study Hub";
  frame.src = target.url;
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  let heard = false;
  let lastHeardAt = 0;
  const timer = setTimeout(() => {
    if (!heard) onTimeout?.();
  }, timeoutMs);

  const listener = (event) => {
    if (event.source !== frame.contentWindow || event.origin !== target.origin) return;
    if (event.data?.type !== "studyhub:bridge") return;
    heard = true;
    lastHeardAt = Date.now();
    clearTimeout(timer);
    onMessage(event.data);
  };
  window.addEventListener("message", listener);
  frame.addEventListener("load", () => send({ cmd: "hello" }));
  container.append(frame);

  function send(message) {
    frame.contentWindow?.postMessage({ type: "studyhub:bridge-cmd", ...message }, target.origin);
  }

  return {
    origin: target.origin,
    send,
    lastHeardAt: () => lastHeardAt,
    setVisible(visible) {
      frame.classList.toggle("visible", !!visible);
      frame.setAttribute("aria-hidden", visible ? "false" : "true");
      frame.tabIndex = visible ? 0 : -1;
      send({ cmd: "show-ui", visible: !!visible });
    },
    destroy() {
      clearTimeout(timer);
      window.removeEventListener("message", listener);
      frame.remove();
    },
  };
}
