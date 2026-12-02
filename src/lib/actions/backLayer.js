/**
 * Lets the system back button close an overlay (sheet, dialog, search)
 * instead of leaving the page: while the overlay is open it owns one history
 * entry with the same URL.
 *
 *   const release = openBackLayer(() => close());
 *   ...
 *   release(); // when the overlay closes by any other way
 *
 * Layers nest: back closes only the top one. A link inside the overlay that
 * navigates keeps its new entry (the layer entry is only removed while it is
 * still the current one).
 */

let counter = 0;
const live = new Set();

export function openBackLayer(onBack) {
  if (typeof window === 'undefined' || typeof history === 'undefined') return () => {};
  const id = `layer-${Date.now().toString(36)}-${++counter}`;
  const base = { ...(history.state || {}) };
  delete base.studyhubLayer;
  delete base.studyhubSheet;
  // One overlay closing as the next one opens (a sheet action that opens a
  // dialog) leaves the old entry current: reuse it instead of stacking.
  const stale = history.state?.studyhubLayer && !live.has(history.state.studyhubLayer);
  try {
    if (stale) history.replaceState({ ...base, studyhubLayer: id }, '', location.href);
    else history.pushState({ ...base, studyhubLayer: id }, '', location.href);
  } catch {
    return () => {};
  }
  let active = true;
  live.add(id);

  const onPop = () => {
    if (!active) return;
    // A nested layer above this one went back: this entry is current again.
    if (history.state?.studyhubLayer === id) return;
    active = false;
    live.delete(id);
    window.removeEventListener('popstate', onPop);
    onBack?.();
  };
  window.addEventListener('popstate', onPop);

  return function release() {
    if (!active) return;
    active = false;
    live.delete(id);
    window.removeEventListener('popstate', onPop);
    // Decide after the current event: a link that closed the overlay has
    // navigated by then, and its new entry must not be undone.
    setTimeout(() => {
      if (history.state?.studyhubLayer === id) history.back();
    }, 0);
  };
}
