/**
 * Ticks made in the desktop widget come back as a link:
 *
 *   #/?widget-check=<id>~1,<id>~0
 *
 * `id` is a checklist item id (URI-encoded), the digit the wanted state.
 * Pure: parse the link and work out which items actually need a toggle.
 */

const MAX_ACTIONS = 20;

/** @returns {{id: string, checked: boolean}[]} */
export function parseWidgetActions(value) {
  if (typeof value !== 'string' || !value) return [];
  const seen = new Map();
  for (const part of value.split(',').slice(0, MAX_ACTIONS)) {
    const match = /^(.+)~([01])$/.exec(part.trim());
    if (!match) continue;
    let id;
    try {
      id = decodeURIComponent(match[1]);
    } catch {
      continue;
    }
    if (!id || id.length > 120) continue;
    seen.set(id, match[2] === '1'); // the last tick for an item wins
  }
  return [...seen].map(([id, checked]) => ({ id, checked }));
}

/**
 * The checklist items to toggle so they end up as the widget wanted.
 * Items already in that state, or gone since, are skipped.
 *
 * @param {{id: string, checked: boolean}[]} items  today's checklist (checklistForDay)
 * @param {{id: string, checked: boolean}[]} actions
 */
export function planWidgetActions(items, actions) {
  const byId = new Map((items || []).map((item) => [String(item.id), item]));
  const toggle = [];
  let missing = 0;
  for (const action of actions) {
    const item = byId.get(action.id);
    if (!item) missing++;
    else if (Boolean(item.checked) !== action.checked) toggle.push(item);
  }
  return { toggle, missing };
}
