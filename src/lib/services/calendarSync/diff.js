/**
 * Mirror diff: Study Hub is the source, the external calendar a copy.
 * Pure. `mapping` is {uid: {remoteId, hash}} from earlier pushes.
 */

/** Content hash of what the remote event shows (FNV-1a, hex). */
export function eventHash(ev) {
  const text = [ev.summary, ev.description, ev.date, ev.allDay ? 'D' : `${ev.startMin}-${ev.endMin}`].join('|');
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/**
 * What to do: create new events, update changed ones, remove events that
 * left the range or were deleted in Study Hub. Unchanged ones are skipped.
 */
export function planPush(events, mapping = {}) {
  const create = [];
  const update = [];
  const keep = [];
  const seen = new Set();
  for (const ev of events) {
    seen.add(ev.uid);
    const hash = eventHash(ev);
    const known = mapping[ev.uid];
    if (!known?.remoteId) create.push({ ev, hash });
    else if (known.hash !== hash) update.push({ ev, hash, remoteId: known.remoteId });
    else keep.push(ev.uid);
  }
  const remove = Object.entries(mapping)
    .filter(([uid, m]) => !seen.has(uid) && m?.remoteId)
    .map(([uid, m]) => ({ uid, remoteId: m.remoteId }));
  return { create, update, remove, keep };
}

/**
 * Google event ids: 5–1024 chars of base32hex (a–v, 0–9). A stable id per
 * uid lets a re-push find its own event even without the local mapping.
 */
export function googleEventId(uid) {
  let a = 0x811c9dc5;
  let b = 0x01000193;
  for (let i = 0; i < uid.length; i++) {
    const c = uid.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b ^ c, 0x5bd1e995) >>> 0;
  }
  return `sh${a.toString(32)}${b.toString(32)}${uid.length.toString(32)}`.toLowerCase();
}

/** Merge busy ranges from providers into per-date blocks for the planner. */
export function busyByDate(ranges, dateKeyOf) {
  const out = {};
  for (const r of ranges || []) {
    const start = new Date(r.start);
    const end = new Date(r.end);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) continue;
    // Split at midnight so each day gets its own block.
    let cursor = new Date(start);
    while (cursor < end) {
      const dayEnd = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1);
      const segEnd = end < dayEnd ? end : dayEnd;
      const key = dateKeyOf(cursor);
      const s = cursor.getHours() * 60 + cursor.getMinutes();
      const e = segEnd.getTime() === dayEnd.getTime() ? 24 * 60 : segEnd.getHours() * 60 + segEnd.getMinutes();
      if (e > s) (out[key] ||= []).push({ start: s, end: e, source: r.source || '' });
      cursor = segEnd;
    }
  }
  return out;
}
