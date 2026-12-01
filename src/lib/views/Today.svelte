<script>
  import { onMount } from 'svelte';
  import {
    appState,
    updateSettings,
    toggleChecklistItem,
    addChecklistItem,
    deleteChecklistItem,
    toggleHomework,
    updateHomework,
    cloudUpdateReminder,
    recentNotes,
    moduleTitle,
    openHomework,
  } from '../stores/app.js';
  import { navigate, notePath } from '../router.js';
  import {
    subscribePomodoro,
    getPomodoroPrefs,
    startPomodoro,
    resumePomodoro,
    startNextRound,
    POMODORO_DEFAULTS,
    STATUS,
    PHASE,
    remainingMs,
  } from '../services/pomodoroEngine.js';
  import { formatClock, progressPct, roundLabel } from '../services/pomodoro.js';
  import { pickStartHere } from '../data/startHere.js';
  import { checklistForDay } from '../data/checklist.js';
  import { now as clockNow } from '../stores/clock.js';
  import { toast } from '../stores/toast.js';
  import {
    todayKey,
    addDays,
    daysUntil,
    parseDateKey,
    formatDate,
    dateKey,
    formatTimeRange,
    relativeDayLabel,
    WEEKDAYS,
  } from '../data/dates.js';
  import { nextLesson, lessonLabel } from '../data/schedule.js';
  import { defaultLinkColor } from '../data/entities.js';
  import { focusPath } from '../stores/viewPrefs.js';
  import Checklist from '../components/Checklist.svelte';
  import DayLine from '../components/DayLine.svelte';
  import QuickCapture from '../components/QuickCapture.svelte';
  import Icon from '../components/Icon.svelte';

  let captureOpen = false;
  let captureMode = 'note';
  let timerState = null;
  let timerPrefs = { workMinutes: 25 };
  let timerNow = Date.now();

  const isMac =
    typeof navigator !== 'undefined' &&
    /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
  const focusShortcutLabel = isMac ? '⌘⇧H' : 'Ctrl Shift H';
  const LINK_ICONS = { teams: 'teams', onenote: 'onenote', website: 'website', youtube: 'youtube', custom: 'links' };
  const weekdayShort = new Intl.DateTimeFormat('de-CH', { weekday: 'short' });
  const dayMonth = new Intl.DateTimeFormat('de-CH', { weekday: 'long', day: 'numeric', month: 'long' });

  $: dayNow = new Date($clockNow);
  $: today = todayKey(dayNow);

  // ---- focus timer ----
  $: workMinutes = Number(timerPrefs.workMinutes) || 25;
  $: timerClock = timerState ? formatClock(remainingMs(timerState, timerNow)) : formatClock(workMinutes * 60000);
  $: timerRound = timerState
    ? roundLabel(timerState) || (timerState.phase === PHASE.work ? 'Fokus-Runde' : 'Pause')
    : `${workMinutes} min Fokus · ${POMODORO_DEFAULTS.shortBreakMinutes} min Pause`;
  $: timerProgress = timerState ? progressPct(timerState, timerNow) : 0;
  $: timerRunning = !!timerState && timerState.status !== STATUS.paused && timerState.status !== STATUS.workDone && timerState.status !== STATUS.breakDone;
  $: timerHeadline = !timerState
    ? 'Fokuszeit'
    : timerState.status === STATUS.paused
      ? 'Pausiert'
      : timerState.status === STATUS.workDone
        ? 'Runde geschafft'
        : timerState.status === STATUS.breakDone
          ? 'Pause vorbei'
          : timerState.phase === PHASE.work
            ? 'Fokus läuft'
            : 'Pause läuft';
  $: timerActionLabel = !timerState
    ? 'Fokus starten'
    : timerState.status === STATUS.paused
      ? 'Fortsetzen'
      : timerState.status === STATUS.workDone
        ? 'Pause wählen'
        : timerState.status === STATUS.breakDone
          ? 'Nächste Runde'
          : 'Öffnen';

  // ---- what matters today ----
  $: focusOnly = !!$appState.settings.focusOnly;
  $: hero = pickStartHere($appState, dayNow);
  $: heroUrgent = !!hero && (hero.reason === 'overdue' || hero.reason === 'today' || (hero.days !== null && hero.days <= 1));
  $: heroModule = hero?.item.moduleId ? ($appState.modules || []).find((m) => m.id === hero.item.moduleId) : null;
  $: nextExam =
    ($appState.exams || [])
      .filter((exam) => exam.date && exam.date >= today)
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))[0] || null;
  $: showExamLine = !focusOnly && !!nextExam && (!hero || hero.kind !== 'exam' || hero.item.id !== nextExam.id);
  $: checklist = checklistForDay($appState, dayNow);
  // Homework of the next days (minus the one in the card above) and the
  // personal checklist are two lists: one comes from Hausaufgaben, the other
  // is yours and resets every day.
  $: heroHomeworkId = hero?.kind === 'homework' ? hero.item.id : null;
  $: dueItems = checklist.items.filter((item) => item.kind === 'homework' && item.homeworkId !== heroHomeworkId);
  $: ownItems = checklist.items.filter((item) => item.kind !== 'homework');
  $: ownRemaining = ownItems.filter((item) => !item.checked).length;
  $: overdueCount = $openHomework.filter((h) => h.dueDate && h.dueDate < today).length;
  $: dueTodayCount = $openHomework.filter((h) => h.dueDate === today).length;
  $: summary = summaryLine($openHomework.length, overdueCount, dueTodayCount, nextExam, today);
  // Nothing set up yet: lead with the first steps instead of empty sections.
  $: isFresh = !($appState.modules || []).length && !($appState.homework || []).length && !($appState.exams || []).length;
  $: upcoming = nextLesson($appState, dayNow);
  $: lessonWhen = upcoming ? relativeDayLabel(upcoming.date, dayNow) : '';
  $: recent = $recentNotes.slice(0, 4);
  $: pendingChanges = Number($appState.settings.changeCount) || 0;
  $: week = weekStrip($appState, today);

  $: currentProgram = $appState.settings.currentProgramId;
  $: programModules = ($appState.modules || []).filter((m) => m.programId === currentProgram);
  $: shortcuts = ($appState.links || [])
    .filter((link) => !link.moduleId || programModules.some((m) => m.id === link.moduleId))
    .slice(0, 4);

  onMount(() => {
    timerPrefs = getPomodoroPrefs();
    return subscribePomodoro(({ state, prefs, reason }) => {
      timerState = state;
      timerPrefs = prefs;
      if (reason === 'tick') timerNow = Date.now();
    });
  });

  /** Same numbers as the sidebar: overdue and due today first, then the rest. */
  function summaryLine(open, overdue, dueToday, exam, todayKeyValue) {
    const parts = [];
    if (overdue) parts.push(`${overdue} überfällig`);
    if (dueToday) parts.push(`${dueToday} heute fällig`);
    if (!overdue && !dueToday) parts.push(open ? 'Heute ist nichts fällig' : 'Keine offenen Hausaufgaben');
    const later = open - overdue - dueToday;
    if (later > 0 && (overdue || dueToday)) parts.push(`${later} später`);
    else if (later > 0) parts.push(later === 1 ? '1 Hausaufgabe offen' : `${later} Hausaufgaben offen`);
    if (exam) {
      const n = daysUntil(exam.date, parseDateKey(todayKeyValue));
      parts.push(n === 0 ? 'Prüfung heute' : n === 1 ? 'Prüfung morgen' : `nächste Prüfung in ${n} Tagen`);
    }
    return parts.join(', ');
  }

  /** The next seven days with what is due on each. */
  function weekStrip(state, start) {
    return Array.from({ length: 7 }, (_, i) => {
      const key = addDays(start, i);
      const d = parseDateKey(key);
      const homework = (state.homework || []).filter((h) => !h.done && h.dueDate === key).length;
      const exams = (state.exams || []).filter((e) => e.date === key).length;
      const sessions = (state.sessions || []).filter((s) => s.date === key && s.status === 'planned').length;
      const parts = [];
      if (homework) parts.push(homework === 1 ? '1 Hausaufgabe' : `${homework} Hausaufgaben`);
      if (exams) parts.push(exams === 1 ? '1 Prüfung' : `${exams} Prüfungen`);
      if (sessions) parts.push(sessions === 1 ? '1 Lernzeit' : `${sessions} Lernzeiten`);
      return {
        key,
        isToday: i === 0,
        weekday: i === 0 ? 'Heute' : weekdayShort.format(d).replace('.', ''),
        day: d.getDate(),
        homework,
        exams,
        sessions,
        label: `${dayMonth.format(d)}: ${parts.length ? parts.join(', ') : 'nichts fällig'}`,
        // Spoken after the visible "Mo 2", so the accessible name still starts with it.
        detail: `, ${parts.length ? parts.join(', ') : 'nichts fällig'}`,
      };
    });
  }

  function handleTimerAction() {
    if (!timerState) {
      startPomodoro({ minutes: workMinutes });
    } else if (timerState.status === STATUS.paused) {
      resumePomodoro();
    } else if (timerState.status === STATUS.breakDone) {
      startNextRound();
    }
    navigate('/focus');
  }

  function completeHero() {
    if (!hero || hero.kind !== 'homework') return;
    const id = hero.item.id;
    toggleHomework(id);
    toast('Erledigt', { action: { label: 'Rückgängig', fn: () => toggleHomework(id) } });
  }

  /** Push the task to tomorrow — the honest alternative to ignoring it. */
  function postponeHero() {
    if (!hero || hero.kind !== 'homework') return;
    const { id, dueDate } = hero.item;
    updateHomework(id, { dueDate: addDays(today, 1) });
    toast('Auf morgen verschoben', {
      action: { label: 'Rückgängig', fn: () => updateHomework(id, { dueDate }) },
    });
  }

  function heroReasonLabel(pick) {
    if (!pick) return '';
    if (pick.kind === 'exam') {
      if (pick.days === 0) return 'Prüfung heute';
      if (pick.days === 1) return 'Prüfung morgen';
      return `Prüfung in ${pick.days} Tagen`;
    }
    if (pick.reason === 'overdue') return pick.days === -1 ? 'Seit gestern überfällig' : `${Math.abs(pick.days)} Tage überfällig`;
    if (pick.reason === 'today' || pick.days === 0) return 'Heute fällig';
    if (pick.days === 1) return 'Morgen fällig';
    if (pick.days === null) return 'Ohne Datum';
    return `Fällig in ${pick.days} Tagen`;
  }

  function heroDueLabel(pick) {
    if (!pick) return '';
    if (pick.kind === 'exam') return formatDate(pick.item.date, 'short');
    return pick.item.dueDate ? formatDate(pick.item.dueDate, 'short') : '';
  }

  function moduleCode(id) {
    const m = ($appState.modules || []).find((x) => x.id === id);
    return m ? m.code || m.title : '';
  }

  function openCapture(mode) {
    captureMode = mode;
    captureOpen = true;
  }
</script>

<div class="today" class:focus-only={focusOnly}>
  <header class="page-head">
    <div class="head-copy">
      <h1>Heute</h1>
      <p class="date">{dayMonth.format(dayNow)}</p>
      {#if !focusOnly}<p class="summary">{summary}.</p>{/if}
    </div>
    <div class="head-actions">
      <button class="quick-add" type="button" on:click={() => openCapture('homework')}>
        <Icon name="plus" size={15} stroke={2} />
        <span>Hausaufgabe erfassen</span>
      </button>
      <button
        class="focus-pill"
        class:active={focusOnly}
        type="button"
        aria-pressed={focusOnly}
        aria-label={focusOnly ? 'Alle Bereiche zeigen' : 'Nur das Wichtigste zeigen'}
        title={`${focusOnly ? 'Alle Bereiche zeigen' : 'Nur das Wichtigste'} (${focusShortcutLabel})`}
        on:click={() => updateSettings({ focusOnly: !focusOnly })}
      >
        <Icon name="essentials" size={16} />
      </button>
    </div>
  </header>

  {#if $cloudUpdateReminder}
    <a class="backup-note" href="#/settings">
      <span class="dot" aria-hidden="true"></span>
      <span class="backup-text">
        {pendingChanges} {pendingChanges === 1 ? 'Änderung ist' : 'Änderungen sind'} noch nicht in der Cloud.
      </span>
      <span class="backup-action">Jetzt sichern</span>
    </a>
  {/if}

  {#if !focusOnly}
    <nav class="week" aria-label="Die nächsten sieben Tage">
      {#each week as day (day.key)}
        <a class="week-day" class:is-today={day.isToday} href={'#/calendar?date=' + day.key} title={day.label}>
          <span class="wd">{day.weekday}</span>
          <span class="dn">{day.day}</span>
          <span class="sr-only">{day.detail}</span>
          <span class="marks" aria-hidden="true">
            {#if day.exams}<i class="exam"></i>{/if}
            {#each Array(Math.min(day.homework, 3)) as _}<i class="hw"></i>{/each}
            {#if day.sessions}<i class="se"></i>{/if}
          </span>
        </a>
      {/each}
    </nav>
  {/if}

  {#if !focusOnly}
    <DayLine />
  {/if}

  {#if hero || showExamLine}
    <div class="next">
      {#if hero}
        <section class="hero" aria-labelledby="hero-title">
          <h2 id="hero-title">{hero.item.title}</h2>
          <p class="hero-meta">
            {#if hero.kind === 'exam'}<span>Prüfung</span>{/if}
            {#if heroModule}
              <span class="mod"><i style:background={heroModule.accent || 'var(--accent)'} aria-hidden="true"></i>{heroModule.code || moduleTitle($appState, heroModule.id)}</span>
            {/if}
            {#if heroDueLabel(hero)}<span>{heroDueLabel(hero)}</span>{/if}
            <span class="due" class:urgent={heroUrgent}>{heroReasonLabel(hero)}</span>
          </p>
          <div class="hero-actions">
            {#if hero.kind === 'homework'}
              <button class="btn btn-primary" type="button" on:click={completeHero}>
                <Icon name="check" size={16} stroke={2.2} /> Erledigen
              </button>
              <a class="btn" href={`#${focusPath('homework', hero.item.id)}`}><Icon name="focus" size={16} /> Fokus</a>
              {#if hero.days !== null && hero.days <= 0}
                <button class="btn btn-ghost" type="button" on:click={postponeHero}>Auf morgen</button>
              {/if}
            {:else}
              <a class="btn btn-primary" href={`#${focusPath('exam', hero.item.id)}`}><Icon name="focus" size={16} /> Lernen mit Fokus</a>
              <a class="btn" href={`#/exams?id=${hero.item.id}`}>Prüfung öffnen</a>
            {/if}
          </div>
        </section>
      {/if}

      {#if showExamLine}
        <a class="exam-line" href={`#/exams?id=${nextExam.id}`}>
          <span class="exam-main">
            <span class="exam-kind">Nächste Prüfung</span>
            <strong>{nextExam.title}</strong>
          </span>
          <span class="exam-when">{relativeDayLabel(nextExam.date)}, {formatDate(nextExam.date, 'short')}</span>
          <Icon name="chevronRight" size={15} />
        </a>
      {/if}
    </div>
  {:else if isFresh}
    <section class="start" aria-labelledby="start-title">
      <h2 id="start-title">Los geht’s</h2>
      <p>Drei Schritte, dann zeigt dir Heute jeden Tag, was dran ist.</p>
      <ol>
        <li><button class="text-btn" type="button" on:click={() => openCapture('module')}>Modul anlegen</button><span>Fächer oder Module, denen du alles zuordnest.</span></li>
        <li><button class="text-btn" type="button" on:click={() => openCapture('homework')}>Erste Hausaufgabe erfassen</button><span>Mit Datum, damit sie hier rechtzeitig auftaucht.</span></li>
        <li><a class="text-btn" href="#/settings">Stundenplan eintragen</a><span>Dann siehst du hier deine nächste Lektion.</span></li>
      </ol>
    </section>
  {:else if !focusOnly}
    <p class="all-clear">
      <strong>Alles erledigt.</strong>
      Keine offenen Aufgaben und keine Prüfung in den nächsten zwei Wochen.
    </p>
  {/if}

  {#if dueItems.length}
    <section class="section" aria-labelledby="due-title">
      <div class="section-head">
        <h2 id="due-title">{hero?.kind === 'homework' ? 'Danach' : 'Hausaufgaben'}</h2>
        <a href="#/homework" class="aside link">Alle {$openHomework.length} offenen</a>
      </div>
      <Checklist items={dueItems} addable={false} on:toggle={(e) => toggleChecklistItem(e.detail)} />
    </section>
  {/if}

  <section class="section" aria-labelledby="checklist-title">
    <div class="section-head">
      <h2 id="checklist-title">Checkliste</h2>
      <span class="aside" aria-live="polite">{ownRemaining === 0 ? 'alles abgehakt' : `${ownRemaining} offen`}</span>
    </div>
    <Checklist
      items={ownItems}
      on:toggle={(e) => toggleChecklistItem(e.detail)}
      on:add={(e) => addChecklistItem(e.detail)}
      on:remove={(e) => deleteChecklistItem(e.detail.id)}
    />
  </section>

  <section class="section" aria-label="Fokus-Timer">
    <div class="section-head">
      <h2>Fokus</h2>
      <a href="#/focus" class="aside link">Verlauf</a>
    </div>
    <div class="focus-row" class:running={timerRunning}>
      <span class="focus-clock">{timerClock}</span>
      <span class="focus-copy">
        <strong>{timerHeadline}</strong>
        <span>{timerRound}</span>
      </span>
      <button class="btn focus-action" class:btn-primary={!timerRunning} type="button" on:click={handleTimerAction}>
        {timerActionLabel}
      </button>
      {#if timerState}
        <span class="focus-track" aria-hidden="true">
          <span style={`transform: scaleX(${Math.max(0, Math.min(1, timerProgress / 100))})`}></span>
        </span>
      {/if}
    </div>
  </section>

  {#if !focusOnly}
    {#if upcoming}
      <section class="section" aria-labelledby="lesson-title">
        <div class="section-head">
          <h2 id="lesson-title">Nächste Lektion</h2>
          <a href="#/calendar" class="aside link">Stundenplan</a>
        </div>
        <a class="row" href="#/calendar">
          <span class="row-main">
            <strong>{lessonLabel($appState, upcoming.lesson)}</strong>
            <span>
              {WEEKDAYS.find((d) => d.value === upcoming.lesson.dayOfWeek)?.label},
              {formatTimeRange(upcoming.lesson.start, upcoming.lesson.end)}{#if upcoming.lesson.room}, {upcoming.lesson.room}{/if}
            </span>
          </span>
          <span class="row-end">{lessonWhen ? lessonWhen.charAt(0).toUpperCase() + lessonWhen.slice(1) : formatDate(upcoming.date, 'short')}</span>
        </a>
      </section>
    {/if}

    <section class="section" aria-labelledby="notes-title">
      <div class="section-head">
        <h2 id="notes-title">Zuletzt bearbeitet</h2>
        <a href="#/notes" class="aside link">Alle Notizen</a>
      </div>
      {#if recent.length}
        <ul class="rows">
          {#each recent as note (note.id)}
            <li>
              <a class="row" href="#{notePath(note.id)}">
                <span class="row-main">
                  <strong>{note.title || 'Ohne Titel'}</strong>
                  {#if note.moduleId}<span>{moduleCode(note.moduleId)}</span>{/if}
                </span>
                <span class="row-end">{formatDate(dateKey(new Date(note.updatedAt || note.createdAt)), 'short')}</span>
              </a>
            </li>
          {/each}
        </ul>
      {:else}
        <p class="quiet">Noch keine Notizen. <button class="text-btn" type="button" on:click={() => openCapture('note')}>Notiz erfassen</button></p>
      {/if}
    </section>

    {#if shortcuts.length}
      <section class="section" aria-labelledby="links-title">
        <div class="section-head">
          <h2 id="links-title">Links</h2>
          <a href="#/links" class="aside link">Alle Links</a>
        </div>
        <div class="links">
          {#each shortcuts as link (link.id)}
            <a class="link-item" href={link.url} target="_blank" rel="noopener noreferrer" style={`--link-color: ${link.color || defaultLinkColor(link.kind)}`}>
              <Icon name={LINK_ICONS[link.kind] || 'links'} size={15} />
              <span>{link.label}</span>
            </a>
          {/each}
        </div>
      </section>
    {/if}
  {/if}
</div>

<QuickCapture open={captureOpen} initialMode={captureMode} on:close={() => (captureOpen = false)} />

<style>
  /* One calm reading column. Sections are separated by space, headings and
     hairlines; only the next task sits in a card. */
  .today {
    display: flex;
    flex-direction: column;
    gap: 48px;
    max-width: 720px;
    margin: 8px auto 0;
  }

  /* ---------- header ---------- */
  .page-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-4);
  }
  .head-copy {
    min-width: 0;
  }
  h1 {
    font-family: var(--font-display);
    font-size: 2rem;
    font-weight: 700;
    letter-spacing: -0.01em;
  }
  .date {
    margin-top: 6px;
    color: var(--ink);
    font-size: var(--text-base);
    font-weight: 550;
  }
  .summary {
    margin-top: 2px;
    color: var(--ink-2);
    font-size: var(--text-sm);
    line-height: 1.5;
  }
  .head-actions {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex: none;
    padding-top: 6px;
  }
  .quick-add,
  .focus-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 34px;
    padding: 0 12px;
    border: 1px solid var(--rule);
    border-radius: 8px;
    background: var(--surface);
    color: var(--ink);
    font-size: var(--text-sm);
    font-weight: 550;
    transition: background var(--motion-quick);
  }
  .quick-add:hover,
  .focus-pill:hover {
    background: var(--surface-2);
  }
  .focus-pill {
    width: 34px;
    padding: 0;
    color: var(--ink-2);
  }
  .focus-pill.active {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent-strong);
  }

  /* ---------- cloud reminder ---------- */
  .backup-note {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1) var(--space-3);
    margin-top: -24px;
    padding: 12px 16px;
    border-radius: 10px;
    background: var(--warn-soft);
    color: var(--ink);
    font-size: var(--text-sm);
    text-decoration: none;
  }
  .backup-note .dot {
    flex: none;
    background: var(--warn);
  }
  .backup-text {
    flex: 1 1 240px;
    min-width: 0;
  }
  .backup-action {
    margin-left: auto;
    color: var(--warn);
    font-weight: 600;
  }
  .backup-note:hover .backup-action {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  /* ---------- week ---------- */
  .week {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    margin-top: -16px;
    padding-bottom: 20px;
    border-bottom: 1px solid var(--rule);
  }
  .week-day {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    min-width: 0;
    padding: 6px 0;
    border-radius: 10px;
    color: var(--ink);
    text-decoration: none;
    transition: background var(--motion-quick);
  }
  .week-day:hover {
    background: var(--surface-2);
    color: var(--ink);
  }
  .wd {
    color: var(--ink-2);
    font-size: 0.75rem;
    font-weight: 500;
  }
  .dn {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    font-size: 0.9375rem;
    font-weight: 550;
    font-variant-numeric: tabular-nums;
  }
  .week-day.is-today .wd {
    color: var(--accent-strong);
    font-weight: 600;
  }
  .week-day.is-today .dn {
    background: var(--accent);
    color: var(--accent-ink);
    font-weight: 650;
  }
  .marks {
    display: flex;
    gap: 3px;
    height: 5px;
  }
  .marks i {
    width: 5px;
    height: 5px;
    border-radius: 50%;
  }
  .marks .hw {
    background: var(--sys-orange);
  }
  .marks .exam {
    background: var(--sys-red);
  }
  .marks .se {
    background: var(--accent);
    border-radius: 1px;
  }

  /* ---------- next task ---------- */
  .next {
    display: flex;
    flex-direction: column;
    border-radius: 14px;
    background: var(--surface);
    box-shadow: 0 0 0 1px var(--rule);
    overflow: hidden;
  }
  .hero {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 28px 28px 24px;
  }
  .hero h2 {
    font-family: var(--font-display);
    font-size: 1.5rem;
    font-weight: 650;
    line-height: 1.25;
    letter-spacing: -0.01em;
    text-wrap: balance;
    overflow-wrap: anywhere;
  }
  .hero-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 10px;
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .hero-meta > * + *::before {
    content: '·';
    margin-right: 10px;
    color: var(--ink-3);
  }
  .mod {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--ink);
    font-weight: 600;
  }
  .mod i {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
  .due.urgent {
    color: var(--warn);
    font-weight: 600;
  }
  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-top: 10px;
  }
  .exam-line {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: 16px 28px;
    border-top: 1px solid var(--rule);
    color: var(--ink);
    text-decoration: none;
    transition: background var(--motion-quick);
  }
  .exam-line:hover {
    background: var(--surface-2);
    color: var(--ink);
  }
  .exam-line > :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .exam-main {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .exam-kind {
    color: var(--ink-2);
    font-size: 0.8125rem;
  }
  .exam-main strong {
    overflow: hidden;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .exam-when {
    flex: none;
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .start {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .start h2 {
    font-size: 1.25rem;
  }
  .start > p {
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .start ol {
    display: flex;
    flex-direction: column;
    gap: 14px;
    margin: 8px 0 0;
    padding-left: 1.4em;
  }
  .start li {
    padding-left: 4px;
  }
  .start li::marker {
    color: var(--ink-3);
    font-variant-numeric: tabular-nums;
  }
  .start li span {
    display: block;
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .start .text-btn {
    font-size: var(--text-base);
    text-decoration: none;
  }
  .all-clear {
    color: var(--ink-2);
    font-size: var(--text-base);
  }
  .all-clear strong {
    color: var(--ink);
    font-weight: 600;
  }

  /* ---------- sections ---------- */
  .section {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }
  .section-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-3);
  }
  .section-head h2 {
    font-size: 1.0625rem;
    font-weight: 650;
    letter-spacing: -0.005em;
  }
  .aside {
    color: var(--ink-2);
    font-size: var(--text-sm);
    font-variant-numeric: tabular-nums;
  }
  .link {
    text-decoration: none;
  }
  .link:hover {
    color: var(--accent-strong);
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  /* ---------- focus ---------- */
  .focus-row {
    position: relative;
    display: flex;
    align-items: center;
    gap: 20px;
    padding: 4px 0 12px;
  }
  .focus-clock {
    flex: none;
    font-family: var(--font-display);
    font-size: 2rem;
    font-weight: 400;
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }
  .focus-row.running .focus-clock {
    color: var(--accent-strong);
  }
  .focus-copy {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
    font-size: var(--text-sm);
  }
  .focus-copy strong {
    font-weight: 600;
  }
  .focus-copy span {
    color: var(--ink-2);
  }
  .focus-action {
    flex: none;
  }
  .focus-track {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: 2px;
    border-radius: 2px;
    background: var(--rule);
    overflow: hidden;
  }
  .focus-track span {
    display: block;
    height: 100%;
    background: var(--accent);
    transform-origin: left center;
    transition: transform 900ms linear;
  }

  /* ---------- rows: lesson, notes ---------- */
  .rows {
    display: flex;
    flex-direction: column;
  }
  .rows li + li .row {
    border-top: 1px solid var(--rule);
  }
  .row {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    padding: 12px 4px;
    color: var(--ink);
    text-decoration: none;
    transition: color var(--motion-quick);
  }
  .row:hover {
    color: var(--accent-strong);
  }
  .row-main {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .row-main strong {
    overflow: hidden;
    font-weight: 550;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .row-main span {
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .row-end {
    flex: none;
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .quiet {
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .text-btn {
    padding: 0;
    border: 0;
    background: none;
    color: var(--accent-strong);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .text-btn:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  /* ---------- links ---------- */
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 24px;
  }
  .link-item {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 4px 0;
    color: var(--ink);
    font-size: var(--text-sm);
    font-weight: 550;
    text-decoration: none;
  }
  .link-item :global(svg) {
    color: var(--link-color, var(--ink-2));
  }
  .link-item:hover {
    color: var(--accent-strong);
  }

  /* ---------- small screens ---------- */
  @media (max-width: 600px) {
    .today {
      gap: 36px;
      margin-top: 0;
    }
    h1 {
      font-size: 1.75rem;
    }
    .summary {
      font-size: var(--text-sm);
    }
    .quick-add {
      display: none;
    }
    .focus-pill {
      width: 40px;
      min-height: 40px;
      padding: 0;
    }
    .head-actions {
      padding-top: 2px;
    }
    .hero {
      padding: 22px 20px 20px;
    }
    .hero-actions .btn {
      flex: 1;
      white-space: nowrap;
    }
    .hero-actions .btn-primary {
      flex-basis: 100%;
    }
    .exam-line {
      flex-wrap: wrap;
      gap: 2px var(--space-3);
      padding: 14px 20px;
    }
    .exam-main {
      flex-basis: calc(100% - 32px);
    }
    .exam-when {
      order: 3;
      flex-basis: 100%;
      font-size: 0.8125rem;
    }
    .focus-row {
      flex-wrap: wrap;
      gap: 12px 16px;
    }
    .focus-clock {
      font-size: 1.75rem;
    }
    .focus-action {
      flex-basis: 100%;
    }
    .week-day {
      padding: 4px 0;
    }
    .dn {
      width: 30px;
      height: 30px;
    }
  }
</style>
