<script>
  /** The focus timer in full: the same engine as the website, shared live. */
  import { onMount } from 'svelte';
  import { appState } from '../../../../src/lib/stores/app.js';
  import { focusTask } from '../../../../src/lib/stores/viewPrefs.js';
  import { todayKey } from '../../../../src/lib/data/dates.js';
  import {
    subscribePomodoro,
    startPomodoro,
    pausePomodoro,
    resumePomodoro,
    chooseBreak,
    skipBreak,
    startNextRound,
    dismissPomodoro,
    setPomodoroLink,
    STATUS,
    PHASE,
    remainingMs,
  } from '../../../../src/lib/services/pomodoroEngine.js';
  import { formatClock, progressPct, roundLabel, normalizeCycle } from '../../../../src/lib/services/pomodoro.js';
  import Icon from '../../../../src/lib/components/Icon.svelte';

  let timer = null;
  let prefs = {};
  let tick = Date.now();

  onMount(() =>
    subscribePomodoro(({ state, prefs: p }) => {
      timer = state;
      prefs = p || {};
      tick = Date.now();
    }),
  );

  $: cycle = normalizeCycle(prefs);
  $: clock = timer ? formatClock(remainingMs(timer, tick)) : formatClock(cycle.workMinutes * 60_000);
  $: pct = timer ? progressPct(timer, tick) : 0;
  $: phase = !timer ? 'Bereit' : timer.phase === PHASE.work ? 'Fokus' : timer.phase === 'longBreak' ? 'Lange Pause' : 'Pause';
  $: today = todayKey(new Date(tick));
  $: options = [
    ...($appState.sessions || [])
      .filter((s) => s.status === 'planned' && s.date === today)
      .map((s) => ({ value: `session:${s.id}`, label: `Lernzeit: ${s.title || 'ohne Titel'}` })),
    ...($appState.homework || []).filter((h) => !h.done).map((h) => ({ value: `homework:${h.id}`, label: h.title })),
    ...($appState.exams || []).filter((e) => e.date && e.date >= today).map((e) => ({ value: `exam:${e.id}`, label: `Prüfung: ${e.title}` })),
  ];
  $: selected = timer?.link ? `${timer.link.kind}:${timer.link.id}` : $focusTask ? `${$focusTask.kind}:${$focusTask.id}` : '';

  function pick(event) {
    const [kind, id] = String(event.currentTarget.value).split(':');
    const link = kind && id ? { kind, id } : null;
    focusTask.set(link);
    if (timer) setPomodoroLink(link);
  }
</script>

<section class="timer" aria-label="Fokus-Timer">
  <p class="phase">{phase}{#if timer && roundLabel(timer)}<span class="round">{roundLabel(timer)}</span>{/if}</p>
  <p class="clock" class:running={timer?.status === STATUS.running}>{clock}</p>
  <div class="bar" aria-hidden="true"><span style:transform={`scaleX(${pct / 100})`}></span></div>

  <label class="task">
    <span>Woran</span>
    <select value={selected} on:change={pick}>
      <option value="">Freie Runde</option>
      {#each options as option (option.value)}<option value={option.value}>{option.label}</option>{/each}
    </select>
  </label>

  <div class="controls">
    {#if !timer}
      <button class="btn btn-primary" type="button" on:click={() => startPomodoro({ link: $focusTask || null })}><Icon name="play" size={15} /> Start · {cycle.workMinutes} Min</button>
    {:else if timer.status === STATUS.running}
      <button class="btn btn-primary" type="button" on:click={pausePomodoro}><Icon name="pause" size={15} /> Pause</button>
      {#if timer.phase !== PHASE.work}<button class="btn" type="button" on:click={skipBreak}>Pause beenden</button>{/if}
    {:else if timer.status === STATUS.paused}
      <button class="btn btn-primary" type="button" on:click={resumePomodoro}><Icon name="play" size={15} /> Weiter</button>
    {:else if timer.status === STATUS.workDone}
      <button class="btn btn-primary" type="button" on:click={() => chooseBreak('short')}>Kurze Pause · {cycle.shortBreakMinutes} Min</button>
      <button class="btn" type="button" on:click={() => chooseBreak('long')}>Lange Pause</button>
    {:else}
      <button class="btn btn-primary" type="button" on:click={startNextRound}><Icon name="play" size={15} /> Nächste Runde</button>
    {/if}
    {#if timer}
      <button class="btn btn-ghost" type="button" on:click={dismissPomodoro}>Beenden</button>
    {/if}
  </div>
  <p class="hint">Läuft auch in Study Hub im Browser weiter, wenn du angemeldet bist.</p>
</section>

<style>
  .timer {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .phase {
    color: var(--ink-2);
    font-size: var(--text-sm);
    font-weight: 600;
  }
  .round {
    color: var(--ink-3);
    font-weight: 500;
  }
  .round::before {
    content: '·';
    margin: 0 6px;
  }
  .clock {
    font-family: var(--font-display);
    font-size: 3.5rem;
    font-weight: 300;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.03em;
    line-height: 1;
  }
  .clock.running {
    color: var(--accent-strong);
  }
  .bar {
    height: 3px;
    border-radius: 2px;
    background: var(--rule);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    background: var(--accent);
    transform-origin: left;
    transition: transform 900ms linear;
  }
  .task {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 6px;
    color: var(--ink-2);
    font-size: var(--text-xs);
    font-weight: 600;
  }
  select {
    min-height: 36px;
    padding: 0 8px;
    border: 1px solid var(--rule-strong);
    border-radius: 9px;
    background: var(--surface);
    color: var(--ink);
    font: inherit;
    font-size: var(--text-sm);
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 4px;
  }
  .hint {
    margin-top: 2px;
    color: var(--ink-3);
    font-size: var(--text-xs);
    line-height: 1.4;
  }
</style>
