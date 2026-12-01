<script>
  import { appState, createHomework, createExam } from '../stores/app.js';
  import { monthModel } from '../data/calendar.js';
  import { formatMonth, formatDate, todayKey, weekdayShort, relativeDayLabel, addDays, parseDateKey } from '../data/dates.js';
  import { upcomingDeadlines } from '../data/deadlines.js';
  import { weekKeys, agendaModel, formatMinutes } from '../data/planning.js';
  import { toast } from '../stores/toast.js';
  import { calendarPrefs } from '../stores/viewPrefs.js';
  import { route, replacePath } from '../router.js';
  import { downloadIcs } from '../services/calendarExport.js';
  import Modal from '../components/Modal.svelte';
  import Icon from '../components/Icon.svelte';
  import DatePicker from '../components/DatePicker.svelte';
  import WeekPlanner from '../components/WeekPlanner.svelte';
  import PlanSessionDialog from '../components/PlanSessionDialog.svelte';

  const VIEWS = [
    { id: 'week', label: 'Woche' },
    { id: 'month', label: 'Monat' },
    { id: 'agenda', label: 'Agenda' },
  ];

  const today = new Date();
  let year = today.getFullYear();
  let month = today.getMonth();
  let selected = todayKey();
  let weekAnchor = todayKey();
  let addOpen = false;
  let addKind = 'homework';
  let addTitle = '';
  let addModule = '';
  let addDate = selected;
  let addTime = '';
  let addDuration = '';
  let menuOpen = false;

  // Session dialog: edit one, or plan a new one at a date/time.
  let planOpen = false;
  let planSession = null;
  let planDate = '';
  let planStart = '';

  // A view from the address (?view=) wins once; Svelte orders this before "view".
  let routeView = null;
  $: view = routeView || (VIEWS.some((v) => v.id === $calendarPrefs.view) ? $calendarPrefs.view : 'week');
  $: weeks = monthModel(year, month, $appState);
  $: selectedHomework = ($appState.homework || []).filter((h) => h.dueDate === selected);
  $: selectedExams = ($appState.exams || []).filter((e) => e.date === selected);
  $: selectedSessions = ($appState.sessions || []).filter((s) => s.date === selected);
  $: deadlines = upcomingDeadlines($appState, { limit: 6 });
  $: monthName = new Intl.DateTimeFormat('de-CH', { month: 'long' }).format(new Date(year, month, 1));
  $: weekdayLabels = weeks[0].map((d) => weekdayShort(new Date(d.key + 'T00:00:00')));
  $: monthEntries = weeks
    .flat()
    .filter((day) => isInMonth(day.key))
    .reduce(
      (acc, day) => ({ homework: acc.homework + day.homework.length, exams: acc.exams + day.exams.length, sessions: acc.sessions + day.sessions.length }),
      { homework: 0, exams: 0, sessions: 0 },
    );
  $: weekDays = weekKeys(weekAnchor);
  $: weekTitle = weekRangeLabel(weekDays);
  $: weekNumber = isoWeekNumber(weekDays[0]);
  $: agenda = agendaModel($appState, todayKey(), 14);

  // #/calendar?session=<id> opens that session; ?date=<key> jumps to its week;
  // ?plan=today opens "Lernzeit planen"; ?view=week|month|agenda switches.
  $: if ($route.name === 'calendar' && ($route.query?.session || $route.query?.date || $route.query?.plan || $route.query?.view)) {
    const q = $route.query;
    replacePath('/calendar');
    if (VIEWS.some((v) => v.id === q.view)) {
      routeView = q.view;
      setView(q.view);
    }
    if (q.plan) planNew({ date: todayKey(), start: '' });
    if (q.date && parseDateKey(q.date)) jumpTo(q.date);
    if (q.session) {
      const s = ($appState.sessions || []).find((x) => x.id === q.session);
      if (s) {
        if (s.date) jumpTo(s.date);
        openSession(s);
      }
    }
  }

  function jumpTo(key) {
    weekAnchor = key;
    selected = key;
    const d = parseDateKey(key);
    year = d.getFullYear();
    month = d.getMonth();
  }

  function isoWeekNumber(key) {
    const d = parseDateKey(key);
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return Math.ceil(((t - yearStart) / 86400000 + 1) / 7);
  }

  function weekRangeLabel(keys) {
    const a = parseDateKey(keys[0]);
    const b = parseDateKey(keys[6]);
    const fmt = (d, opts) => new Intl.DateTimeFormat('de-CH', opts).format(d);
    if (a.getMonth() === b.getMonth()) return `${a.getDate()}.–${b.getDate()}. ${fmt(b, { month: 'long', year: 'numeric' })}`;
    return `${fmt(a, { day: 'numeric', month: 'short' })} – ${fmt(b, { day: 'numeric', month: 'short', year: 'numeric' })}`;
  }

  /** Flexible marks — new item kinds only need one entry here. */
  function marksFor(day) {
    const out = [];
    if (day.homework?.length) out.push({ kind: 'hw', icon: 'homework', label: `${day.homework.length} Hausaufgaben`, count: day.homework.length });
    if (day.exams?.length) out.push({ kind: 'exam', icon: 'exams', label: `${day.exams.length} Prüfungen`, count: day.exams.length });
    if (day.sessions?.length) out.push({ kind: 'session', icon: 'plan', label: `${day.sessions.length} Lernzeiten`, count: day.sessions.length });
    return out;
  }

  function moduleCode(id) {
    return ($appState.modules || []).find((m) => m.id === id)?.code || '';
  }

  function setView(value) {
    routeView = value;
    calendarPrefs.update((prefs) => ({ ...prefs, view: value }));
  }

  function setAgenda(value) {
    calendarPrefs.update((prefs) => ({ ...prefs, agenda: value }));
  }

  function shift(delta) {
    if (view === 'week') {
      weekAnchor = addDays(weekAnchor, delta * 7);
      return;
    }
    const d = new Date(year, month + delta, 1);
    year = d.getFullYear();
    month = d.getMonth();
  }

  function goToday() {
    const d = new Date();
    year = d.getFullYear();
    month = d.getMonth();
    selected = todayKey();
    weekAnchor = todayKey();
  }

  function openAdd(kind = 'homework', date = null) {
    menuOpen = false;
    if (kind === 'session') {
      planNew({ date: date || (view === 'week' ? (weekDays.includes(todayKey()) ? todayKey() : weekDays[0]) : selected), start: '' });
      return;
    }
    addKind = kind;
    addTitle = '';
    addModule = '';
    addTime = '';
    addDuration = '';
    addDate = date || selected;
    addOpen = true;
  }

  function addEntry() {
    if (!addTitle.trim()) return;
    const payload = {
      title: addTitle,
      date: addDate || selected,
      dueDate: addDate || selected,
      moduleId: addModule || null,
      time: addKind === 'exam' ? addTime : '',
      durationMinutes: addKind === 'exam' && Number(addDuration) > 0 ? Number(addDuration) : null,
    };
    if (addKind === 'exam') {
      createExam(payload);
      toast('Prüfung erfasst');
    } else {
      createHomework(payload);
      toast('Hausaufgabe erfasst');
    }
    addOpen = false;
  }

  function openSession(session) {
    planSession = session;
    planDate = '';
    planStart = '';
    planOpen = true;
  }

  function planNew({ date, start }) {
    planSession = null;
    planDate = date;
    planStart = start || '';
    planOpen = true;
  }

  function isInMonth(key) {
    return key.slice(0, 7) === `${year}-${String(month + 1).padStart(2, '0')}`;
  }

  function exportWeek() {
    downloadIcs($appState, { from: weekDays[0], to: weekDays[6] });
  }
</script>

<svelte:window on:click={(e) => menuOpen && !e.target.closest?.('.add-menu') && (menuOpen = false)} />

<div class="page" class:wide={view === 'week'}>
  <header class="page-head">
    <div>
      <h1>Kalender</h1>
    </div>
    <div class="head-actions">
      <div class="add-menu">
        <button class="btn btn-primary" type="button" aria-haspopup="menu" aria-expanded={menuOpen} on:click={() => (menuOpen = !menuOpen)}>
          <Icon name="plus" size={16} /> Eintrag erfassen
        </button>
        {#if menuOpen}
          <div class="menu" role="menu">
            <button role="menuitem" type="button" on:click={() => openAdd('session')}><Icon name="plan" size={15} /> Lernzeit planen</button>
            <button role="menuitem" type="button" on:click={() => openAdd('homework')}><Icon name="homework" size={15} /> Hausaufgabe</button>
            <button role="menuitem" type="button" on:click={() => openAdd('exam')}><Icon name="exams" size={15} /> Prüfung</button>
          </div>
        {/if}
      </div>
    </div>
  </header>

  <div class="calendar card">
    <div class="cal-head">
      <button class="nav-btn" type="button" aria-label={view === 'week' ? 'Vorherige Woche' : 'Vorheriger Monat'} on:click={() => shift(-1)} disabled={view === 'agenda'}><Icon name="chevronLeft" size={18} /></button>
      <h2>
        {#if view === 'week'}{weekTitle} <span class="kw muted">KW {weekNumber}</span>
        {:else if view === 'month'}{formatMonth(year, month)}
        {:else}Nächste 14 Tage{/if}
      </h2>
      <div class="cal-actions">
        <div class="segmented views" role="group" aria-label="Ansicht">
          {#each VIEWS as v (v.id)}
            <button class="seg" class:active={view === v.id} type="button" aria-pressed={view === v.id} on:click={() => setView(v.id)}>{v.label}</button>
          {/each}
        </div>
        <button class="btn btn-sm" type="button" on:click={goToday}>Heute</button>
        <button class="nav-btn" type="button" aria-label={view === 'week' ? 'Nächste Woche' : 'Nächster Monat'} on:click={() => shift(1)} disabled={view === 'agenda'}><Icon name="chevronRight" size={18} /></button>
      </div>
    </div>

    {#if view === 'week'}
      <WeekPlanner anchor={weekAnchor} on:open={(e) => openSession(e.detail)} on:new={(e) => planNew(e.detail)} />
    {:else if view === 'month'}
      <p class="overview">
        Im {monthName}: {monthEntries.homework} {monthEntries.homework === 1 ? 'offene Hausaufgabe' : 'offene Hausaufgaben'},
        {monthEntries.exams} {monthEntries.exams === 1 ? 'Prüfung' : 'Prüfungen'}{#if monthEntries.sessions}, {monthEntries.sessions} {monthEntries.sessions === 1 ? 'Lernzeit' : 'Lernzeiten'}{/if}
      </p>
      <div class="weekdays" aria-hidden="true">
        {#each weekdayLabels as label}<span>{label}</span>{/each}
      </div>
      <div class="grid">
        {#each weeks as week, wi (wi)}
          {#each week as day (day.key)}
            <button
              class="day"
              class:out={!isInMonth(day.key)}
              class:today={day.isToday}
              class:selected={selected === day.key}
              type="button"
              aria-pressed={selected === day.key}
              on:click={() => (selected = day.key)}
              on:dblclick={() => { weekAnchor = day.key; setView('week'); }}
            >
              <span class="sr-only">
                {`${formatDate(day.key, 'long')}${day.isToday ? ', heute' : ''}${day.homework.length ? `, ${day.homework.length} Hausaufgaben` : ''}${day.exams.length ? `, ${day.exams.length} Prüfungen` : ''}${day.sessions.length ? `, ${day.sessions.length} Lernzeiten` : ''}`}
              </span>
              <span class="num mono" aria-hidden="true">{Number(day.key.slice(8, 10))}</span>
              <span class="marks" aria-hidden="true">
                {#each marksFor(day) as mark (mark.kind)}
                  <span class="mark {mark.kind}" title={mark.label}>
                    <Icon name={mark.icon} size={12} />
                    <span class="mark-count">{mark.count}</span>
                  </span>
                {/each}
              </span>
            </button>
          {/each}
        {/each}
      </div>
    {:else}
      <ol class="agenda">
        {#each agenda as day (day.key)}
          <li class="ag-day" class:today={day.isToday}>
            <div class="ag-date">
              <strong>{relativeDayLabel(day.key) || weekdayShort(parseDateKey(day.key))}</strong>
              <span class="mono muted small">{formatDate(day.key, 'short')}</span>
              {#if day.freeDay}<span class="free">{day.freeDay.label || 'Frei'}</span>{/if}
            </div>
            <ul class="ag-items">
              {#each day.exams as ex (ex.id)}
                <li><a class="item" href={`#/exams?id=${ex.id}`}><span class="kind exam"><Icon name="exams" size={15} /></span><span class="item-title">{ex.title}</span><span class="when small mono">{ex.time || ''}</span></a></li>
              {/each}
              {#each day.sessions as se (se.id)}
                <li>
                  <button class="item as-btn" class:done={se.status !== 'planned'} type="button" on:click={() => openSession(se)}>
                    <span class="kind session"><Icon name="plan" size={15} /></span>
                    <span class="item-title">{se.title || 'Lernzeit'}</span>
                    <span class="when small"><span class="mono">{se.start || 'ohne Zeit'}</span><span>{formatMinutes(se.minutes)}</span></span>
                  </button>
                </li>
              {/each}
              {#each day.due as hw (hw.id)}
                <li><a class="item" href={`#/homework?id=${hw.id}`}><span class="kind"><Icon name="homework" size={15} /></span><span class="item-title">{hw.title}</span><span class="when small">fällig</span></a></li>
              {/each}
              {#if !day.exams.length && !day.sessions.length && !day.due.length}
                <li class="muted small ag-empty">{day.lessons.length ? `${day.lessons.length} Lektionen, sonst nichts geplant.` : 'Nichts geplant.'}</li>
              {/if}
            </ul>
          </li>
        {/each}
      </ol>
    {/if}
  </div>

  {#if view === 'month'}
    <section class="day-panel" aria-labelledby="day-title">
      <div class="section-title">
        <h2 id="day-title">{formatDate(selected, 'long')}</h2>
        <div class="day-tools">
          <span class="muted small">{relativeDayLabel(selected)}</span>
          <div class="view-switch" role="group" aria-label="Ansicht wählen">
            <button type="button" class:active={$calendarPrefs.agenda === 'list'} aria-pressed={$calendarPrefs.agenda === 'list'} title="Liste" aria-label="Als Liste anzeigen" on:click={() => setAgenda('list')}><Icon name="menu" size={14} /></button>
            <button type="button" class:active={$calendarPrefs.agenda === 'grid'} aria-pressed={$calendarPrefs.agenda === 'grid'} title="Raster" aria-label="Als Raster anzeigen" on:click={() => setAgenda('grid')}><Icon name="modules" size={14} /></button>
          </div>
        </div>
      </div>
      {#if selectedHomework.length || selectedExams.length || selectedSessions.length}
        <div class="card list" class:grid={$calendarPrefs.agenda === 'grid'}>
          {#each selectedExams as exam (exam.id)}
            <a class="item" href={`#/exams?id=${exam.id}`}>
              <span class="kind exam" title="Prüfung"><Icon name="exams" size={15} /><span class="sr-only">Prüfung:</span></span>
              <span class="item-title">{exam.title}</span>
              {#if moduleCode(exam.moduleId)}<span class="muted small">{moduleCode(exam.moduleId)}</span>{/if}
            </a>
          {/each}
          {#each selectedSessions as se (se.id)}
            <button class="item as-btn" class:done={se.status !== 'planned'} type="button" on:click={() => openSession(se)}>
              <span class="kind session" title="Lernzeit"><Icon name="plan" size={15} /><span class="sr-only">Lernzeit:</span></span>
              <span class="item-title">{se.title || 'Lernzeit'}</span>
              <span class="muted small mono">{se.start || ''} {formatMinutes(se.minutes)}</span>
            </button>
          {/each}
          {#each selectedHomework as hw (hw.id)}
            <a class="item" href={`#/homework?id=${hw.id}`} class:done={hw.done}>
              <span class="kind" title="Hausaufgabe"><Icon name="homework" size={15} /><span class="sr-only">Hausaufgabe:</span></span>
              <span class="item-title">{hw.title}</span>
              {#if hw.done}<span class="muted small">erledigt</span>{/if}
            </a>
          {/each}
        </div>
      {:else}
        <div class="empty-day">
          <p class="muted">Nichts an diesem Tag.</p>
          <div class="empty-actions">
            <button class="btn btn-sm" type="button" on:click={() => openAdd('session', selected)}>Lernzeit</button>
            <button class="btn btn-sm" type="button" on:click={() => openAdd('homework')}>Hausaufgabe</button>
            <button class="btn btn-sm" type="button" on:click={() => openAdd('exam')}>Prüfung</button>
          </div>
        </div>
      {/if}
    </section>
  {/if}

  <section aria-labelledby="deadlines-title">
    <div class="section-title">
      <h2 id="deadlines-title">Nächste Fristen</h2>
      <button class="btn btn-sm btn-ghost" type="button" on:click={exportWeek} title="Diese Woche als .ics-Datei für andere Kalender">
        <Icon name="download" size={14} /> Woche exportieren
      </button>
    </div>
    {#if deadlines.length}
      <div class="card list" class:grid={$calendarPrefs.agenda === 'grid'}>
        {#each deadlines as d (d.kind + d.item.id)}
          <a class="item" href={`#/${d.kind === 'exam' ? 'exams' : 'homework'}?id=${d.item.id}`}>
            <span class="kind" class:exam={d.kind === 'exam'} title={d.kind === 'exam' ? 'Prüfung' : 'Hausaufgabe'}>
              <Icon name={d.kind === 'exam' ? 'exams' : 'homework'} size={15} />
              <span class="sr-only">{d.kind === 'exam' ? 'Prüfung:' : 'Hausaufgabe:'}</span>
            </span>
            <span class="item-title">{d.item.title}</span>
            <span class="when small">
              <span class="mono">{formatDate(d.date, 'short')}</span>
              <span class="rel" class:overdue={d.days < 0}>{relativeDayLabel(d.date)}</span>
            </span>
          </a>
        {/each}
      </div>
    {:else}
      <p class="muted small">Keine offenen Fristen.</p>
    {/if}
  </section>
</div>

<Modal open={addOpen} title={addKind === 'exam' ? 'Neue Prüfung' : 'Neue Hausaufgabe'} on:close={() => (addOpen = false)}>
  <div class="stack">
    <div class="segmented" role="group" aria-label="Art des Eintrags">
      <button class="seg" class:active={addKind === 'homework'} type="button" aria-pressed={addKind === 'homework'} on:click={() => (addKind = 'homework')}>Hausaufgabe</button>
      <button class="seg" class:active={addKind === 'exam'} type="button" aria-pressed={addKind === 'exam'} on:click={() => (addKind = 'exam')}>Prüfung</button>
    </div>
    <label class="field"><span>Titel</span><input class="input" bind:value={addTitle} data-autofocus placeholder="Was ist zu tun?" /></label>
    <label class="field"><span>{addKind === 'exam' ? 'Datum' : 'Fällig'}</span><DatePicker bind:value={addDate} required /></label>
    {#if addKind === 'exam'}
      <div class="two">
        <label class="field"><span>Beginn (optional)</span><input class="input mono" type="time" bind:value={addTime} /></label>
        <label class="field"><span>Dauer in Min</span><input class="input mono" type="number" min="5" max="600" step="5" bind:value={addDuration} placeholder="60" /></label>
      </div>
    {/if}
    <label class="field">
      <span>Modul</span>
      <select class="select" bind:value={addModule}>
        <option value="">Kein Modul</option>
        {#each $appState.modules || [] as m (m.id)}<option value={m.id}>{m.code ? `${m.code} · ` : ''}{m.title}</option>{/each}
      </select>
    </label>
  </div>
  <svelte:fragment slot="footer">
    <button class="btn btn-ghost" type="button" on:click={() => (addOpen = false)}>Abbrechen</button>
    <button class="btn btn-primary" type="button" on:click={addEntry} disabled={!addTitle.trim()}>{addKind === 'exam' ? 'Prüfung erfassen' : 'Hausaufgabe erfassen'}</button>
  </svelte:fragment>
</Modal>

{#if planOpen}
  <PlanSessionDialog open session={planSession} date={planDate} start={planStart} on:close={() => { planOpen = false; planSession = null; }} />
{/if}

<style>
  .page {
    display: flex;
    flex-direction: column;
    gap: clamp(14px, 2vw, 20px);
    max-width: 960px;
  }
  .page.wide {
    max-width: 1240px;
  }
  .head-actions {
    display: flex;
    gap: var(--space-2);
  }
  .add-menu {
    position: relative;
  }
  .menu {
    position: absolute;
    right: 0;
    top: calc(100% + 6px);
    z-index: 20;
    display: flex;
    flex-direction: column;
    min-width: 200px;
    padding: 4px;
    border: 1px solid var(--rule);
    border-radius: 12px;
    background: var(--surface);
    box-shadow: var(--shadow-2);
  }
  .menu button {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 38px;
    padding: 0 10px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--ink);
    font: inherit;
    font-size: var(--text-sm);
    text-align: left;
  }
  .menu button:hover,
  .menu button:focus-visible {
    background: var(--surface-2);
  }
  .kw {
    font-weight: 500;
    font-size: var(--text-sm);
  }
  .segmented.views {
    flex: none;
  }
  .segmented.views .seg {
    min-height: 30px;
    padding: 0 10px;
  }
  .two {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-3);
  }
  .as-btn {
    width: 100%;
    border: 0;
    background: transparent;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .kind.session {
    color: var(--accent);
  }
  .mark.session {
    background: var(--accent-soft);
    color: var(--accent-strong);
  }
  .agenda {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .ag-day {
    display: grid;
    grid-template-columns: 140px 1fr;
    gap: var(--space-3);
    padding: 10px var(--space-3);
    border-bottom: 1px solid var(--rule);
  }
  .ag-day:last-child {
    border-bottom: 0;
  }
  .ag-day.today {
    background: color-mix(in srgb, var(--accent) 5%, transparent);
  }
  .ag-date {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding-top: 10px;
  }
  .free {
    font-size: var(--text-xs);
    color: var(--ok);
    font-weight: 600;
  }
  .ag-items {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .ag-empty {
    padding: 12px var(--space-3);
  }
  @media (max-width: 640px) {
    .ag-day {
      grid-template-columns: 1fr;
      gap: 0;
    }
    .cal-head {
      flex-wrap: wrap;
    }
    .cal-head h2 {
      order: -1;
      flex: 1 1 100%;
    }
  }
  .page-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-4);
  }
  h1 {
    font-size: clamp(1.9rem, 4vw, 2.4rem);
    letter-spacing: -0.01em;
  }
  .calendar {
    overflow: hidden;
  }
  .cal-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding: 10px var(--space-3);
    border-bottom: 1px solid var(--rule);
  }
  .cal-head h2 {
    font-size: var(--text-base);
    font-weight: 650;
  }
  .cal-actions {
    display: flex;
    align-items: center;
    gap: var(--space-1);
  }
  .overview {
    padding: 8px var(--space-3);
    border-bottom: 1px solid var(--rule);
    color: var(--ink-2);
    font-size: var(--text-xs);
  }
  .day-panel,
  .page > section {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }
  .day-tools {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }
  .view-switch {
    display: inline-flex;
    gap: 2px;
    padding: 2px;
    border: 1px solid var(--rule);
    border-radius: 8px;
    background: var(--surface-2);
  }
  .view-switch button {
    display: grid;
    place-items: center;
    width: 26px;
    height: 24px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--ink-3);
  }
  .view-switch button:hover {
    color: var(--ink);
  }
  .view-switch button.active {
    background: var(--surface);
    box-shadow: var(--shadow-1);
    color: var(--accent-strong);
  }
  .nav-btn {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border: 1px solid var(--rule);
    border-radius: var(--radius-2);
    background: var(--surface);
    color: var(--ink-2);
  }
  .nav-btn:hover {
    background: var(--surface-2);
  }
  .weekdays,
  .grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
  }
  .weekdays {
    padding: var(--space-2) var(--space-2) 0;
  }
  .weekdays span {
    padding: var(--space-1);
    text-align: center;
    font-size: 0.6875rem;
    font-weight: 500;
    color: var(--ink-3);
  }
  .grid {
    padding: var(--space-2);
    gap: 2px;
  }
  .day {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 2px;
    min-height: 76px;
    padding: var(--space-2);
    border: 1px solid transparent;
    border-radius: var(--radius-2);
    background: transparent;
    color: var(--ink);
    text-align: left;
  }
  .day:hover {
    background: var(--surface-2);
  }
  .day.out {
    color: var(--ink-3);
  }
  .day.today .num {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    margin-left: -3px;
    border-radius: 50%;
    background: var(--accent);
    color: var(--accent-ink);
  }
  .day.selected {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
  .num {
    font-size: var(--text-sm);
    font-weight: 600;
  }
  .marks {
    display: flex;
    flex-wrap: wrap;
    gap: 3px;
    margin-top: auto;
  }
  .mark {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    min-height: 20px;
    padding: 0 5px;
    border-radius: var(--radius-1);
    font-family: var(--font-mono);
    font-size: 10px;
    font-weight: 700;
  }
  .mark.hw {
    background: var(--tint-homework);
    color: var(--ink-2);
  }
  .mark.exam {
    background: var(--tint-exams);
    color: var(--warn);
  }
  .mark-count {
    font-variant-numeric: tabular-nums;
  }
  .list {
    padding: var(--space-1);
  }
  .list.grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
    gap: var(--space-2);
    padding: var(--space-2);
  }
  .list.grid .item {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    min-height: 78px;
    padding: var(--space-2);
    border: 1px solid var(--rule);
    border-radius: var(--radius-2);
  }
  .list.grid .item:hover {
    border-color: var(--rule-strong);
  }
  .item {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-height: 44px;
    padding: var(--space-1) var(--space-3);
    border-radius: var(--radius-1);
    color: var(--ink);
    text-decoration: none;
  }
  .item:hover {
    background: var(--surface-2);
  }
  .item.done .item-title {
    color: var(--ink-3);
    text-decoration: line-through;
  }
  .item-title {
    flex: 1;
    min-width: 0;
    font-size: var(--text-sm);
  }
  .kind {
    display: inline-flex;
    color: var(--ink-3);
  }
  .kind.exam {
    color: var(--warn);
  }
  .when {
    display: flex;
    gap: var(--space-2);
    color: var(--ink-3);
    white-space: nowrap;
  }
  @media (max-width: 560px) {
    .when {
      flex-direction: column;
      align-items: flex-end;
      gap: 0;
    }
  }
  .rel {
    color: var(--ink-3);
  }
  .rel.overdue {
    color: var(--warn);
    font-weight: 600;
  }
  .empty-day {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3);
    border: 1px dashed var(--rule-strong);
    border-radius: var(--radius-2);
  }
  .small {
    font-size: var(--text-xs);
  }
  .empty-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
  .segmented {
    display: flex;
    gap: 2px;
    padding: 2px;
    border: 1px solid var(--rule);
    border-radius: var(--radius-2);
    background: var(--surface-2);
  }
  .seg {
    flex: 1;
    min-height: 36px;
    padding: 0 var(--space-3);
    border: 0;
    border-radius: var(--radius-1);
    background: transparent;
    color: var(--ink-3);
    font-size: var(--text-sm);
    font-weight: 600;
  }
  .seg.active {
    background: var(--surface);
    color: var(--ink);
    box-shadow: var(--shadow-1);
  }
  @media (min-width: 700px) {
    .day {
      min-height: 76px;
    }
  }
</style>
