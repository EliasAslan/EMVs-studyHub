import { tick } from 'svelte';

/**
 * Scroll a list item into view and flash it once, so a link from another page
 * (calendar, Heute) lands on the exact entry. Items carry data-item-id.
 */
export async function revealItem(id) {
  await tick();
  if (typeof document === 'undefined' || !id) return false;
  const el = document.querySelector(`[data-item-id="${CSS.escape(String(id))}"]`);
  if (!el) return false;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  el.classList.add('is-revealed');
  setTimeout(() => el.classList.remove('is-revealed'), 1800);
  return true;
}
