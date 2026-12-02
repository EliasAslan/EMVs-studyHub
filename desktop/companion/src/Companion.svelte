<script>
  /**
   * The companion window: four states.
   *   notch    — a thin bar at the screen edge; the idle default
   *   pill     — one line about now; appears while the pointer rests on the notch
   *   expanded — today at a glance (next action, day line, tasks, capture); a click on the pill
   *   panel    — timer, day and tasks side by side, settings; the "grosse Ansicht" button
   *
   * Notch, pill and expanded are one shape in one fixed, transparent window
   * ("stage"): only the shape's size changes, as a CSS transition, so nothing
   * jumps or flickers. Outside the shape the shell lets clicks through and
   * tells us when the pointer crosses into it (`companion://hover`). The panel
   * resizes the window.
   *
   * Leaving: Esc, a click beside the expanded view or anywhere else goes back
   * to the pill; with the pointer away, nothing typed and no dialog open, the
   * pill folds into the notch after 3 s and the expanded view after 8 s.
   *
   * Data: Study Hub's own stores on files in the app's data folder, synced
   * with the user's account like any other device. No second source of truth.
   */
  import { onMount } from 'svelte';
  import { fade } from 'svelte/transition';
  import { invoke, listen, isNative } from './native.js';
  import { PREFS_KEY, normalizePrefs, windowPlacement, stageLayout, IDLE_MS, EXPANDED_IDLE_MS, HOVER_OPEN_MS, dueReminders } from './logic.js';
  import { appState, getState, applyTheme, applyAccent, flush, logFocusMinutes } from '../../../src/lib/stores/app.js';
  import { initPomodoro, setFocusLogHandler, setNotifier, subscribePomodoro, STATUS } from '../../../src/lib/services/pomodoroEngine.js';
  import { progressPct } from '../../../src/lib/services/pomodoro.js';
  import { getLastSyncedUid } from '../../../src/lib/services/cloudSync.js';
  import { now as clockNow } from '../../../src/lib/stores/clock.js';
  import { todayKey } from '../../../src/lib/data/dates.js';
  import { toast } from '../../../src/lib/stores/toast.js';
  import Toast from '../../../src/lib/components/Toast.svelte';
  import Pill from './ui/Pill.svelte';
  import Overview from './ui/Overview.svelte';
  import Panel from './ui/Panel.svelte';

  export let adapter;

  const SYNC_EVERY_MS = 3 * 60_000;
  const reduceMotion = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const ms = (value) => (reduceMotion ? 0 : value);

  let mode = 'notch';
  let panelView = 'main';
  let prefs = normalizePrefs(readPrefs());
  let cloud = null;
  let cloudState = { configured: true, ready: false, session: null, email: null, syncing: false, online: true, lastError: null, lastSynced: '', accountUid: getLastSyncedUid() };
  let info = { version: '', updater: false };
  let lastSyncAt = 0;
  let stagePlaced = false;

  // Pointer over the shape (from the shell; in the browser preview from the page).
  let hover = false;
  // A fullscreen app is in front (from the shell): the stage steps aside.
  let away = false;
  let idleTimer = null;
  let openTimer = null;
  let stageEl;
  let downAt = null;

  // The timer, shared by the notch (progress line) and the pill.
  let timer = null;
  let timerTick = Date.now();

  $: linked = !!cloudState.session || (!!cloudState.accountUid && !prefs.signedOut);
  $: applyTheme($appState.settings.theme);
  $: applyAccent($appState.settings.accent);
  $: checkReminders($clockNow);
  $: nowDate = new Date(Math.max($clockNow, timerTick));
  $: inStage = mode !== 'panel';
  $: layout = stageLayout(prefs, inStage ? mode : 'expanded');
  $: running = !!timer && (timer.status === STATUS.running || timer.status === STATUS.paused);
  $: notchProgress = running ? progressPct(timer, nowDate.getTime()) / 100 : 0;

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

  /** Put the stage window at its edge (only when it is not already there). */
  async function placeStage(force = false) {
    if (stagePlaced && !force) return;
    await invoke('window_place', { placement: windowPlacement(prefs, 'stage') });
    await invoke('window_layer', { onTop: prefs.onTop, taskbar: false });
    stagePlaced = true;
  }

  async function setMode(next, { focus = false } = {}) {
    const prev = mode;
    clearTimeout(openTimer);
    if (next === prev) {
      armIdle();
      return;
    }
    if (next !== 'panel') panelView = 'main';
    else away = false;
    mode = next;
    try {
      if (next === 'panel') {
        stagePlaced = false;
        await invoke('window_hit', { rect: null });
        await invoke('window_place', { placement: windowPlacement(prefs, 'panel') });
        await invoke('window_layer', { onTop: false, taskbar: true });
        await invoke('window_show', { focus: true });
      } else {
        const fromPanel = prev === 'panel';
        await placeStage();
        await invoke('window_hit', { rect: stageLayout(prefs, next).hit });
        // Showing an already visible window would take the focus away from
        // the app the user is in; only after the panel (or when asked).
        if (fromPanel || focus) await invoke('window_show', { focus });
      }
    } catch (e) {
      console.warn('[companion] window', e);
    }
    armIdle();
    if ((next === 'expanded' || next === 'panel') && Date.now() - lastSyncAt > 60_000) syncNow();
  }

  /* ---------- hover and inactivity ---------- */

  /** Typing, a dialog or a menu: the expanded view stays open. */
  function busy() {
    const a = document.activeElement;
    const typing = !!a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable);
    return typing || !!document.querySelector('[role="dialog"], [role="menu"]');
  }

  function armIdle() {
    clearTimeout(idleTimer);
    if ((mode !== 'pill' && mode !== 'expanded') || hover) return;
    idleTimer = setTimeout(() => {
      if ((mode !== 'pill' && mode !== 'expanded') || hover) return;
      if (busy()) armIdle();
      else setMode('notch');
    }, mode === 'expanded' ? EXPANDED_IDLE_MS : IDLE_MS);
  }

  function onHover(inside) {
    if (hover === inside) return;
    hover = inside;
    if (inside) {
      clearTimeout(idleTimer);
      if (mode === 'notch') {
        clearTimeout(openTimer);
        openTimer = setTimeout(() => hover && mode === 'notch' && setMode('pill'), HOVER_OPEN_MS);
      }
    } else {
      clearTimeout(openTimer);
      armIdle();
    }
  }

  /** Any interaction with the companion restarts the wait. */
  function activity() {
    if (mode === 'pill' || mode === 'expanded') armIdle();
  }

  /** Browser preview: no shell, so the page checks the pointer against the same area. */
  function previewPointer(event) {
    if (isNative || !stageEl || !inStage) return;
    const r = stageEl.getBoundingClientRect();
    const hit = stageLayout(prefs, mode).hit;
    const x = event.clientX - r.left;
    const y = event.clientY - r.top;
    onHover(x >= hit.x && x <= hit.x + hit.width && y >= hit.y && y <= hit.y + hit.height);
  }

  /* ---------- clicks beside and outside ---------- */

  function stageDown(event) {
    downAt = event.target === stageEl ? { x: event.clientX, y: event.clientY } : null;
  }

  /**
   * A click on the stage itself (beside the expanded view, never on a button,
   * field or text inside it) folds back to the pill. A drag or a text
   * selection does not count.
   */
  function stageUp(event) {
    const start = downAt;
    downAt = null;
    if (!start || event.target !== stageEl || mode !== 'expanded') return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 4) return;
    if (window.getSelection?.()?.toString()) return;
    setMode('pill');
  }

  /** Browser preview: a click on the stand-in desktop counts as "outside". */
  function windowDown(event) {
    if (isNative || mode !== 'expanded' || stageEl?.contains(event.target)) return;
    if (event.target.closest?.('[role="dialog"], .toast, .toasts')) return;
    setMode('pill');
  }

  // A click in another app takes the focus: the expanded view becomes the pill.
  function onBlur() {
    if (mode !== 'expanded') return;
    setTimeout(() => {
      if (!document.hasFocus() && mode === 'expanded') setMode('pill');
    }, 150);
  }

  function onKey(event) {
    activity();
    if (event.key !== 'Escape' || mode === 'notch') return;
    if (document.querySelector('[role="dialog"], [role="menu"]')) return;
    event.preventDefault();
    setMode(mode === 'expanded' || mode === 'panel' ? 'pill' : 'notch');
  }

  /* ---------- data ---------- */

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

  /** The position changed in the settings: place the current window again. */
  async function replace() {
    try {
      if (mode === 'panel') await invoke('window_place', { placement: windowPlacement(prefs, 'panel') });
      else {
        await placeStage(true);
        await invoke('window_hit', { rect: stageLayout(prefs, mode).hit });
      }
    } catch (e) {
      console.warn('[companion] window', e);
    }
  }

  onMount(() => {
    if (!isNative) document.documentElement.dataset.preview = '';
    setFocusLogHandler(logFocusMinutes);
    setNotifier((title, body) => {
      if (prefs.notifyTimer) invoke('notify', { title, body }).catch(() => {});
    });
    initPomodoro();
    const stopTimer = subscribePomodoro(({ state }) => {
      timer = state;
      timerTick = Date.now();
    });
    if (adapter.recovered.length) toast('Die letzte Speicherung war beschädigt. Die vorherige Kopie wurde geladen.', { duration: 0 });
    const stopError = adapter.onError((message) => {
      if (message) toast(`Speichern fehlgeschlagen: ${message}`);
    });

    invoke('app_info').then((value) => (info = value || info)).catch(() => {});
    (async () => {
      try {
        await placeStage(true);
        await invoke('window_hit', { rect: stageLayout(prefs, 'notch').hit });
        await invoke('window_show', { focus: false });
      } catch (e) {
        console.warn('[companion] window', e);
      }
    })();

    const unlisten = [];
    listen('companion://hover', (inside) => onHover(!!inside)).then((u) => unlisten.push(u));
    listen('companion://fullscreen', (full) => {
      away = !!full;
      if (away && mode !== 'panel') {
        hover = false;
        setMode('notch');
      }
    }).then((u) => unlisten.push(u));
    listen('companion://reveal', (target) => setMode(target === 'panel' ? 'panel' : 'expanded', { focus: true })).then((u) => unlisten.push(u));
    listen('companion://quit', quit).then((u) => unlisten.push(u));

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
      stopTimer();
      stopError();
      clearInterval(syncTimer);
      clearTimeout(idleTimer);
      clearTimeout(openTimer);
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

<svelte:window
  on:keydown={onKey}
  on:blur={onBlur}
  on:pointermove={(e) => {
    previewPointer(e);
    activity();
  }}
  on:pointerdown={windowDown}
  on:wheel|passive={activity}
  on:focusin={activity}
/>


{#if inStage}
  <!-- svelte-ignore a11y-no-static-element-interactions -->
  <div
    class="stage state-{mode} edge-{layout.edge} align-{layout.align}"
    class:running
    class:away
    bind:this={stageEl}
    on:pointerdown={stageDown}
    on:pointerup={stageUp}
  >
    <div
      class="shape"
      style:left={`${layout.rect.x}px`}
      style:top={`${layout.rect.y}px`}
      style:width={`${layout.rect.width}px`}
      style:height={`${layout.rect.height}px`}
    >
      {#if mode === 'notch'}
        <button
          class="notch"
          type="button"
          aria-label="Study Hub öffnen"
          on:click={() => setMode('expanded', { focus: true })}
          on:focus={() => setMode('pill')}
          in:fade={{ duration: ms(120), delay: ms(120) }}
        >
          {#if running}<span class="notch-progress" style:width={`${Math.round(notchProgress * 100)}%`}></span>{/if}
        </button>
      {:else if mode === 'pill'}
        <div class="layer" in:fade={{ duration: ms(140), delay: ms(90) }} out:fade={{ duration: ms(70) }}>
          <Pill {linked} {timer} {nowDate} onExpand={() => setMode('expanded', { focus: true })} />
        </div>
      {:else}
        <div class="layer" in:fade={{ duration: ms(160), delay: ms(140) }} out:fade={{ duration: ms(70) }}>
          <Overview
            {linked}
            {cloud}
            {cloudState}
            onCollapse={() => setMode('pill')}
            onPanel={() => setMode('panel')}
            {onSignedIn}
          />
        </div>
      {/if}
    </div>
  </div>
{:else}
  <div class="window" in:fade={{ duration: ms(120) }}>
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
      onOverview={() => setMode('expanded', { focus: true })}
      onCollapse={() => setMode('pill')}
      onPlace={replace}
    />
  </div>
{/if}

<Toast />

<style>
  .window,
  .stage {
    position: absolute;
    inset: 0;
  }
  /*
   * One shape for notch, pill and expanded. Size, corners and colour move
   * together on one curve (Windows' "decelerate"), content fades in after.
   */
  .shape {
    position: absolute;
    overflow: hidden;
    border-radius: 8px;
    background: var(--c-surface);
    box-shadow: var(--c-shadow);
    transition:
      left 300ms var(--c-ease),
      top 300ms var(--c-ease),
      width 300ms var(--c-ease),
      height 300ms var(--c-ease),
      border-radius 300ms var(--c-ease),
      background-color 200ms ease,
      box-shadow 200ms ease;
  }
  .state-pill .shape {
    border-radius: 22px;
  }
  .state-notch .shape {
    border-radius: 0 0 4px 4px;
    background: var(--c-notch);
    /* An inner light edge so it reads on dark windows too, a soft drop on light ones. */
    box-shadow:
      inset 0 0 0 1px var(--c-notch-edge),
      0 1px 3px rgb(0 0 0 / 0.3);
  }
  .layer {
    position: absolute;
    inset: 0;
  }
  .stage {
    transition: opacity 200ms ease;
  }
  .stage.away {
    opacity: 0;
    pointer-events: none;
  }
  .notch {
    position: absolute;
    inset: 0;
    padding: 0;
    border: 0;
    background: none;
    cursor: default;
  }
  .notch:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  .notch-progress {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    background: var(--accent);
    transition: width 900ms linear;
  }
  @media (prefers-reduced-motion: reduce) {
    .shape,
    .notch-progress {
      transition: none;
    }
  }
</style>
