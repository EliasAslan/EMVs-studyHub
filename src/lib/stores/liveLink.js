/**
 * Live timer between this app, other devices and the desktop widget.
 *
 * Signed in and with cloud schema level 2, every real timer change is
 * written to `focus_timer`; while the page is visible the row is read every
 * 15 s (5 s while a timer is active) and a newer state from elsewhere is
 * taken over. Without an account the widget bridge uses this browser's
 * storage directly (see the 'storage' listener in pomodoroEngine.js).
 */

import { get, writable } from 'svelte/store';
import { cloud, cloudClient } from './cloud.js';
import { subscribePomodoro, adoptPomodoroState, getPomodoro } from '../services/pomodoroEngine.js';
import { readTimerRow, writeTimerRow, rowIsNewer, deviceId } from '../services/liveTimer.js';
import { getSessionUserId } from '../services/cloudSync.js';

export const liveLink = writable({ available: null, lastReadAt: null, lastWriteAt: null, error: '' });

const PUBLISH_REASONS = new Set(['start', 'pause', 'resume', 'break', 'next', 'break-skip', 'dismiss', 'reset', 'link', 'workDone', 'breakDone']);
let started = false;
let pollTimer = null;
let publishTimer = null;
let uid = null;
let reading = false;

function signedIn() {
  return !!get(cloud).session;
}

async function userId(client) {
  if (!uid) uid = await getSessionUserId(client);
  return uid;
}

async function publish() {
  if (!signedIn() || get(liveLink).available === false) return;
  try {
    const client = cloudClient();
    const at = await writeTimerRow(client, await userId(client), getPomodoro(), deviceId());
    liveLink.update((s) => ({ ...s, available: true, lastWriteAt: at, error: '' }));
  } catch (e) {
    liveLink.update((s) => ({ ...s, error: e?.message || 'Timer nicht geteilt.' }));
  }
}

async function pull() {
  if (reading || !signedIn() || typeof document === 'undefined' || document.visibilityState !== 'visible') return;
  reading = true;
  try {
    const client = cloudClient();
    const { row, missing } = await readTimerRow(client, await userId(client));
    if (missing) {
      liveLink.update((s) => ({ ...s, available: false }));
      return;
    }
    liveLink.update((s) => ({ ...s, available: true, lastReadAt: Date.now(), error: '' }));
    if (row && row.source !== deviceId() && rowIsNewer(row, getPomodoro())) adoptPomodoroState(row.state);
  } catch (e) {
    liveLink.update((s) => ({ ...s, error: e?.message || 'Timer nicht gelesen.' }));
  } finally {
    reading = false;
  }
}

function schedulePoll() {
  clearTimeout(pollTimer);
  const active = !!getPomodoro();
  pollTimer = setTimeout(async () => {
    await pull();
    schedulePoll();
  }, active ? 5000 : 15000);
}

export function startLiveLink() {
  if (started || typeof window === 'undefined') return;
  started = true;
  subscribePomodoro(({ reason }) => {
    if (!PUBLISH_REASONS.has(reason)) return;
    clearTimeout(publishTimer);
    publishTimer = setTimeout(publish, 300);
  });
  let sessionUser;
  cloud.subscribe((c) => {
    // Forget the cached id on sign-out *and* on a switch to another account,
    // or writes would carry the old user_id and be refused by row security.
    const user = c.session ? c.session.user?.id || c.email || 'signed-in' : null;
    if (user === sessionUser) return;
    const signedInNow = !!user && sessionUser !== undefined;
    sessionUser = user;
    uid = null;
    // A sign-in (e.g. in the widget bridge) picks up a running timer at once.
    if (signedInNow) pull();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') pull();
  });
  pull();
  schedulePoll();
}
