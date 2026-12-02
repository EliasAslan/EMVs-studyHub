/**
 * Horizontal swipe on a list row (touch only). The row follows the finger;
 * past the threshold, letting go runs the action for that side. Every swipe
 * action also exists as a visible button, so nothing depends on it.
 *
 * - Touches that start near the screen edges are ignored: Android and iOS use
 *   them for "back".
 * - The direction is decided after a few pixels; vertical movement scrolls
 *   the page as usual and cancels the swipe.
 *
 * Usage: use:swipe={{ enabled, right: { label, run }, left: { label, run } }}
 * Sets data-swipe ('right' | 'left'), data-swipe-ready and --swipe-x on the node.
 */

const EDGE = 28; // px kept free for the system back gesture
const DECIDE = 10; // px before the direction is known
const RATIO = 0.32; // share of the row width that commits

export function swipeOutcome(dx, width, opts) {
  const side = dx > 0 ? 'right' : 'left';
  if (!opts?.[side]) return null;
  return Math.abs(dx) >= Math.max(72, width * RATIO) ? side : null;
}

export function swipe(node, options = {}) {
  let opts = options;
  let start = null;
  let mode = null; // 'x' | 'y'
  let dx = 0;

  function reset() {
    node.style.removeProperty('--swipe-x');
    delete node.dataset.swipe;
    delete node.dataset.swipeReady;
    node.classList.remove('swiping');
    start = null;
    mode = null;
    dx = 0;
  }

  function down(event) {
    if (!opts.enabled || event.pointerType !== 'touch' || !event.isPrimary) return;
    const w = window.innerWidth;
    if (event.clientX < EDGE || event.clientX > w - EDGE) return;
    start = { x: event.clientX, y: event.clientY, id: event.pointerId };
    mode = null;
  }

  function move(event) {
    if (!start || event.pointerId !== start.id) return;
    const mx = event.clientX - start.x;
    const my = event.clientY - start.y;
    if (!mode) {
      if (Math.abs(mx) < DECIDE && Math.abs(my) < DECIDE) return;
      mode = Math.abs(mx) > Math.abs(my) * 1.2 ? 'x' : 'y';
      if (mode === 'y') {
        start = null;
        return;
      }
      node.classList.add('swiping');
      try {
        node.setPointerCapture(event.pointerId);
      } catch {}
    }
    const side = mx > 0 ? 'right' : 'left';
    // No action on that side: resist instead of following.
    dx = opts[side] ? mx : mx / 6;
    node.style.setProperty('--swipe-x', `${dx}px`);
    node.dataset.swipe = side;
    node.dataset.swipeLabel = opts[side]?.label || '';
    const ready = swipeOutcome(dx, node.offsetWidth, opts);
    if (ready) node.dataset.swipeReady = '';
    else delete node.dataset.swipeReady;
  }

  function up(event) {
    if (!start || event.pointerId !== start.id) return;
    const outcome = mode === 'x' ? swipeOutcome(dx, node.offsetWidth, opts) : null;
    reset();
    if (outcome) {
      // Swallow the click the browser sends after a drag.
      const stop = (e) => {
        e.stopPropagation();
        e.preventDefault();
      };
      node.addEventListener('click', stop, { capture: true, once: true });
      setTimeout(() => node.removeEventListener('click', stop, { capture: true }), 350);
      opts[outcome].run();
    }
  }

  node.addEventListener('pointerdown', down);
  node.addEventListener('pointermove', move);
  node.addEventListener('pointerup', up);
  node.addEventListener('pointercancel', reset);

  return {
    update(next) {
      opts = next || {};
    },
    destroy() {
      node.removeEventListener('pointerdown', down);
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerup', up);
      node.removeEventListener('pointercancel', reset);
    },
  };
}
