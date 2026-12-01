/**
 * Where the companion sits on screen. Pure: works on plain numbers so it can
 * be tested without Seelen UI.
 *
 * Seelen reports monitors in physical pixels with a scale factor, and moves
 * widgets with a physical rect (left, top, right, bottom). The island is laid
 * out in CSS (logical) pixels, so sizes are scaled by the target monitor.
 *
 * Placement is stored as fractions of the monitor, not pixels, so it survives
 * resolution changes, scaling changes and a monitor coming back later.
 */

export const EDGES = ["top", "bottom", "left", "right", "free"];

/** Windows' taskbar (and Seelen's dock in its default size), in logical px. */
export const TASKBAR = 48;

export const PLACEMENT_DEFAULTS = Object.freeze({
  edge: "top",
  offset: 0.5, // along the edge, 0 = start, 1 = end
  gap: 12, // logical px between the island and the screen edge
  monitorId: null,
  anchorX: 0.5, // free mode: where the pill's centre sits, as monitor fractions
  anchorY: 0.12,
});

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const fraction = (value, fallback) => (Number.isFinite(value) ? clamp(value, 0, 1) : fallback);

export function normalizePlacement(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const gap = Number(src.gap);
  return {
    edge: EDGES.includes(src.edge) ? src.edge : PLACEMENT_DEFAULTS.edge,
    offset: fraction(Number(src.offset), PLACEMENT_DEFAULTS.offset),
    gap: Number.isFinite(gap) ? clamp(Math.round(gap), 0, 200) : PLACEMENT_DEFAULTS.gap,
    monitorId: typeof src.monitorId === "string" && src.monitorId ? src.monitorId : null,
    anchorX: fraction(Number(src.anchorX), PLACEMENT_DEFAULTS.anchorX),
    anchorY: fraction(Number(src.anchorY), PLACEMENT_DEFAULTS.anchorY),
  };
}

function validMonitor(m) {
  const r = m?.rect;
  return r && [r.left, r.top, r.right, r.bottom].every(Number.isFinite) && r.right > r.left && r.bottom > r.top;
}

/** The saved monitor if it is still connected, else the primary one, else any. */
export function pickMonitor(monitors, id) {
  const list = (Array.isArray(monitors) ? monitors : []).filter(validMonitor);
  return list.find((m) => id && m.id === id) || list.find((m) => m.isPrimary) || list[0] || null;
}

/** The next monitor after `id`, for the "move to the other screen" action. */
export function nextMonitor(monitors, id) {
  const list = (Array.isArray(monitors) ? monitors : []).filter(validMonitor);
  if (list.length < 2) return null;
  const index = list.findIndex((m) => m.id === id);
  return list[(index + 1) % list.length];
}

/**
 * Which way the island grows from its anchor. The pill stays at the edge and
 * the content opens inward; a free island near the bottom opens upward.
 */
export function growDirection(placement) {
  if (placement.edge === "free") return placement.anchorY > 0.55 ? "up" : "down";
  return { top: "down", bottom: "up", left: "right", right: "left" }[placement.edge];
}

/**
 * Window rect for a content size. `size` is the window in logical px,
 * `compact` the window size of the plain pill (free mode keeps the pill's
 * position fixed while the island opens).
 *
 * @returns {{left:number, top:number, right:number, bottom:number}} physical px
 */
export function frameFor(placement, monitor, size, compact = size) {
  const p = normalizePlacement(placement);
  const r = monitor.rect;
  const scale = Number.isFinite(monitor.scaleFactor) && monitor.scaleFactor > 0 ? monitor.scaleFactor : 1;
  const mw = r.right - r.left;
  const mh = r.bottom - r.top;
  const w = Math.min(Math.round(size.width * scale), mw);
  const h = Math.min(Math.round(size.height * scale), mh);
  const gap = p.gap * scale;
  let x;
  let y;
  switch (p.edge) {
    case "top":
      x = r.left + p.offset * mw - w / 2;
      y = r.top + gap;
      break;
    case "bottom":
      x = r.left + p.offset * mw - w / 2;
      y = r.bottom - gap - TASKBAR * scale - h;
      break;
    case "left":
      x = r.left + gap;
      y = r.top + p.offset * mh - h / 2;
      break;
    case "right":
      x = r.right - gap - w;
      y = r.top + p.offset * mh - h / 2;
      break;
    default: {
      // Free: the pill's centre stays on the anchor; the island opens below
      // it, or above it near the bottom of the screen.
      const ch = Math.round(compact.height * scale);
      const pillTop = r.top + p.anchorY * mh - ch / 2;
      x = r.left + p.anchorX * mw - w / 2;
      y = growDirection(p) === "up" ? pillTop + ch - h : pillTop;
    }
  }
  x = Math.round(clamp(x, r.left, r.right - w));
  y = Math.round(clamp(y, r.top, r.bottom - h));
  return { left: x, top: y, right: x + w, bottom: y + h };
}

/** The monitor that holds most of a physical point, for a window that was dragged. */
export function monitorAt(monitors, x, y) {
  const list = (Array.isArray(monitors) ? monitors : []).filter(validMonitor);
  return list.find((m) => x >= m.rect.left && x < m.rect.right && y >= m.rect.top && y < m.rect.bottom) || null;
}

/**
 * After a drag in free mode: turn the window's new position (physical px)
 * into anchor fractions on the monitor it landed on.
 *
 * The anchor is the centre of the *pill*, which is what frameFor() keeps in
 * place. When the window was still open (larger than the pill) during the
 * drag, pass the pill's window size as `compactSize`: the pill sits at the
 * window's top (island opens down) or bottom (opens up), not in its middle.
 * All sizes in physical px.
 */
export function placementAfterDrag(placement, monitors, position, windowSize, compactSize = windowSize) {
  const ch = Math.min(compactSize.height, windowSize.height);
  const up = growDirection(normalizePlacement({ ...placement, edge: "free" })) === "up";
  const cx = position.x + windowSize.width / 2;
  const cy = up ? position.y + windowSize.height - ch / 2 : position.y + ch / 2;
  const monitor = monitorAt(monitors, cx, cy) || pickMonitor(monitors, placement.monitorId);
  if (!monitor) return normalizePlacement(placement);
  const r = monitor.rect;
  return normalizePlacement({
    ...placement,
    edge: "free",
    monitorId: monitor.id,
    anchorX: (cx - r.left) / (r.right - r.left),
    anchorY: (cy - r.top) / (r.bottom - r.top),
  });
}

/** Same rect? Used to skip a window move that would change nothing. */
export function sameFrame(a, b) {
  return Boolean(a && b) && a.left === b.left && a.top === b.top && a.right === b.right && a.bottom === b.bottom;
}

/**
 * Transparent room around the island, in logical px, so its shadow is not
 * cut off by the window. Little on the side that faces the screen edge,
 * more where the shadow falls. Kept small: this band cannot be clicked
 * through (WebView2 windows are rectangles).
 */
export function marginsFor(edge, grow = "down") {
  switch (edge) {
    case "top":
      return { top: 6, right: 16, bottom: 24, left: 16 };
    case "bottom":
      return { top: 20, right: 16, bottom: 6, left: 16 };
    case "left":
      return { top: 16, right: 24, bottom: 24, left: 6 };
    case "right":
      return { top: 16, right: 6, bottom: 24, left: 24 };
    default:
      return grow === "up" ? { top: 20, right: 16, bottom: 24, left: 16 } : { top: 16, right: 16, bottom: 24, left: 16 };
  }
}

/** Is a physical point inside a window rect, grown by `pad` physical px? */
export function isNear(frame, point, pad = 0) {
  if (!frame || !point) return false;
  return point.x >= frame.left - pad && point.x < frame.right + pad && point.y >= frame.top - pad && point.y < frame.bottom + pad;
}
