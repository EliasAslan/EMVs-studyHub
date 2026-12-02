/**
 * Whether phone mode is on for this device right now: the device preference
 * ('auto' | 'on' | 'off') plus the screen. 'auto' means a narrow screen with
 * a touch pointer, so a narrow desktop window keeps the desktop layout.
 */

import { derived, readable } from 'svelte/store';
import { mobilePref, resolveMobileMode } from './viewPrefs.js';

function readEnv() {
  if (typeof window === 'undefined') return { width: 1024, coarse: false };
  return {
    width: window.innerWidth,
    coarse: !!window.matchMedia?.('(pointer: coarse)').matches,
  };
}

const deviceEnv = readable(readEnv(), (set) => {
  if (typeof window === 'undefined') return undefined;
  const update = () => set(readEnv());
  const coarse = window.matchMedia?.('(pointer: coarse)');
  window.addEventListener('resize', update);
  coarse?.addEventListener?.('change', update);
  return () => {
    window.removeEventListener('resize', update);
    coarse?.removeEventListener?.('change', update);
  };
});

export const mobileMode = derived([mobilePref, deviceEnv], ([$pref, $env]) => resolveMobileMode($pref?.mode, $env));
