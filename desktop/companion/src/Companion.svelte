<script>
  /**
   * The companion window: three states of one window.
   *   island   — a small pill at the screen edge: the running round, the
   *              session or lesson now, or the next action
   *   overview — today at a glance: next action, day line, tasks, capture
   *   panel    — timer, day and tasks side by side, settings
   *
   * Data: Study Hub's own stores on files in the app's data folder, synced
   * with the user's account like any other device. No second source of truth.
   */
  import { onMount } from 'svelte';
  import { invoke, listen, isNative, workArea, windowPosition } from './native.js';
  import { PREFS_KEY, normalizePrefs, placeWindow, dueReminders } from './logic.js';
  import { appState, getState, applyTheme, applyAccent, flush, logFocusMinutes } from '../../../src/lib/stores/app.js';
  import { initPomodoro, setFocusLogHandler, setNotifier } from '../../../src/lib/services/pomodoroEngine.js';
  import { getLastSyncedUid } from '../../../src/lib/services/cloudSync.js';
  import { now as clockNow } from '../../../src/lib/stores/clock.js';
  import { todayKey } from '../../../src/lib/data/dates.js';
  import { toast } from '../../../src/lib/stores/toast.js';
  import Toast from '../../../src/lib/components/Toast.svelte';
  import Island from './ui/Island.svelte';
  import Overview from './ui/Overview.svelte';
  import Panel from './ui/Panel.svelte';

  export let adapter;

  const SYNC_EVERY_MS = 3 * 60_000;

  let mode = 'island';
  let panelView = 'main';
  let prefs = normalizePrefs(readPrefs());
  let cloud = null;
  let cloudState = { configured: true, ready: false, session: null, email: null, syncing: false, online: true, lastError: null, lastSynced: '', accountUid: getLastSyncedUid() };
  let info = { version: '', updater: false };
  let placing = 0;
  let lastSyncAt = 0;

  $: linked = !!cloudState.session || (!!cloudState.accountUid && !prefs.signedOut);
  $: applyTheme($appState.settings.theme);
  $: applyAccent($appState.settings.accent);
  $: checkReminders($clockNow);

  function readPrefs() {
    try {
      return adapter.getItem(PREFS_KEY);
    } catch {
      return null;
    }
  }

  export function updatePrefs(patch) {
    prefs = normalizePrefs({ ...prefs, ...patch });
    adapter.setItem(PREFS_KEY, prefs);
  }

  async function setMode(next, { focus = true } = {}) {
    if (next !== 'panel') panelView = 'main';
    mode = next;
    placing = Date.now();
    const geometry = placeWindow(prefs, next, workArea());
    try {
      await invoke('window_geometry', geometry);
      await invoke('window_layer', { onTop: next === 'panel' ? false : prefs.onTop, taskbar: next === 'panel' });
      await invoke('window_show', { focus: next !== 'island' && focus });
    } catch (e) {
      console.warn('[companion] window', e);
    }
    if (next !== 'island' && Date.now() - lastSyncAt > 60_000) syncNow();
  }

  /** Pull and push the account's data; quiet when offline or signed out. */
  async function syncNow() {
    if (!cloud) return;
    lastSyncAt = Date.now();
    try {
      if (!cloudState.session && cloudState.accountUid && !prefs.signedOut && navigator.onLine !== false) await cloud.refreshSession();
      if (cloudState.session) await cloud.runSync({ reason: 'auto' });
    } catch {
      /* shown through cloudState.lastError */
    }
  }

  function checkReminders(nowMs) {
    if (!prefs.notifySessions || !linked) return;
    const now = new Date(nowMs);
    const today = todayKey(now);
    const sent = prefs.reminded.date === today ? prefs.reminded.keys : [];
    const due = dueReminders(getState(), now, sent);
    if (!due.length) return;
    for (const r of due) invoke('notify', { title: r.title, body: r.body }).catch(() => {});
    updatePrefs({ reminded: { date: today, keys: [...sent, ...due.map((r) => r.key)] } });
  }

  async function quit() {
    try {
      flush();
      await adapter.flush();
    } finally {
      invoke('app_quit').catch(() => {});
    }
  }

  function onKey(event) {
    if (event.key !== 'Escape' || mode === 'island') return;
    if (document.querySelector('[role="dialog"]')) return;
    event.preventDefault();
    setMode('island');
  }

  // A click elsewhere on the desktop folds the overview back into the island.
  function onBlur() {
    if (mode !== 'overview') return;
    setTimeout(() => {
      if (!document.hasFocus() && mode === 'overview') setMode('island', { focus: false });
    }, 200);
  }

  onMount(() => {
    if (!isNative) document.documentElement.dataset.preview = '';
    setFocusLogHandler(logFocusMinutes);
    setNotifier((title, body) => {
      if (prefs.notifyTimer) invoke('notify', { title, body }).catch(() => {});
    });
    initPomodoro();
    if (adapter.recovered.length) toast('Die letzte Speicherung war beschädigt. Die vorherige Kopie wurde geladen.', { duration: 0 });
    const stopError = adapter.onError((message) => {
      if (message) toast(`Speichern fehlgeschlagen: ${message}`);
    });

    invoke('app_info').then((value) => (info = value || info)).catch(() => {});
    setMode('island', { focus: false });

    const unlisten = [];
    listen('companion://reveal', (target) => setMode(target || (mode === 'island' ? 'overview' : mode))).then((u) => unlisten.push(u));
    listen('companion://quit', quit).then((u) => unlisten.push(u));
    // A hand-moved island remembers where it is.
    let moveTimer = null;
    listen('tauri://move', () => {
      if (mode !== 'island' || Date.now() - placing < 800) return;
      clearTimeout(moveTimer);
      moveTimer = setTimeout(() => updatePrefs({ position: 'free', anchor: windowPosition() }), 400);
    }).then((u) => unlisten.push(u));

    // Cloud and the shared live timer: loaded after the first paint.
    (async () => {
      try {
        const neon = await import('../../../src/lib/services/neonClient.js');
        if (!neon.isNeonConfigured()) return;
        cloud = await import('../../../src/lib/stores/cloud.js');
        cloud.cloud.subscribe((value) => (cloudState = value));
        await cloud.initCloud();
        const live = await import('../../../src/lib/stores/liveLink.js');
        live.startLiveLink();
        lastSyncAt = Date.now();
      } catch (e) {
        console.warn('[companion] cloud', e);
      }
    })();
    const syncTimer = setInterval(syncNow, SYNC_EVERY_MS);
    const onOnline = () => syncNow();
    window.addEventListener('online', onOnline);

    return () => {
      stopError();
      clearInterval(syncTimer);
      window.removeEventListener('online', onOnline);
      unlisten.forEach((u) => u());
    };
  });

  async function onSignedIn() {
    updatePrefs({ signedOut: false });
    await syncNow();
  }

  async function onSignOut() {
    if (!cloud) return;
    await cloud.signOut().catch(() => {});
    updatePrefs({ signedOut: true });
  }
</script>

<svelte:window on:keydown={onKey} on:blur={onBlur} />

<div class="window mode-{mode}">
  {#if mode === 'island'}
    <Island {linked} onExpand={() => setMode('overview')} />
  {:else if mode === 'overview'}
    <Overview
      {linked}
      {cloud}
      {cloudState}
      onCollapse={() => setMode('island')}
      onPanel={() => setMode('panel')}
      {onSignedIn}
    />
  {:else}
    <Panel
      bind:view={panelView}
      {linked}
      {cloud}
      {cloudState}
      {prefs}
      {info}
      {updatePrefs}
      {syncNow}
      {onSignedIn}
      {onSignOut}
      onOverview={() => setMode('overview')}
      onCollapse={() => setMode('island')}
      onPlace={() => setMode('panel')}
    />
  {/if}
</div>

<Toast />

<style>
  .window {
    position: absolute;
    inset: 0;
  }
</style>
