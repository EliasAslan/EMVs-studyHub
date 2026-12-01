<script>
  import { createEventDispatcher } from 'svelte';
  import { appState, moduleTitle, updateHomework, toggleSubtask } from '../stores/app.js';
  import { formatDate, relativeDayLabel, daysUntil } from '../data/dates.js';
  import { subtaskCount, nextSessionFor, formatMinutes } from '../data/planning.js';
  import { describeRecurrence } from '../data/recurrence.js';
  import { hint } from '../actions/hint.js';
  import { focusPath } from '../stores/viewPrefs.js';
  import Icon from './Icon.svelte';
  import PlanSessionDialog from './PlanSessionDialog.svelte';
  import RescheduleDialog from './RescheduleDialog.svelte';

  export let hw;
  /** Shared clock value so due labels roll over at midnight. */
  export let now = new Date();
  const dispatch = createEventDispatcher();

  $: days = hw.dueDate ? daysUntil(hw.dueDate, now) : null;
  $: overdue = !hw.done && days !== null && days < 0;
  $: module = hw.moduleId ? moduleTitle($appState, hw.moduleId) : '';
  $: recurrenceLabel = describeRecurrence(hw.recurrence);
  $: steps = subtaskCount(hw);
  $: nextSession = hw.done ? null : nextSessionFor($appState, 'homework', hw.id, now);
  let stepsOpen = false;
  let planOpen = false;
  let moveOpen = false;
  /** Keep only the rows' own space: subtasks open below the row. */
  $: stepsId = `hw-steps-${hw.id}`;

  function sessionLabel(s) {
    const day = relativeDayLabel(s.date, now) || formatDate(s.date, 'short');
    return s.start ? `${day} ${s.start}` : day;
  }
</script>

<div class="hw-wrap" class:done={hw.done} data-item-id={hw.id}>
<div class="hw-row" class:done={hw.done} class:overdue>
  <button
    class="check"
    type="button"
    aria-pressed={hw.done}
    aria-label={`${hw.done ? 'Erledigt' : 'Offen'}: ${hw.title}`}
    on:click={() => dispatch('toggle', hw)}
    use:hint={{ text: hw.done ? 'Wieder öffnen' : 'Als erledigt markieren' }}
  >
    <span class="box" aria-hidden="true">
      {#if hw.done}<Icon name="check" size={14} />{/if}
    </span>
  </button>

  <button
    class="body"
    type="button"
    on:click={() => dispatch('edit', hw)}
    use:hint={{ text: 'Bearbeiten' }}
  >
    <span class="title">{#if hw.important}<span class="imp" aria-label="Wichtig" title="Wichtig"><Icon name="star" size={12} /></span>{/if}{hw.title}</span>
    <span class="meta">
      {#if module}<span class="module">{module}</span>{/if}
      {#if hw.dueDate}
        <span class="due mono">{formatDate(hw.dueDate, 'short')}</span>
        <span class="rel" class:overdue-text={overdue}>{hw.done ? '' : relativeDayLabel(hw.dueDate, now)}</span>
      {:else}
        <span class="rel">ohne Datum</span>
      {/if}
      {#if recurrenceLabel}<span class="recur">{recurrenceLabel}</span>{/if}
      {#if hw.estimateMinutes}<span class="est">≈ {formatMinutes(hw.estimateMinutes)}</span>{/if}
      {#if nextSession}<span class="planned">geplant {sessionLabel(nextSession)}</span>{/if}
    </span>
  </button>

  {#if steps.total}
    <button
      class="steps mono"
      type="button"
      aria-expanded={stepsOpen}
      aria-controls={stepsId}
      aria-label={`Teilaufgaben: ${steps.done} von ${steps.total} erledigt`}
      on:click={() => (stepsOpen = !stepsOpen)}
    >{steps.done}/{steps.total}</button>
  {/if}

  {#if !hw.done}
    <button
      class="icon star"
      class:on={hw.important}
      type="button"
      aria-pressed={!!hw.important}
      aria-label={hw.important ? `${hw.title}: nicht mehr wichtig` : `${hw.title} als wichtig markieren`}
      on:click={() => updateHomework(hw.id, { important: !hw.important })}
      use:hint={{ text: hw.important ? 'Nicht mehr wichtig' : 'Wichtig' }}
    >
      <Icon name="star" size={15} />
    </button>
    <button
      class="icon plan"
      type="button"
      aria-label={`${hw.title} einplanen`}
      on:click={() => (planOpen = true)}
      use:hint={{ text: 'Lernzeit einplanen' }}
    >
      <Icon name="plan" size={15} />
    </button>
    <button
      class="icon move"
      type="button"
      aria-label={`${hw.title} verschieben`}
      on:click={() => (moveOpen = true)}
      use:hint={{ text: 'Verschieben' }}
    >
      <Icon name="move" size={15} />
    </button>
  {/if}

  {#if !hw.done}
    <a
      class="icon focus"
      href={`#${focusPath('homework', hw.id)}`}
      aria-label={`Fokus starten: ${hw.title}`}
      use:hint={{ text: 'Fokus starten' }}
    >
      <Icon name="focus" size={15} />
    </a>
  {/if}
  <button
    class="icon edit"
    type="button"
    aria-label={`${hw.title} bearbeiten`}
    on:click={() => dispatch('edit', hw)}
    use:hint={{ text: 'Bearbeiten' }}
  >
    <Icon name="edit" size={15} />
  </button>
  <button
    class="icon delete"
    type="button"
    aria-label={`${hw.title} löschen`}
    on:click={() => dispatch('delete', hw)}
    use:hint={{ text: 'Löschen' }}
  >
    <Icon name="trash" size={15} />
  </button>
</div>
{#if stepsOpen && steps.total}
  <ul class="step-list" id={stepsId}>
    {#each hw.subtasks as st (st.id)}
      <li>
        <label class="step" class:done={st.done}>
          <input type="checkbox" checked={st.done} on:change={() => toggleSubtask(hw.id, st.id)} />
          <span>{st.text}</span>
        </label>
      </li>
    {/each}
  </ul>
{/if}
</div>
{#if planOpen}<PlanSessionDialog open homeworkId={hw.id} on:close={() => (planOpen = false)} />{/if}
{#if moveOpen}<RescheduleDialog open {hw} on:close={() => (moveOpen = false)} />{/if}

<style>
  .hw-row {
    display: flex;
    align-items: center;
    gap: 2px;
    min-height: 56px;
    padding: 2px var(--space-1);
    border-radius: var(--radius-2);
  }
  .hw-row:hover {
    background: var(--surface-2);
  }
  .check {
    display: grid;
    place-items: center;
    width: 40px;
    height: 44px;
    flex: none;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--accent-ink);
  }
  .box {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border: 1.5px solid var(--rule-strong);
    border-radius: 7px;
    background: var(--surface);
    transition: background var(--motion), border-color var(--motion);
  }
  .check:hover .box {
    border-color: var(--accent);
  }
  .done .box {
    background: var(--accent);
    border-color: var(--accent);
  }
  .body {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    flex: 1;
    min-width: 0;
    min-height: 44px;
    border: 0;
    background: transparent;
    padding: var(--space-1) var(--space-1);
    text-align: left;
  }
  .title {
    font-size: var(--text-sm);
    font-weight: 550;
    line-height: 1.3;
    overflow-wrap: anywhere;
  }
  .done .title {
    color: var(--ink-3);
    text-decoration: line-through;
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--space-2);
    font-size: var(--text-xs);
    color: var(--ink-3);
  }
  .module {
    color: var(--ink-2);
  }
  .overdue-text {
    color: var(--warn);
    font-weight: 600;
  }
  .icon {
    display: grid;
    place-items: center;
    width: 36px;
    height: 40px;
    flex: none;
    padding: 0;
    border: 0;
    border-radius: var(--radius-1);
    background: transparent;
    color: var(--ink-3);
    opacity: 1;
  }
  .hw-row:hover .icon,
  .icon:focus-visible {
    opacity: 1;
  }
  .icon:hover {
    background: var(--surface);
    color: var(--ink);
  }
  .imp {
    display: inline-flex;
    margin-right: 4px;
    color: var(--warn);
    vertical-align: -1px;
  }
  .imp :global(svg) {
    fill: currentColor;
  }
  .star.on {
    color: var(--warn);
  }
  .star.on :global(svg) {
    fill: currentColor;
  }
  .est,
  .planned {
    color: var(--ink-2);
  }
  .planned {
    color: var(--accent);
  }
  .steps {
    flex: none;
    min-width: 40px;
    height: 28px;
    padding: 0 8px;
    border: 1px solid var(--rule);
    border-radius: var(--radius-pill);
    background: var(--surface);
    color: var(--ink-2);
    font-size: var(--text-xs);
    cursor: pointer;
  }
  .steps[aria-expanded='true'] {
    border-color: var(--accent);
    color: var(--ink);
  }
  .step-list {
    list-style: none;
    margin: 0 0 var(--space-2);
    padding: 0 var(--space-2) 0 52px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .step {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 32px;
    font-size: var(--text-sm);
    cursor: pointer;
  }
  .step.done span {
    color: var(--ink-3);
    text-decoration: line-through;
  }
  .delete:hover {
    color: var(--danger);
    background: var(--danger-soft);
  }
  @media (pointer: coarse) {
    .icon {
      width: 44px;
      height: 44px;
      opacity: 1;
    }
  }
  @media (max-width: 420px) {
    .edit,
    .star {
      display: none;
    }
  }
</style>
