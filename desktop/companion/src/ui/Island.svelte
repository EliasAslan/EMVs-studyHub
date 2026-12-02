<script>
  /**
   * The collapsed island: one line about now. Dark in every theme so it
   * reads on any wallpaper. Click to open; drag by the grip to move.
   */
  import { onMount } from 'svelte';
  import { islandContent } from '../logic.js';
  import { planningState } from '../../../../src/lib/stores/planning.js';
  import { now as clockNow } from '../../../../src/lib/stores/clock.js';
  import { todayChoice, choiceFor } from '../../../../src/lib/stores/viewPrefs.js';
  import { recommendNext } from '../../../../src/lib/data/today.js';
  import { todayKey } from '../../../../src/lib/data/dates.js';
  import {
    subscribePomodoro,
    pausePomodoro,
    resumePomodoro,
    chooseBreak,
    startNextRound,
    recommendedBreakType,
    STATUS,
  } from '../../../../src/lib/services/pomodoroEngine.js';
  import Icon from '../../../../src/lib/components/Icon.svelte';

  export let linked = true;
  export let onExpand = () => {};

  let timer = null;
  let tick = Date.now();

  onMount(() =>
    subscribePomodoro(({ state }) => {
      timer = state;
      tick = Date.now();
    }),
  );

  $: nowDate = new Date(Math.max($clockNow, tick));
  $: primary = linked ? recommendNext($planningState, nowDate, choiceFor($todayChoice, todayKey(nowDate))).primary : null;
  $: content = islandContent({ state: $planningState, timer, now: nowDate, linked, primary });
  $: ring = content.kind === 'timer' ? Math.max(0, Math.min(1, content.progress || 0)) : 0;

  function timerButton() {
    if (!timer) return;
    if (timer.status === STATUS.running) pausePomodoro();
    else if (timer.status === STATUS.paused) resumePomodoro();
    else if (timer.status === STATUS.workDone) chooseBreak(recommendedBreakType(timer));
    else if (timer.status === STATUS.breakDone) startNextRound();
  }
</script>

<div class="island tone-{content.tone}" class:paused={content.paused}>
  <button class="main" type="button" on:click={onExpand} aria-label={`${content.title}, ${content.detail}. Öffnen`}>
    <span class="lead" aria-hidden="true">
      {#if content.kind === 'timer'}
        <svg viewBox="0 0 28 28" width="28" height="28">
          <circle class="track" cx="14" cy="14" r="11.5" />
          <circle class="arc" cx="14" cy="14" r="11.5" style:stroke-dashoffset={72.26 * (1 - ring)} />
        </svg>
      {:else if content.kind === 'lesson'}
        <span class="dot live"></span>
      {:else if content.kind === 'session' || content.kind === 'timer-done'}
        <Icon name="focus" size={16} />
      {:else if content.kind === 'setup'}
        <span class="mark">S</span>
      {:else}
        <Icon name="today" size={16} />
      {/if}
    </span>
    <span class="text">
      <span class="title">{content.title}</span>
      <span class="detail">{content.detail}</span>
    </span>
    {#if content.value}<span class="value">{content.value}</span>{/if}
  </button>
  {#if content.kind === 'timer' || content.kind === 'timer-done'}
    <button class="action" type="button" on:click|stopPropagation={timerButton} aria-label={timer?.status === STATUS.running ? 'Pausieren' : 'Weiter'}>
      <Icon name={timer?.status === STATUS.running ? 'pause' : 'play'} size={15} />
    </button>
  {/if}
  <span class="grip" data-tauri-drag-region title="Ziehen zum Verschieben" aria-hidden="true">
    <i data-tauri-drag-region></i><i data-tauri-drag-region></i><i data-tauri-drag-region></i>
  </span>
</div>

<style>
  .island {
    --pill: #18181b;
    --pill-ink: #f4f4f5;
    --pill-ink-2: rgb(244 244 245 / 0.62);
    position: absolute;
    top: 8px;
    right: 10px;
    bottom: 14px;
    left: 10px;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 0 6px 0 8px;
    border-radius: 999px;
    background: var(--pill);
    color: var(--pill-ink);
    box-shadow:
      0 0 0 1px rgb(255 255 255 / 0.06) inset,
      0 6px 18px rgb(0 0 0 / 0.28);
    animation: settle 280ms var(--ease-spring);
  }
  .main {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 10px;
    min-width: 0;
    height: 100%;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .main:focus-visible,
  .action:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
    border-radius: 999px;
  }
  .lead {
    display: grid;
    flex: none;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: rgb(255 255 255 / 0.08);
    color: var(--pill-ink);
  }
  /* The accent lifted towards white so it reads on the dark pill in any theme. */
  .tone-accent .lead {
    color: color-mix(in srgb, var(--accent) 55%, white);
  }
  svg {
    transform: rotate(-90deg);
  }
  .track,
  .arc {
    fill: none;
    stroke-width: 3;
  }
  .track {
    stroke: rgb(255 255 255 / 0.14);
  }
  .arc {
    stroke: color-mix(in srgb, var(--accent) 60%, white);
    stroke-dasharray: 72.26;
    stroke-linecap: round;
    transition: stroke-dashoffset 900ms linear;
  }
  .paused .arc {
    stroke: rgb(255 255 255 / 0.45);
  }
  .dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #4ade80;
    box-shadow: 0 0 0 4px rgb(74 222 128 / 0.18);
  }
  .mark {
    font-size: 13px;
    font-weight: 800;
  }
  .text {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
    line-height: 1.2;
  }
  .title {
    overflow: hidden;
    font-size: 13.5px;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .detail {
    overflow: hidden;
    color: var(--pill-ink-2);
    font-size: 12px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .value {
    flex: none;
    padding-right: 4px;
    font-size: 17px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.01em;
  }
  .action {
    display: grid;
    flex: none;
    place-items: center;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: rgb(255 255 255 / 0.1);
    color: var(--pill-ink);
    cursor: pointer;
    transition: background var(--motion-quick);
  }
  .action:hover {
    background: rgb(255 255 255 / 0.18);
  }
  .grip {
    display: grid;
    flex: none;
    grid-template-columns: repeat(1, 4px);
    gap: 3px;
    place-content: center;
    width: 18px;
    height: 100%;
    cursor: grab;
    opacity: 0.45;
    transition: opacity var(--motion-quick);
  }
  .island:hover .grip {
    opacity: 0.8;
  }
  .grip i {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: var(--pill-ink);
  }
  @keyframes settle {
    from {
      transform: scale(0.96);
      opacity: 0.6;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .island {
      animation: none;
    }
    .arc {
      transition: none;
    }
  }
</style>
