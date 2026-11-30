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
  import { navigate } from '../router.js';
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
    formatTimeRange,
    relativeDayLabel,
    WEEKDAYS,
  } from '../data/dates.js';
  import { nextLesson, lessonLabel } from '../data/schedule.js';
  import { defaultLinkColor } from '../data/entities.js';
  import Checklist from '../components/Checklist.svelte';
  import NoteCard from '../components/NoteCard.svelte';
  import QuickCapture from '../components/QuickCapture.svelte';
  import EmptyState from '../components/EmptyState.svelte';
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
  $: hour = dayNow.getHours();
  $: greeting = hour < 5 ? 'Gute Nacht' : hour < 11 ? 'Guten Morgen' : hour < 17 ? 'Guten Tag' : hour < 22 ? 'Guten Abend' : 'Gute Nacht';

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
  $: remaining = checklist.items.filter((item) => !item.checked).length;
  $: overdueCount = $openHomework.filter((h) => h.dueDate && h.dueDate < today).length;
  $: summary = summaryLine($openHomework.length, overdueCount, nextExam, today);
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

  function summaryLine(open, overdue, exam, todayKeyValue) {
    const parts = [];
    if (open === 0) parts.push('Keine offenen Aufgaben');
    else parts.push(open === 1 ? '1 Aufgabe offen' : `${open} Aufgaben offen`);
    if (overdue) parts.push(`${overdue} überfällig`);
    if (exam) {
      const n = daysUntil(exam.date, parseDateKey(todayKeyValue));
      parts.push(n === 0 ? 'Prüfung heute' : n === 1 ? 'Prüfung morgen' : `nächste Prüfung in ${n} Tagen`);
    }
    return parts.join(' · ');
  }

  /** The next seven days with what is due on each. */
  function weekStrip(state, start) {
    return Array.from({ length: 7 }, (_, i) => {
      const key = addDays(start, i);
      const d = parseDateKey(key);
      const homework = (state.homework || []).filter((h) => !h.done && h.dueDate === key).length;
      const exams = (state.exams || []).filter((e) => e.date === key).length;
      const parts = [];
      if (homework) parts.push(homework === 1 ? '1 Hausaufgabe' : `${homework} Hausaufgaben`);
      if (exams) parts.push(exams === 1 ? '1 Prüfung' : `${exams} Prüfungen`);
      return {
        key,
        isToday: i === 0,
        weekday: i === 0 ? 'Heute' : weekdayShort.format(d).replace('.', ''),
        day: d.getDate(),
        homework,
        exams,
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

  function openCapture(mode) {
    captureMode = mode;
    captureOpen = true;
  }
</script>

<div class="today" class:focus-only={focusOnly}>
  <header class="page-head">
    <div class="head-copy">
      <p class="eyebrow">{formatDate(today, 'long')}</p>
      <h1>{greeting}</h1>
      {#if !focusOnly}<p class="summary">{summary}</p>{/if}
    </div>
    <div class="head-actions">
      <button class="quick-add" type="button" on:click={() => openCapture('homework')}>
        <Icon name="plus" size={15} stroke={2} />
        <span>Aufgabe</span>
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
        Cloud-Update fällig — {pendingChanges} {pendingChanges === 1 ? 'Änderung' : 'Änderungen'} noch nicht synchronisiert.
      </span>
      <span class="backup-action">Jetzt sichern <Icon name="chevronRight" size={14} /></span>
    </a>
  {/if}

  {#if !focusOnly}
    <nav class="week" aria-label="Die nächsten sieben Tage">
      {#each week as day (day.key)}
        <a class="week-day" class:is-today={day.isToday} class:busy={day.homework || day.exams} href="#/calendar" title={day.label}>
          <span class="wd">{day.weekday}</span>
          <span class="dn">{day.day}</span>
          <span class="sr-only">{day.detail}</span>
          <span class="marks" aria-hidden="true">
            {#if day.exams}<i class="exam"></i>{/if}
            {#each Array(Math.min(day.homework, 3)) as _}<i class="hw"></i>{/each}
          </span>
        </a>
      {/each}
    </nav>
  {/if}

  <div class="layout">
    <div class="col-main">
      {#if hero || showExamLine}
        <div class="hero-stack">
          {#if hero}
            <section class="hero" class:overdue={hero.reason === 'overdue'} style:--mod={heroModule?.accent || 'var(--accent)'} aria-labelledby="hero-title">
              <div class="hero-top">
                <span class="hero-kind">
                  {hero.kind === 'exam' ? 'Nächste Prüfung' : hero.reason === 'overdue' ? 'Überfällig' : 'Jetzt dran'}
                </span>
                <span class="due-badge" class:urgent={heroUrgent}>
                  <Icon name={hero.kind === 'exam' ? 'exams' : 'clock'} size={13} stroke={2} />
                  {heroReasonLabel(hero)}
                </span>
              </div>
              <h2 id="hero-title">{hero.item.title}</h2>
              <div class="hero-meta">
                {#if heroModule}
                  <span class="mod-chip"><i aria-hidden="true"></i>{heroModule.code || moduleTitle($appState, heroModule.id)}</span>
                {/if}
                {#if heroDueLabel(hero)}<span>{heroDueLabel(hero)}</span>{/if}
              </div>
              <div class="hero-actions">
                {#if hero.kind === 'homework'}
                  <button class="btn btn-primary" type="button" on:click={completeHero}>
                    <Icon name="check" size={16} stroke={2.2} /> Erledigen
                  </button>
                  {#if hero.days !== null && hero.days <= 0}
                    <button class="btn" type="button" on:click={postponeHero}>Auf morgen</button>
                  {/if}
                  <a class="btn btn-ghost all-tasks" href="#/homework">Alle Aufgaben</a>
                {:else}
                  <a class="btn btn-primary" href="#/exams">Prüfung öffnen</a>
                {/if}
              </div>
            </section>
          {/if}

          {#if showExamLine}
            <a class="exam-line" href="#/exams">
              <span class="exam-icon" aria-hidden="true"><Icon name="exams" size={16} /></span>
              <span class="exam-main">
                <span class="exam-kind">Nächste Prüfung</span>
                <strong>{nextExam.title}</strong>
              </span>
              <span class="exam-when">
                <strong>{relativeDayLabel(nextExam.date)}</strong>
                <span>{formatDate(nextExam.date, 'short')}</span>
              </span>
              <Icon name="chevronRight" size={15} />
            </a>
          {/if}
        </div>
      {:else if !focusOnly}
        <section class="all-clear" aria-label="Alles erledigt">
          <span class="all-clear-icon" aria-hidden="true"><Icon name="check" size={22} stroke={2.2} /></span>
          <div>
            <h2>Alles erledigt</h2>
            <p>Keine offenen Aufgaben und keine Prüfung in den nächsten zwei Wochen.</p>
          </div>
        </section>
      {/if}

      <section class="block" aria-labelledby="checklist-title">
        <div class="section-title">
          <h2 id="checklist-title">Aufgaben</h2>
          <span class="count" aria-live="polite">{remaining === 0 ? 'alles erledigt' : `${remaining} offen`}</span>
        </div>
        <div class="panel">
          <Checklist
            items={checklist.items}
            on:toggle={(e) => toggleChecklistItem(e.detail)}
            on:add={(e) => addChecklistItem(e.detail)}
            on:remove={(e) => deleteChecklistItem(e.detail.id)}
          />
        </div>
      </section>

      {#if !focusOnly}
        <section class="block" aria-labelledby="notes-title">
          <div class="section-title">
            <h2 id="notes-title">Zuletzt bearbeitet</h2>
            <a href="#/notes" class="quiet-link">Alle Notizen</a>
          </div>
          {#if recent.length}
            <div class="notes-grid">
              {#each recent as note (note.id)}
                <NoteCard {note} />
              {/each}
            </div>
          {:else}
            <EmptyState
              title="Noch keine Notizen"
              text="Eine kurze Notiz reicht."
              actionLabel="Notiz erfassen"
              action={() => openCapture('note')}
            />
          {/if}
        </section>
      {/if}
    </div>

    <aside class="col-side" aria-label="Kontext">
      <section class="focus-card" class:running={timerRunning} aria-label="Fokus-Timer">
        <div class="focus-top">
          <span class="focus-icon" aria-hidden="true"><Icon name="focus" size={16} /></span>
          <div class="focus-copy">
            <strong>{timerHeadline}</strong>
            <span>{timerRound}</span>
          </div>
        </div>
        <div class="focus-bottom">
          <span class="focus-clock">{timerClock}</span>
          <button class="btn btn-primary focus-action" type="button" on:click={handleTimerAction}>
            {timerActionLabel}
          </button>
        </div>
        {#if timerState}
          <span class="focus-track" aria-hidden="true">
            <span style={`transform: scaleX(${Math.max(0, Math.min(1, timerProgress / 100))})`}></span>
          </span>
        {/if}
      </section>

      {#if !focusOnly && upcoming}
        <section class="block" aria-labelledby="lesson-title">
          <div class="section-title">
            <h2 id="lesson-title">Nächste Lektion</h2>
            <a href="#/calendar" class="quiet-link">Stundenplan</a>
          </div>
          <a class="lesson-card" href="#/calendar">
            <span class="lesson-day">{WEEKDAYS.find((d) => d.value === upcoming.lesson.dayOfWeek)?.short}</span>
            <span class="lesson-main">
              <strong>{lessonLabel($appState, upcoming.lesson)}</strong>
              <span class="muted">
                {formatTimeRange(upcoming.lesson.start, upcoming.lesson.end)}{#if upcoming.lesson.room}{' · '}{upcoming.lesson.room}{/if}
              </span>
            </span>
            <span class="lesson-date" title={formatDate(upcoming.date, 'long')}>{lessonWhen ? lessonWhen.charAt(0).toUpperCase() + lessonWhen.slice(1) : formatDate(upcoming.date, 'short')}</span>
          </a>
        </section>
      {/if}

      {#if !focusOnly}
        <section class="block" aria-labelledby="links-title">
          <div class="section-title">
            <h2 id="links-title">Links</h2>
            <a href="#/links" class="quiet-link">Alle Links</a>
          </div>
          {#if shortcuts.length}
            <div class="link-list">
              {#each shortcuts as link (link.id)}
                <a class="link-row" href={link.url} target="_blank" rel="noopener noreferrer" style={`--link-color: ${link.color || defaultLinkColor(link.kind)}`}>
                  <span class="link-icon"><Icon name={LINK_ICONS[link.kind] || 'links'} size={15} /></span>
                  <span class="link-label">{link.label}</span>
                </a>
              {/each}
            </div>
          {:else}
            <p class="panel muted small">Noch keine Links. <a class="quiet-link" href="#/links">Hinzufügen</a></p>
          {/if}
        </section>
      {/if}
    </aside>
  </div>
</div>

<QuickCapture open={captureOpen} initialMode={captureMode} on:close={() => (captureOpen = false)} />

<style>
  .today {
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    max-width: 1180px;
    margin-inline: auto;
  }

  /* ---------- header ---------- */
  .page-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-4);
  }
  .head-copy {
    min-width: 0;
  }
  .eyebrow {
    margin: 0 0 2px;
    color: var(--ink-2);
    font-size: var(--text-sm);
    font-weight: 600;
  }
  h1 {
    font-family: var(--font-display);
    font-size: clamp(1.9rem, 3.4vw, 2.5rem);
    font-weight: 700;
    letter-spacing: -0.035em;
  }
  .summary {
    margin-top: 4px;
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .head-actions {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex: none;
  }
  .quick-add,
  .focus-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 36px;
    padding: 0 var(--space-3);
    border: 0;
    border-radius: 999px;
    background: var(--surface-2);
    color: var(--ink);
    font-size: var(--text-sm);
    font-weight: 600;
    transition: background var(--motion-quick), color var(--motion-quick), transform 100ms var(--ease-out);
  }
  .quick-add {
    background: var(--surface);
    box-shadow: 0 0 0 0.5px var(--frame-edge), 0 1px 2px rgb(0 0 0 / 0.06);
  }
  .quick-add:hover,
  .focus-pill:hover {
    background: var(--surface-tint);
  }
  .quick-add:active,
  .focus-pill:active {
    transform: scale(0.95);
  }
  .focus-pill {
    width: 36px;
    padding: 0;
    color: var(--ink-2);
  }
  .focus-pill.active {
    background: var(--accent);
    color: var(--accent-ink);
  }

  /* ---------- cloud reminder ---------- */
  .backup-note {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1) var(--space-2);
    padding: 10px var(--space-3);
    border-radius: 12px;
    background: var(--warn-soft);
    color: var(--warn);
    font-size: var(--text-sm);
    text-decoration: none;
  }
  .backup-note .dot {
    flex: none;
    background: currentColor;
  }
  .backup-text {
    flex: 1 1 240px;
    min-width: 0;
    color: var(--ink);
  }
  .backup-action {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    margin-left: auto;
    flex: none;
    font-weight: 600;
  }
  .backup-note:hover .backup-action {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  /* ---------- week strip ---------- */
  .week {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 6px;
  }
  .week-day {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    min-width: 0;
    padding: 8px 2px 7px;
    border-radius: 14px;
    background: var(--surface-soft);
    color: var(--ink);
    text-decoration: none;
    transition: background var(--motion-quick), transform 120ms var(--ease-out);
  }
  .week-day:hover {
    background: var(--surface-tint);
    color: var(--ink);
  }
  .week-day:active {
    transform: scale(0.96);
  }
  .wd {
    color: var(--ink-2);
    font-size: 0.6875rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .dn {
    font-family: var(--font-display);
    font-size: 1.125rem;
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }
  .marks {
    display: flex;
    gap: 3px;
    height: 6px;
  }
  .marks i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }
  .marks .hw {
    background: var(--sys-orange);
  }
  .marks .exam {
    background: var(--sys-red);
  }
  .week-day.is-today {
    background: var(--accent);
    color: var(--accent-ink);
    box-shadow: 0 4px 14px color-mix(in srgb, var(--accent) 28%, transparent);
  }
  .week-day.is-today .wd {
    color: inherit;
  }
  .week-day.is-today .marks i {
    box-shadow: 0 0 0 1.5px var(--accent-ink);
  }

  /* ---------- two columns ---------- */
  .layout {
    display: grid;
    gap: var(--space-5);
  }
  .col-main,
  .col-side {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    min-width: 0;
  }
  .block {
    min-width: 0;
  }
  .section-title h2 {
    font-size: 1.0625rem;
    font-weight: 650;
    letter-spacing: -0.015em;
  }
  .count {
    font-size: 0.8125rem;
    color: var(--ink-2);
    font-variant-numeric: tabular-nums;
  }
  .quiet-link {
    font-size: 0.8125rem;
    color: var(--ink-2);
    text-decoration: none;
  }
  .quiet-link:hover,
  .quiet-link:focus-visible {
    color: var(--accent-strong);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .panel {
    padding: var(--space-3);
    border-radius: var(--radius-soft);
    background: var(--surface-soft);
  }
  .small {
    font-size: 0.8125rem;
  }

  /* ---------- hero ---------- */
  .hero-stack {
    display: flex;
    flex-direction: column;
    border-radius: 18px;
    background: var(--surface);
    box-shadow: 0 0 0 0.5px var(--frame-edge), 0 1px 2px rgb(0 0 0 / 0.04), 0 8px 24px rgb(0 0 0 / 0.05);
    overflow: hidden;
  }
  .hero {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding: var(--space-5);
    background:
      radial-gradient(120% 140% at 100% 0%, color-mix(in srgb, var(--mod) 10%, transparent), transparent 55%),
      var(--surface);
  }
  .hero::before {
    content: '';
    position: absolute;
    top: var(--space-5);
    bottom: var(--space-5);
    left: 0;
    width: 4px;
    border-radius: 0 4px 4px 0;
    background: var(--mod);
  }
  .hero.overdue::before {
    background: var(--warn);
  }
  .hero-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }
  .hero-kind {
    color: var(--ink-2);
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .due-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 10px;
    border-radius: 999px;
    background: var(--surface-2);
    color: var(--ink-2);
    font-size: 0.75rem;
    font-weight: 650;
    white-space: nowrap;
  }
  .due-badge.urgent {
    background: var(--warn-soft);
    color: var(--warn);
  }
  .hero h2 {
    font-family: var(--font-display);
    font-size: clamp(1.6rem, 3vw, 2.125rem);
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.12;
    text-wrap: balance;
    overflow-wrap: anywhere;
  }
  .hero-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .mod-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 9px 2px 7px;
    border-radius: 999px;
    background: color-mix(in srgb, var(--mod) 12%, var(--surface));
    color: var(--ink);
    font-weight: 600;
  }
  .mod-chip i {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--mod);
  }
  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-top: var(--space-2);
  }
  .hero-actions .btn {
    border-radius: 999px;
  }

  .exam-line {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-5);
    border-top: 0.5px solid var(--rule);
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
  .exam-icon {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    flex: none;
    border-radius: 50%;
    background: color-mix(in srgb, var(--sys-red) 14%, var(--surface));
    color: var(--danger);
  }
  .exam-main {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
  }
  .exam-kind {
    color: var(--ink-2);
    font-size: 0.75rem;
    font-weight: 600;
  }
  .exam-main strong {
    overflow: hidden;
    font-size: var(--text-sm);
    font-weight: 650;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .exam-when {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    flex: none;
    font-size: 0.75rem;
    color: var(--ink-2);
  }
  .exam-when strong {
    color: var(--ink);
    font-size: var(--text-sm);
    font-weight: 650;
  }

  .all-clear {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    padding: var(--space-5);
    border-radius: 18px;
    background: color-mix(in srgb, var(--ok) 8%, var(--surface));
    box-shadow: inset 0 0 0 0.5px color-mix(in srgb, var(--ok) 25%, transparent);
  }
  .all-clear-icon {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    flex: none;
    border-radius: 50%;
    background: var(--ok);
    color: #fff;
  }
  .all-clear h2 {
    font-size: var(--text-lg);
    font-weight: 700;
  }
  .all-clear p {
    color: var(--ink-2);
    font-size: var(--text-sm);
  }

  /* ---------- focus card ---------- */
  .focus-card {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-4);
    border-radius: 18px;
    background: var(--surface-soft);
    overflow: hidden;
    transition: background var(--motion-smooth);
  }
  .focus-card.running {
    background: color-mix(in srgb, var(--accent) 9%, var(--surface-soft));
  }
  .focus-top {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }
  .focus-icon {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    flex: none;
    border-radius: 50%;
    background: var(--surface);
    color: var(--accent-strong);
    box-shadow: 0 0 0 0.5px var(--frame-edge);
  }
  .focus-copy {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .focus-copy strong {
    font-size: var(--text-sm);
    font-weight: 650;
  }
  .focus-copy span {
    color: var(--ink-2);
    font-size: 0.75rem;
  }
  .focus-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }
  .focus-clock {
    font-family: var(--font-display);
    font-size: 2.25rem;
    font-weight: 300;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    line-height: 1;
  }
  .focus-card.running .focus-clock {
    color: var(--accent-strong);
  }
  .focus-action {
    border-radius: 999px;
  }
  .focus-track {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: 3px;
    background: color-mix(in srgb, var(--accent) 14%, transparent);
  }
  .focus-track span {
    display: block;
    height: 100%;
    background: var(--accent);
    transform-origin: left center;
    transition: transform 900ms linear;
  }

  /* ---------- lesson, notes, links ---------- */
  .lesson-card {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3);
    border-radius: var(--radius-soft);
    background: var(--surface-soft);
    color: var(--ink);
    text-decoration: none;
    transition: background var(--motion-quick);
  }
  .lesson-card:hover {
    background: var(--surface-tint);
    color: var(--ink);
  }
  .lesson-day {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    flex: none;
    border-radius: 10px;
    background: var(--accent-soft);
    color: var(--accent-strong);
    font-size: 0.8125rem;
    font-weight: 700;
  }
  .lesson-main {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
    font-size: var(--text-sm);
  }
  .lesson-main strong {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .lesson-date {
    flex: none;
    color: var(--ink-2);
    font-size: 0.8125rem;
    font-weight: 600;
  }
  .notes-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: var(--space-3);
  }
  .link-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 4px;
    border-radius: var(--radius-soft);
    background: var(--surface-soft);
  }
  .link-row {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-height: 40px;
    padding: 0 var(--space-3);
    border-radius: 10px;
    color: var(--ink);
    font-size: var(--text-sm);
    font-weight: 550;
    text-decoration: none;
    transition: background var(--motion-quick);
  }
  .link-row:hover {
    background: var(--surface);
    color: var(--ink);
  }
  .link-icon {
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    flex: none;
    border-radius: 8px;
    background: color-mix(in srgb, var(--link-color, var(--accent)) 14%, var(--surface));
    color: var(--link-color, var(--ink-2));
  }
  .link-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* ---------- responsive ---------- */
  @container (min-width: 860px) {
    .layout {
      grid-template-columns: minmax(0, 1.65fr) minmax(260px, 1fr);
      align-items: start;
    }
    .col-side {
      position: sticky;
      top: var(--space-4);
    }
    .today.focus-only .layout {
      grid-template-columns: minmax(0, 1.65fr) minmax(260px, 1fr);
    }
  }
  @media (max-width: 600px) {
    .page-head {
      align-items: flex-start;
    }
    .quick-add span,
    .all-tasks {
      display: none;
    }
    .quick-add {
      width: 36px;
      padding: 0;
    }
    .hero {
      padding: var(--space-4);
    }
    .hero::before {
      top: var(--space-4);
      bottom: var(--space-4);
    }
    .hero-top {
      flex-wrap: wrap;
    }
    .exam-line {
      padding: var(--space-3) var(--space-4);
    }
    .week {
      gap: 4px;
    }
    .week-day {
      border-radius: 12px;
    }
    .dn {
      font-size: 1rem;
    }
  }
</style>
