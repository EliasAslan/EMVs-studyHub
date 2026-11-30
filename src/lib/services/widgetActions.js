/**
 * Applies ticks sent back from the desktop widget (see data/widgetActions.js)
 * and offers fresh data for the widget right away.
 */

import { getState, toggleChecklistItem } from '../stores/app.js';
import { checklistForDay } from '../data/checklist.js';
import { parseWidgetActions, planWidgetActions } from '../data/widgetActions.js';
import { copyWidgetSnapshot } from './widgetSnapshot.js';
import { toast } from '../stores/toast.js';

let lastHandled = null;

/** @returns {number} how many items were changed */
export function applyWidgetActions(value) {
  // The same link can reach the router twice (load + hashchange): apply once.
  if (!value || value === lastHandled) return 0;
  lastHandled = value;
  const actions = parseWidgetActions(value);
  if (!actions.length) return 0;
  const { toggle, missing } = planWidgetActions(checklistForDay(getState()).items, actions);
  for (const item of toggle) toggleChecklistItem(item);

  const done = toggle.length;
  const message = done
    ? `${done === 1 ? '1 Häkchen' : `${done} Häkchen`} aus dem Widget übernommen.`
    : 'Die Häkchen aus dem Widget waren schon eingetragen.';
  toast(missing ? `${message} ${missing} Punkt${missing === 1 ? '' : 'e'} gibt es nicht mehr.` : message, {
    action: {
      label: 'Daten fürs Widget kopieren',
      fn: async () => {
        try {
          await copyWidgetSnapshot();
          toast('Kopiert. Im Widget jetzt Strg+V drücken.');
        } catch {
          toast('Kopieren nicht erlaubt. Unter Einstellungen › Desktop-Widget als Datei speichern.');
        }
      },
    },
    duration: 12000,
  });
  return done;
}
