<script>
  /** Today at a glance: the next action, the day line, what is due, capture. */
  import { planningState } from '../../../../src/lib/stores/planning.js';
  import { now as clockNow } from '../../../../src/lib/stores/clock.js';
  import { dayContext } from '../../../../src/lib/data/today.js';
  import NowCard from '../../../../src/lib/components/NowCard.svelte';
  import DayTimeline from '../../../../src/lib/components/DayTimeline.svelte';
  import PlanSessionDialog from '../../../../src/lib/components/PlanSessionDialog.svelte';
  import Icon from '../../../../src/lib/components/Icon.svelte';
  import TaskList from './TaskList.svelte';
  import QuickAdd from './QuickAdd.svelte';
  import SignIn from './SignIn.svelte';

  export let linked = false;
  export let cloud = null;
  export let cloudState = {};
  export let onCollapse = () => {};
  export let onPanel = () => {};
  export let onSignedIn = () => {};

  let plan = null;
  const dayFmt = new Intl.DateTimeFormat('de-CH', { weekday: 'long', day: 'numeric', month: 'long' });

  $: nowDate = new Date($clockNow);
  $: context = dayContext($planningState, nowDate);
</script>

<div class="surface">
  <header class="head" data-tauri-drag-region>
    <div class="titles" data-tauri-drag-region>
      <p class="date" data-tauri-drag-region>{dayFmt.format(nowDate)}</p>
      <p class="kind" class:warn={context.overloaded} data-tauri-drag-region>{context.overloaded ? 'Voller Tag' : context.title}</p>
    </div>
    <button class="icon" type="button" on:click={onPanel} aria-label="Panel öffnen" title="Panel öffnen"><Icon name="expand" size={16} /></button>
    <button class="icon" type="button" on:click={onCollapse} aria-label="Zur Insel verkleinern" title="Verkleinern (Esc)"><Icon name="minus" size={16} /></button>
  </header>

  <div class="body">
    {#if !linked}
      <SignIn {cloud} {cloudState} {onSignedIn} />
    {:else}
      <p class="context">{context.line}</p>
      <NowCard onOpenFocus={() => {}} onPlan={(c) => (plan = c?.kind === 'exam' ? { examId: c.id } : {})} />
      <section>
        <h2>Tagesablauf</h2>
        <DayTimeline compact onStarted={() => {}} onOpenItem={() => {}} onPlan={(session, start) => (plan = session ? { session } : { start })} />
      </section>
      <section>
        <h2>Fällig in drei Tagen</h2>
        <TaskList days={3} limit={6} />
      </section>
    {/if}
  </div>

  {#if linked}
    <footer class="foot">
      <QuickAdd />
    </footer>
  {/if}
</div>

{#if plan}
  <PlanSessionDialog open session={plan.session || null} examId={plan.examId || null} start={plan.start || ''} on:close={() => (plan = null)} on:saved={() => (plan = null)} />
{/if}

<style>
  .surface {
    position: absolute;
    inset: 8px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: 16px;
    background: var(--frame);
    box-shadow:
      0 0 0 1px var(--frame-edge),
      0 10px 28px rgb(0 0 0 / 0.18);
    animation: open 240ms var(--ease-spring);
  }
  .head {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 14px 10px 8px 18px;
  }
  .titles {
    flex: 1;
    min-width: 0;
  }
  .date {
    font-family: var(--font-display);
    font-size: var(--text-lg);
    font-weight: 650;
    letter-spacing: -0.01em;
  }
  .kind {
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .kind.warn {
    color: var(--warn);
    font-weight: 600;
  }
  .icon {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: none;
    color: var(--ink-2);
    cursor: pointer;
  }
  .icon:hover {
    background: var(--surface-2);
    color: var(--ink);
  }
  .body {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 18px;
    min-height: 0;
    padding: 0 16px 16px;
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  .context {
    margin-top: -4px;
    color: var(--ink-2);
    font-size: var(--text-xs);
    line-height: 1.5;
  }
  section {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  h2 {
    font-size: var(--text-sm);
    font-weight: 650;
  }
  .foot {
    padding: 10px 12px 12px;
    border-top: 1px solid var(--rule);
    background: var(--frame);
  }
  /* The shared "Jetzt" card, a little tighter in a narrow window. */
  .body :global(.now) {
    padding: 16px 16px 14px;
  }
  .body :global(.now .title) {
    font-size: 1.125rem;
  }
  @keyframes open {
    from {
      transform: scale(0.97) translateY(-6px);
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .surface {
      animation: none;
    }
  }
</style>
