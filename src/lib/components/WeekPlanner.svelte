<script>
  /**
   * Week planner: the timetable as background, exams and sessions as blocks,
   * due homework on top of each day. Sessions move by drag (15-minute snap)
   * or with Alt+arrow keys; a click opens them. Narrow screens get the same
   * week as a list.
   */
  import { createEventDispatcher, onDestroy } from 'svelte';
  import { appState, updateSession } from '../stores/app.js';
  import { lessonLabel as lessonLabelFor } from '../data/schedule.js';
  import { weekModel, toMinutes, fromMinutes, formatMinutes, sessionConflicts, conflictText, busyBlocks } from '../data/planning.js';
  import { formatDate, weekdayShort, parseDateKey, addDays } from '../data/dates.js';
  import { now as clockNow } from '../stores/clock.js';
  import { calendarPrefs } from '../stores/viewPrefs.js';
  import { toast } from '../stores/toast.js';
  import Icon from './Icon.svelte';
  import { planningState } from '../stores/planning.js';

  export let anchor;

  const dispatch = createEventDispatcher();
  const PX = 0.9; // pixels per minute
  const SNAP = 15;
  const PAD = 10; // room above the first hour label

  let bodyEl;
  let drag = null; // {id, pointerId, x0, y0, moved, grab, from:{date,start}, preview:{date,start}}

  $: nowDate = new Date($clockNow);
  $: week = weekModel($planningState, anchor, nowDate);
  $: weekendHasContent = week.slice(5).some((d) => d.sessions.length || d.exams.length || d.due.length);
  $: showWeekend = $calendarPrefs.weekend === true || weekendHasContent;
  $: days = showWeekend ? week : week.slice(0, 5);
  $: range = hourRange($planningState, week);
  $: height = (range.end - range.start) * PX + PAD * 2;
  $: hours = Array.from({ length: (range.end - range.start) / 60 + 1 }, (_, i) => range.start + i * 60);
  $: nowMinutes = nowDate.getHours() * 60 + nowDate.getMinutes();
  $: modules = new Map(($appState.modules || []).map((m) => [m.id, m]));

  function hourRange(state, wk) {
    let start = toMinutes(state.settings?.dayStartsAt) ?? 480;
    let end = toMinutes(state.settings?.dayEndsAt) ?? 1200;
    for (const d of wk) {
      for (const b of busyBlocks(state, d.key)) {
        start = Math.min(start, b.start);
        end = Math.max(end, b.end);
      }
    }
    start = Math.max(0, Math.floor(start / 60) * 60);
    end = Math.min(24 * 60, Math.ceil(end / 60) * 60);
    return { start, end: Math.max(end, start + 240) };
  }

  /** Timed blocks of one day with lanes so overlapping blocks sit side by side. */
  function blocksFor(day, state, dragState) {
    const out = [];
    for (const l of day.lessons) {
      const s = toMinutes(l.start);
      const e = toMinutes(l.end);
      if (s == null || e == null || e <= s) continue;
      out.push({ kind: 'lesson', id: l.id, start: s, end: e, title: lessonLabelFor(state, l), sub: l.room || '', item: l });
    }
    for (const ex of day.exams) {
      const s = toMinutes(ex.time);
      if (s == null) continue;
      out.push({ kind: 'exam', id: ex.id, start: s, end: s + (Number(ex.durationMinutes) || 60), title: ex.title, item: ex });
    }
    for (const [i, ext] of (state.externalBusy?.[day.key] || []).entries()) {
      out.push({ kind: 'external', id: `ext-${i}`, start: ext.start, end: ext.end, title: `Belegt${ext.source ? ` (${ext.source})` : ''}`, item: {} });
    }
    const sessions = [];
    for (const se of state.sessions || []) {
      const at = dragState?.id === se.id && dragState.moved ? dragState.preview : se;
      if (at.date !== day.key || !at.start) continue;
      const s = toMinutes(at.start);
      sessions.push({ kind: 'session', id: se.id, start: s, end: s + (Number(se.minutes) || 30), title: se.title || 'Lernzeit', item: se, dragging: dragState?.id === se.id && dragState.moved });
    }
    sessions.sort((a, b) => a.start - b.start);
    // Lanes for exams + sessions; lessons stay full width underneath.
    const lanes = [];
    for (const b of [...out.filter((x) => x.kind === 'exam'), ...sessions].sort((a, b2) => a.start - b2.start)) {
      let lane = lanes.findIndex((end) => end <= b.start);
      if (lane < 0) {
        lane = lanes.length;
        lanes.push(b.end);
      } else lanes[lane] = b.end;
      b.lane = lane;
    }
    const laneCount = Math.max(1, lanes.length);
    return [...out.filter((x) => x.kind === 'lesson' || x.kind === 'external'), ...out.filter((x) => x.kind === 'exam'), ...sessions].map((b) => ({ ...b, lanes: laneCount }));
  }

  function moduleColor(id) {
    return modules.get(id)?.accent || 'var(--accent)';
  }

  function blockStyle(b) {
    const top = (Math.max(b.start, range.start) - range.start) * PX + PAD;
    const h = Math.max(20, (Math.min(b.end, range.end) - Math.max(b.start, range.start)) * PX - 2);
    if (b.kind === 'lesson' || b.kind === 'external') return `top:${top}px;height:${h}px;`;
    const w = 100 / b.lanes;
    return `top:${top}px;height:${h}px;left:calc(${b.lane * w}% + 2px);width:calc(${w}% - 4px);--c:${moduleColor(b.item.moduleId)};`;
  }

  function timeRange(b) {
    return `${fromMinutes(b.start)}–${fromMinutes(b.end)}`;
  }

  function sessionTitle(se) {
    const problems = conflictText(sessionConflicts($planningState, se));
    const status = se.status === 'done' ? ' · erledigt' : se.status === 'skipped' ? ' · ausgelassen' : '';
    return `${se.title || 'Lernzeit'}${se.start ? `, ${se.start}` : ''}, ${formatMinutes(se.minutes)}${status}${problems ? ` · ${problems}` : ''}`;
  }

  /* ---------- drag ---------- */

  function columnAt(x) {
    const cols = bodyEl?.querySelectorAll('[data-day]');
    if (!cols) return null;
    for (const col of cols) {
      const r = col.getBoundingClientRect();
      if (x >= r.left && x <= r.right) return { key: col.dataset.day, rect: r };
    }
    return null;
  }

  function startDrag(event, se) {
    if (event.button !== 0 || se.status !== 'planned') return;
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    drag = {
      id: se.id,
      pointerId: event.pointerId,
      x0: event.clientX,
      y0: event.clientY,
      moved: false,
      grab: se.start ? event.clientY - rect.top : 10,
      from: { date: se.date, start: se.start },
      preview: { date: se.date, start: se.start },
      minutes: Number(se.minutes) || 30,
      session: se,
    };
    target.setPointerCapture?.(event.pointerId);
  }

  function moveDrag(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.x0, event.clientY - drag.y0) < 5) return;
    drag.moved = true;
    const col = columnAt(event.clientX);
    if (!col) return;
    const top = col.rect.top;
    let minute = range.start + (event.clientY - drag.grab - top - PAD) / PX;
    minute = Math.round(minute / SNAP) * SNAP;
    minute = Math.max(range.start, Math.min(range.end - drag.minutes, minute));
    const inside = event.clientY >= top - 8;
    drag.preview = { date: col.key, start: inside ? fromMinutes(minute) : '' };
    drag = drag;
  }

  function endDrag(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const d = drag;
    drag = null;
    if (!d.moved) {
      dispatch('open', d.session);
      return;
    }
    const { date, start } = d.preview;
    if (date === d.from.date && start === d.from.start) return;
    updateSession(d.id, { date, start });
    const problems = conflictText(sessionConflicts($planningState, { ...d.session, date, start }));
    toast(problems ? `Verschoben · ${problems}` : `Verschoben auf ${formatDate(date, 'short')}${start ? ` ${start}` : ''}`, {
      action: { label: 'Rückgängig', fn: () => updateSession(d.id, { date: d.from.date, start: d.from.start }) },
    });
  }

  function cancelDrag() {
    drag = null;
  }

  function keyMove(event, se) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      dispatch('open', se);
      return;
    }
    if (!event.altKey || se.status !== 'planned') return;
    let { date, start } = se;
    const m = toMinutes(start);
    if (event.key === 'ArrowUp' && m != null) start = fromMinutes(Math.max(0, m - SNAP));
    else if (event.key === 'ArrowDown') start = fromMinutes(m == null ? range.start : Math.min(24 * 60 - SNAP, m + SNAP));
    else if (event.key === 'ArrowLeft') date = addDays(date, -1);
    else if (event.key === 'ArrowRight') date = addDays(date, 1);
    else return;
    event.preventDefault();
    updateSession(se.id, { date, start });
  }

  function emptyClick(event, day) {
    if (drag) return;
    if (event.target !== event.currentTarget) return;
    const r = event.currentTarget.getBoundingClientRect();
    let minute = range.start + (event.clientY - r.top - PAD) / PX;
    minute = Math.floor(minute / SNAP) * SNAP;
    dispatch('new', { date: day.key, start: fromMinutes(minute) });
  }

  onDestroy(() => (drag = null));
</script>

<svelte:window on:keydown={(e) => e.key === 'Escape' && drag && cancelDrag()} />

<div class="planner" class:weekend={showWeekend} style={`--cols:${days.length};`}>
  <!-- Day heads + all-day strip -->
  <div class="heads">
    <div class="gutter" aria-hidden="true"></div>
    {#each days as day (day.key)}
      <div class="head" class:today={day.isToday} class:past={day.isPast}>
        <div class="date">
          <span class="wd">{weekdayShort(parseDateKey(day.key))}</span>
          <span class="num mono">{Number(day.key.slice(8))}</span>
        </div>
        {#if day.freeDay}
          <span class="free-label">{day.freeDay.label || 'Frei'}</span>
        {:else if !day.isPast}
          <span class="load" title="Geplante Lernzeit und freie Zeit an diesem Tag">
            {day.load.plannedMinutes ? `${formatMinutes(day.load.plannedMinutes)} geplant · ` : ''}{formatMinutes(day.load.freeMinutes)} frei
          </span>
        {/if}
        <div class="allday">
          {#each day.exams.filter((e) => !e.time) as ex (ex.id)}
            <a class="tag exam" href={`#/exams?id=${ex.id}`} title={`Prüfung: ${ex.title}`}><Icon name="exams" size={12} />{ex.title}</a>
          {/each}
          {#each day.due as hw (hw.id)}
            <a class="tag due" class:imp={hw.important} href={`#/homework?id=${hw.id}`} title={`Fällig: ${hw.title}`}><Icon name="homework" size={12} />{hw.title}</a>
          {/each}
          {#each day.sessions.filter((s) => !s.start) as se (se.id)}
            <button
              class="tag session"
              class:done={se.status !== 'planned'}
              type="button"
              title={`${sessionTitle(se)} · ziehen, um eine Uhrzeit zu wählen`}
              on:pointerdown={(e) => startDrag(e, se)}
              on:pointermove={moveDrag}
              on:pointerup={endDrag}
              on:pointercancel={cancelDrag}
              on:keydown={(e) => keyMove(e, se)}
            >
              <Icon name="plan" size={12} />{se.title || 'Lernzeit'}
            </button>
          {/each}
        </div>
      </div>
    {/each}
  </div>

  <!-- Time grid -->
  <!-- Scrolls on its own; focusable so the keyboard can scroll it too. -->
  <!-- svelte-ignore a11y-no-noninteractive-tabindex -->
  <div class="body" bind:this={bodyEl} tabindex="0" role="region" aria-label="Wochenraster">
    <div class="gutter hours" style={`height:${height}px`} aria-hidden="true">
      {#each hours as h}
        <span class="hour mono" style={`top:${(h - range.start) * PX + PAD}px`}>{fromMinutes(h)}</span>
      {/each}
    </div>
    {#each days as day (day.key)}
      <!-- svelte-ignore a11y-click-events-have-key-events a11y-no-static-element-interactions -->
      <div
        class="col"
        class:today={day.isToday}
        class:free={!!day.freeDay}
        data-day={day.key}
        style={`height:${height}px`}
        on:click={(e) => emptyClick(e, day)}
      >
        {#each hours as h}
          <span class="line" style={`top:${(h - range.start) * PX + PAD}px`} aria-hidden="true"></span>
        {/each}
        {#each blocksFor(day, $planningState, drag) as b (b.kind + b.id)}
          {#if b.kind === 'lesson'}
            <div class="block lesson" style={blockStyle(b)} title={`${b.title} ${timeRange(b)}${b.sub ? ` · ${b.sub}` : ''}`}>
              <span class="b-title">{b.title}</span>
              <span class="b-time mono">{timeRange(b)}</span>
            </div>
          {:else if b.kind === 'external'}
            <div class="block external" style={blockStyle(b)} title={`${b.title} ${timeRange(b)}`}>
              <span class="b-time mono">{b.title}</span>
            </div>
          {:else if b.kind === 'exam'}
            <a class="block exam" href={`#/exams?id=${b.id}`} style={blockStyle(b)} title={`Prüfung: ${b.title} ${timeRange(b)}`}>
              <span class="b-title">{b.title}</span>
              <span class="b-time mono">{timeRange(b)}</span>
            </a>
          {:else}
            <button
              class="block session"
              class:done={b.item.status !== 'planned'}
              class:dragging={b.dragging}
              class:conflict={sessionConflicts($planningState, b.item).length > 0}
              type="button"
              style={blockStyle(b)}
              aria-label={sessionTitle(b.item)}
              aria-describedby="planner-keys"
              on:pointerdown={(e) => startDrag(e, b.item)}
              on:pointermove={moveDrag}
              on:pointerup={endDrag}
              on:pointercancel={cancelDrag}
              on:keydown={(e) => keyMove(e, b.item)}
            >
              <span class="b-title">{b.title}</span>
              <span class="b-time mono">{timeRange(b)}</span>
            </button>
          {/if}
        {/each}
        {#if day.isToday && nowMinutes >= range.start && nowMinutes <= range.end}
          <span class="now" style={`top:${(nowMinutes - range.start) * PX + PAD}px`} aria-hidden="true"></span>
        {/if}
      </div>
    {/each}
  </div>
  <p class="keys muted small" id="planner-keys">
    Ziehen zum Verschieben (15-Minuten-Raster) · Alt + Pfeiltasten verschiebt die markierte Session · Klick in eine freie Stelle plant neue Lernzeit.
    {#if !weekendHasContent}
      <button class="link-btn" type="button" on:click={() => calendarPrefs.update((p) => ({ ...p, weekend: !p.weekend }))}>
        {$calendarPrefs.weekend ? 'Wochenende ausblenden' : 'Wochenende zeigen'}
      </button>
    {/if}
  </p>
</div>

<!-- Narrow screens: the same week as a list -->
<ol class="week-list">
  {#each week as day (day.key)}
    <li class="wl-day" class:today={day.isToday}>
      <div class="wl-head">
        <strong>{formatDate(day.key, 'short')}</strong>
        {#if day.freeDay}<span class="free-label">{day.freeDay.label || 'Frei'}</span>
        {:else if !day.isPast}<span class="muted small">{formatMinutes(day.load.freeMinutes)} frei</span>{/if}
      </div>
      <ul>
        {#each day.lessons as l (l.id)}<li class="wl-item lesson"><span class="mono">{l.start}</span>{lessonLabelFor($appState, l)}</li>{/each}
        {#each day.exams as ex (ex.id)}<li class="wl-item exam"><span class="mono">{ex.time || '—'}</span><a href={`#/exams?id=${ex.id}`}>{ex.title}</a></li>{/each}
        {#each day.due as hw (hw.id)}<li class="wl-item due"><span class="mono">fällig</span><a href={`#/homework?id=${hw.id}`}>{hw.title}</a></li>{/each}
        {#each day.sessions as se (se.id)}
          <li class="wl-item session" class:done={se.status !== 'planned'}>
            <span class="mono">{se.start || '—'}</span>
            <button class="link-like" type="button" on:click={() => dispatch('open', se)}>{se.title || 'Lernzeit'} · {formatMinutes(se.minutes)}</button>
          </li>
        {/each}
      </ul>
      {#if !day.isPast && !day.freeDay}
        <button class="btn btn-sm btn-ghost" type="button" on:click={() => dispatch('new', { date: day.key, start: '' })}><Icon name="plus" size={14} /> Lernzeit</button>
      {/if}
    </li>
  {/each}
</ol>

<style>
  .planner {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .heads,
  .body {
    display: grid;
    grid-template-columns: 48px repeat(var(--cols), minmax(0, 1fr));
  }
  .heads {
    position: sticky;
    top: 0;
    z-index: 3;
    background: var(--surface);
    border-bottom: 1px solid var(--rule);
  }
  .head {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 8px 6px;
    min-width: 0;
    border-left: 1px solid var(--rule);
  }
  .head.past .wd,
  .head.past .num {
    color: var(--ink-2);
  }
  .date {
    display: flex;
    align-items: baseline;
    gap: 6px;
  }
  .wd {
    font-size: var(--text-xs);
    color: var(--ink-3);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .num {
    font-size: var(--text-lg);
    font-weight: 650;
  }
  .head.today .num {
    display: inline-grid;
    place-items: center;
    min-width: 30px;
    height: 30px;
    border-radius: 999px;
    background: var(--accent);
    color: var(--accent-ink);
  }
  .load,
  .free-label {
    font-size: 0.7rem;
    color: var(--ink-3);
    line-height: 1.25;
  }
  .free-label {
    color: var(--ok);
    font-weight: 600;
  }
  .allday {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-height: 4px;
  }
  .tag {
    display: flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
    padding: 2px 6px;
    border-radius: 6px;
    border: 0;
    font: inherit;
    font-size: 0.72rem;
    line-height: 1.35;
    text-align: left;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--ink);
    text-decoration: none;
    cursor: pointer;
  }
  .tag :global(svg) {
    flex: none;
  }
  .tag.exam {
    background: var(--danger-soft);
  }
  .tag.due {
    background: var(--surface-2);
  }
  .tag.due.imp {
    box-shadow: inset 2px 0 0 var(--warn);
  }
  .tag.session {
    background: var(--accent-soft);
    touch-action: none;
  }
  .tag.done,
  .block.done {
    opacity: 0.55;
    text-decoration: line-through;
  }
  .body {
    position: relative;
    max-height: min(68vh, 720px);
    overflow-y: auto;
  }
  .hours {
    position: relative;
  }
  .hour {
    position: absolute;
    right: 6px;
    transform: translateY(-50%);
    font-size: 0.68rem;
    color: var(--ink-3);
  }
  .col {
    position: relative;
    border-left: 1px solid var(--rule);
    cursor: copy;
  }
  .col.today {
    background: color-mix(in srgb, var(--accent) 4%, transparent);
  }
  .col.free {
    background: repeating-linear-gradient(135deg, transparent 0 8px, var(--surface-2) 8px 9px);
  }
  .line {
    position: absolute;
    left: 0;
    right: 0;
    border-top: 1px solid var(--rule);
    opacity: 0.6;
    pointer-events: none;
  }
  .block {
    position: absolute;
    display: flex;
    flex-direction: column;
    gap: 1px;
    padding: 3px 6px;
    border-radius: 7px;
    overflow: hidden;
    font: inherit;
    font-size: 0.72rem;
    line-height: 1.25;
    text-align: left;
    color: var(--ink);
    text-decoration: none;
  }
  .block.lesson {
    left: 0;
    right: 0;
    background: var(--surface-2);
    color: var(--ink-2);
    border-radius: 0;
    pointer-events: none;
  }
  .block.external {
    left: 0;
    right: 0;
    border-radius: 0;
    pointer-events: none;
    background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--ink-3) 14%, transparent) 0 6px, transparent 6px 12px);
  }
  .block.exam {
    z-index: 1;
    background: var(--danger-soft);
    box-shadow: inset 3px 0 0 var(--danger);
  }
  .block.session {
    z-index: 2;
    border: 0;
    background: color-mix(in srgb, var(--c) 16%, var(--surface));
    box-shadow: inset 3px 0 0 var(--c), var(--shadow-1);
    cursor: grab;
    touch-action: none;
  }
  .block.session:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 1px;
  }
  .block.session.dragging {
    cursor: grabbing;
    opacity: 0.9;
    box-shadow: inset 3px 0 0 var(--c), var(--shadow-3);
  }
  .block.session.conflict {
    box-shadow: inset 3px 0 0 var(--warn), 0 0 0 1px var(--warn);
  }
  .b-title {
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .b-time {
    font-size: 0.66rem;
    color: var(--ink-3);
  }
  .now {
    position: absolute;
    left: -1px;
    right: 0;
    z-index: 2;
    height: 0;
    border-top: 2px solid var(--danger);
    pointer-events: none;
  }
  .now::before {
    content: '';
    position: absolute;
    left: -4px;
    top: -5px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--danger);
  }
  .keys {
    margin: 0;
    padding: 8px 12px;
    border-top: 1px solid var(--rule);
    display: flex;
    flex-wrap: wrap;
    gap: 6px 12px;
  }
  .link-btn,
  .link-like {
    background: none;
    border: 0;
    padding: 0;
    color: var(--accent);
    font: inherit;
    cursor: pointer;
    text-align: left;
  }
  .week-list {
    display: none;
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .wl-day {
    padding: 10px 12px;
    border-bottom: 1px solid var(--rule);
  }
  .wl-day.today {
    background: color-mix(in srgb, var(--accent) 5%, transparent);
  }
  .wl-head {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 4px;
  }
  .wl-day ul {
    list-style: none;
    margin: 0 0 4px;
    padding: 0;
  }
  .wl-item {
    display: flex;
    gap: 10px;
    padding: 3px 0;
    font-size: var(--text-sm);
  }
  .wl-item .mono {
    width: 46px;
    flex: none;
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .wl-item.lesson {
    color: var(--ink-2);
  }
  .wl-item a {
    color: var(--ink);
  }
  .wl-item.done {
    opacity: 0.55;
    text-decoration: line-through;
  }
  @media (max-width: 760px) {
    .planner {
      display: none;
    }
    .week-list {
      display: block;
    }
  }
</style>
