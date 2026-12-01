<script>
  /**
   * "Dein Tag" on the home page: the lesson now or next, the next planned
   * study session with a start button, and free time left today. Shows only
   * what applies, so on most days it is one or two short cards.
   */
  import { planningState } from '../stores/planning.js';
  import { now as clockNow } from '../stores/clock.js';
  import { dayPlan, formatMinutes, toMinutes, fromMinutes } from '../data/planning.js';
  import { lessonLabel } from '../data/schedule.js';
  import { focusPath } from '../stores/viewPrefs.js';
  import Icon from './Icon.svelte';
  import PlanSessionDialog from './PlanSessionDialog.svelte';

  let planOpen = false;
  let editSession = null;

  $: nowDate = new Date($clockNow);
  $: plan = dayPlan($planningState, nowDate);
  $: minute = nowDate.getHours() * 60 + nowDate.getMinutes();
  $: next = plan.nextSession;
  $: nextStart = next?.start ? toMinutes(next.start) : null;
  $: soon = !!next && (plan.sessionNow || (nextStart != null && nextStart - minute <= 60));
  $: others = plan.sessions.length - (next ? 1 : 0);
  $: suggestPlan = !next && !plan.freeDay && plan.freeMinutes >= 30 && (plan.schoolOver || !plan.lessonsLeft);
  $: visible = plan.freeDay || plan.current || plan.nextLesson || next || suggestPlan;

  function sessionWhen(s) {
    if (!s.start) return 'heute, ohne feste Zeit';
    if (plan.sessionNow && s === next) return `läuft bis ${fromMinutes(toMinutes(s.start) + (Number(s.minutes) || 0))}`;
    return `um ${s.start}`;
  }
</script>

{#if visible}
  <section class="day-line" aria-label="Dein Tag">
    {#if plan.freeDay}
      <div class="slot free">
        <Icon name="today" size={16} />
        <span><strong>{plan.freeDay.label || 'Freier Tag'}</strong><span class="sub">kein Unterricht</span></span>
      </div>
    {/if}
    {#if plan.current}
      <a class="slot lesson now" href="#/calendar">
        <span class="live" aria-hidden="true"></span>
        <span><strong>{lessonLabel($planningState, plan.current)}</strong><span class="sub">jetzt, bis {plan.current.end}{plan.current.room ? ` · ${plan.current.room}` : ''}</span></span>
      </a>
    {:else if plan.nextLesson}
      <a class="slot lesson" href="#/calendar">
        <Icon name="calendar" size={16} />
        <span><strong>{lessonLabel($planningState, plan.nextLesson)}</strong><span class="sub">um {plan.nextLesson.start}{plan.nextLesson.room ? ` · ${plan.nextLesson.room}` : ''}</span></span>
      </a>
    {/if}
    {#if next}
      <div class="slot session" class:soon>
        <Icon name="plan" size={16} />
        <button class="slot-body" type="button" on:click={() => { editSession = next; planOpen = true; }}>
          <strong>{next.title || 'Lernzeit'}</strong>
          <span class="sub">{sessionWhen(next)} · {formatMinutes(next.minutes)}{others > 0 ? ` · +${others} weitere` : ''}</span>
        </button>
        <a class="btn btn-sm" class:btn-primary={soon} href={'#' + focusPath('session', next.id)}>
          <Icon name="focus" size={14} /> Starten
        </a>
      </div>
    {:else if suggestPlan}
      <div class="slot plan">
        <Icon name="plan" size={16} />
        <span><strong>Noch {formatMinutes(plan.freeMinutes)} frei</strong><span class="sub">heute ist keine Lernzeit geplant</span></span>
        <button class="btn btn-sm" type="button" on:click={() => { editSession = null; planOpen = true; }}>Lernzeit planen</button>
      </div>
    {/if}
  </section>
{/if}

{#if planOpen}
  <PlanSessionDialog open session={editSession} date={plan.key} on:close={() => (planOpen = false)} />
{/if}

<style>
  .day-line {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
  .slot {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1 1 220px;
    min-width: 0;
    padding: 10px 12px;
    border: 1px solid var(--rule);
    border-radius: var(--radius-2);
    background: var(--surface);
    color: var(--ink);
    text-decoration: none;
  }
  a.slot:hover {
    border-color: var(--rule-strong);
  }
  .slot > :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .slot strong,
  .slot .sub {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .slot strong {
    font-size: var(--text-sm);
  }
  .sub {
    font-size: var(--text-xs);
    color: var(--ink-3);
  }
  .slot > span,
  .slot-body {
    flex: 1;
    min-width: 0;
  }
  .slot-body {
    border: 0;
    padding: 0;
    background: none;
    font: inherit;
    color: inherit;
    text-align: left;
    cursor: pointer;
  }
  .session.soon {
    border-color: color-mix(in srgb, var(--accent) 45%, var(--rule));
    background: color-mix(in srgb, var(--accent) 6%, var(--surface));
  }
  .session > :global(svg),
  .plan > :global(svg) {
    color: var(--accent);
  }
  .free > :global(svg) {
    color: var(--ok);
  }
  .live {
    flex: none;
    width: 8px;
    height: 8px;
    margin: 0 4px;
    border-radius: 50%;
    background: var(--ok);
    box-shadow: 0 0 0 4px var(--ok-soft);
  }
  .btn {
    flex: none;
  }
</style>
