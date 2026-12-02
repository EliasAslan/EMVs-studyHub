<script>
  /** Open homework that is overdue or due within `days`, ticked off in place. */
  import { appState, toggleHomework } from '../../../../src/lib/stores/app.js';
  import { now as clockNow } from '../../../../src/lib/stores/clock.js';
  import { todayKey, addDays, daysBetween, formatDate } from '../../../../src/lib/data/dates.js';
  import { formatMinutes } from '../../../../src/lib/data/planning.js';
  import { toast } from '../../../../src/lib/stores/toast.js';
  import Icon from '../../../../src/lib/components/Icon.svelte';

  export let days = 7;
  export let limit = 8;

  $: today = todayKey(new Date($clockNow));
  $: until = addDays(today, days);
  $: open = ($appState.homework || [])
    .filter((h) => !h.done && (!h.dueDate || h.dueDate <= until))
    .sort((a, b) => (a.dueDate || '9999') < (b.dueDate || '9999') ? -1 : (a.dueDate || '9999') > (b.dueDate || '9999') ? 1 : (b.important ? 1 : 0) - (a.important ? 1 : 0));
  $: shown = open.slice(0, limit);

  function when(h) {
    if (!h.dueDate) return 'ohne Datum';
    const d = daysBetween(today, h.dueDate);
    if (d < 0) return d === -1 ? 'seit gestern' : `seit ${-d} Tagen`;
    if (d === 0) return 'heute';
    if (d === 1) return 'morgen';
    return formatDate(h.dueDate, 'short');
  }

  function code(id) {
    const m = ($appState.modules || []).find((x) => x.id === id);
    return m ? m.code || m.title : '';
  }

  function tick(h) {
    toggleHomework(h.id);
    toast('Erledigt', { action: { label: 'Rückgängig', fn: () => toggleHomework(h.id) } });
  }
</script>

{#if shown.length}
  <ul class="tasks">
    {#each shown as h (h.id)}
      {@const late = h.dueDate && h.dueDate < today}
      <li>
        <button class="check" type="button" on:click={() => tick(h)} aria-label={`${h.title} erledigt`}>
          <span class="box"><Icon name="check" size={12} stroke={2.4} /></span>
        </button>
        <span class="body">
          <span class="title">{#if h.important}<span class="imp" aria-label="Wichtig">★</span>{/if}{h.title}</span>
          <span class="meta">
            {#if code(h.moduleId)}<span>{code(h.moduleId)}</span>{/if}
            <span class:late>{when(h)}</span>
            {#if h.estimateMinutes}<span>{formatMinutes(h.estimateMinutes)}</span>{/if}
          </span>
        </span>
      </li>
    {/each}
  </ul>
  {#if open.length > shown.length}<p class="more">+ {open.length - shown.length} weitere in Study Hub</p>{/if}
{:else}
  <p class="empty">Nichts fällig in den nächsten {days} Tagen.</p>
{/if}

<style>
  .tasks {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    padding: 4px 0;
  }
  li + li {
    border-top: 1px solid var(--rule);
  }
  .check {
    display: grid;
    flex: none;
    place-items: center;
    width: 30px;
    height: 32px;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
  }
  .box {
    display: grid;
    place-items: center;
    width: 18px;
    height: 18px;
    border: 1.5px solid var(--rule-strong);
    border-radius: 6px;
    color: transparent;
    transition: border-color var(--motion-quick), color var(--motion-quick), background var(--motion-quick);
  }
  .check:hover .box {
    border-color: var(--accent);
    color: var(--accent);
  }
  .body {
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding-top: 6px;
  }
  .title {
    overflow: hidden;
    font-size: var(--text-sm);
    font-weight: 550;
    line-height: 1.3;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .imp {
    margin-right: 4px;
    color: var(--warn);
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0 8px;
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .late {
    color: var(--warn);
    font-weight: 600;
  }
  .more,
  .empty {
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .more {
    padding: 6px 0 0 36px;
  }
</style>
