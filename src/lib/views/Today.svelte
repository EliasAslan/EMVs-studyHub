<script>
  import { onMount } from 'svelte';
  import {
    appState,
    updateSettings,
    toggleChecklistItem,
    addChecklistItem,
    deleteChecklistItem,
    toggleHomework,
    cloudUpdateReminder,
    recentNotes,
    moduleTitle,
  } from '../stores/app.js';
  import { openPalette } from '../stores/ui.js';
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
  const shortcutLabel = isMac ? '⌥K' : 'Alt K';
  const focusShortcutLabel = isMac ? '⌘⇧H' : 'Ctrl Shift H';
  const LINK_ICONS = { teams: 'teams', onenote: 'onenote', website: 'website', youtube: 'youtube', custom: 'links' };

  $: dayNow = new Date($clockNow);
  $: today = todayKey(dayNow);
  $: timerClock = timerState ? formatClock(remainingMs(timerState, timerNow)) : formatClock((Number(timerPrefs.workMinutes) || 25) * 60000);
  $: timerRound = timerState ? (roundLabel(timerState) || (timerState.phase === PHASE.work ? 'Fokus-Runde' : 'Pause')) : `${Number(timerPrefs.workMinutes) || 25} min Fokus · ${POMODORO_DEFAULTS.shortBreakMinutes} min Pause`;
  $: timerProgress = timerState ? progressPct(timerState, timerNow) : 0;
  $: timerHeadline = !timerState ? 'Fokuszeit' : timerState.status === STATUS.paused ? 'Pausiert' : timerState.status === STATUS.workDone ? 'Runde geschafft' : timerState.status === STATUS.breakDone ? 'Pause vorbei' : timerState.phase === PHASE.work ? 'Fokus läuft' : 'Pause läuft';
  $: timerStatus = !timerState ? 'Bereit für eine fokussierte Runde?' : timerState.status === STATUS.paused ? 'Mach weiter, wenn du bereit bist.' : timerState.status === STATUS.workDone ? 'Stark gemacht. Zeit für eine Pause.' : timerState.status === STATUS.breakDone ? 'Bereit für die nächste Runde?' : timerState.phase === PHASE.work ? 'Du bist gerade in deiner Fokusrunde.' : 'Deine Pause läuft gerade.';
  $: timerActionLabel = !timerState ? 'Fokus starten' : timerState.status === STATUS.paused ? 'Fortsetzen' : timerState.status === STATUS.workDone ? 'Pause wählen' : timerState.status === STATUS.breakDone ? 'Nächste Runde' : timerState.phase === PHASE.work ? 'Öffnen' : 'Pause öffnen';
  $: nextExam =
    ($appState.exams || [])
      .filter((exam) => exam.date && exam.date >= today)
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))[0] || null;
  $: upcoming = nextLesson($appState, dayNow);
  $: checklist = checklistForDay($appState, dayNow);
  $: remaining = checklist.items.filter((item) => !item.checked).length;
  $: hero = pickStartHere($appState, dayNow);
  $: recent = $recentNotes.slice(0, 3);
  $: pendingChanges = Number($appState.settings.changeCount) || 0;
  $: heroUrgent = !!hero && (hero.reason === 'overdue' || hero.reason === 'today' || (hero.days !== null && hero.days <= 1));
  $: showExamLine = !focusOnly && !!nextExam && (!hero || hero.kind !== 'exam' || hero.item.id !== nextExam.id);
  $: lessonWhen = upcoming ? relativeDayLabel(upcoming.date, dayNow) : '';

  $: focusOnly = !!$appState.settings.focusOnly;
  $: currentProgram = $appState.settings.currentProgramId;
  $: programModules = ($appState.modules || []).filter((m) => m.programId === currentProgram);
  $: shortcuts = ($appState.links || [])
    .filter((link) => !link.moduleId || programModules.some((m) => m.id === link.moduleId))
    .slice(0, 2);

  onMount(() => {
    timerPrefs = getPomodoroPrefs();
    return subscribePomodoro(({ state, prefs, reason }) => {
      timerState = state;
      timerPrefs = prefs;
      if (reason === 'tick') timerNow = Date.now();
    });
  });

  function handleTimerAction() {
    if (!timerState) {
      startPomodoro({ minutes: Number(timerPrefs.workMinutes) || 25 });
    } else if (timerState.status === STATUS.paused) {
      resumePomodoro();
    } else if (timerState.status === STATUS.breakDone) {
      startNextRound();
    }
    navigate('/focus');
  }

  function completeHero() {
    if (!hero || hero.kind !== 'homework') return;
    toggleHomework(hero.item.id);
    toast('Erledigt');
  }

  function heroReasonLabel(pick) {
    if (!pick) return '';
    if (pick.kind === 'exam') {
      if (pick.days === 0) return 'Prüfung heute';
      if (pick.days === 1) return 'Prüfung morgen';
      return `Prüfung in ${pick.days} Tagen`;
    }
    if (pick.reason === 'overdue') return pick.days === -1 ? 'Seit gestern überfällig' : `${Math.abs(pick.days)} Tage überfällig`;
    if (pick.reason === 'today') return 'Heute fällig';
    if (pick.days === 1) return 'Morgen fällig';
    if (pick.days === 0) return 'Heute fällig';
    return `Fällig in ${pick.days} Tagen`;
  }

  function heroDueLabel(pick) {
    if (!pick) return '';
    if (pick.kind === 'exam') return formatDate(pick.item.date, 'short');
    return pick.item.dueDate ? formatDate(pick.item.dueDate, 'short') : 'Ohne Datum';
  }

  function openCapture(mode) {
    captureMode = mode;
    captureOpen = true;
  }

</script>

<div class="today">
  <header class="page-head">
    <div>
      <h1>Heute</h1>
      {#if !focusOnly}<p class="date">{formatDate(today, 'long')}</p>{/if}
    </div>
    <div class="head-actions">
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
      <button class="search-pill" type="button" on:click={openPalette}>
        <Icon name="search" size={15} />
        <span>Suchen</span>
        <kbd>{shortcutLabel}</kbd>
      </button>
    </div>
  </header>

  {#if $cloudUpdateReminder}
    <a class="backup-note" href="#/settings">
      <span class="dot" aria-hidden="true"></span>
      <span>
        Cloud-Update fällig — {pendingChanges} {pendingChanges === 1 ? 'Änderung' : 'Änderungen'} noch nicht synchronisiert.
      </span>
      <span class="backup-action">Jetzt sichern <Icon name="chevronRight" size={14} /></span>
    </a>
  {/if}

  {#if hero || showExamLine}
  <div class="hero-stack">
    {#if hero}
      <section class="hero" class:overdue={hero.reason === 'overdue'} aria-labelledby="hero-title">
        <div class="hero-copy">
          <span class="hero-kind">{hero.kind === 'exam' ? 'Nächste Prüfung' : hero.reason === 'overdue' ? 'Überfällig' : 'Nächste Aufgabe'}</span>
          <h2 id="hero-title">{hero.item.title}</h2>
          <span class="hero-meta">
            {#if hero.item.moduleId}{moduleTitle($appState, hero.item.moduleId)} · {/if}
            {heroDueLabel(hero)} · <strong class:urgent={heroUrgent}>{heroReasonLabel(hero)}</strong>
          </span>
        </div>
        <div class="hero-actions">
          {#if hero.kind === 'homework'}
            <button class="btn btn-primary" type="button" on:click={completeHero}>Erledigen</button>
            <a class="btn btn-ghost" href="#/homework">Öffnen</a>
          {:else}
            <a class="btn btn-primary" href="#/exams">Prüfung öffnen</a>
          {/if}
        </div>
      </section>
    {/if}

    {#if showExamLine}
      <a class="exam-line" href="#/exams">
        <span class="exam-kind"><Icon name="exams" size={16} /> Nächste Prüfung</span>
        <span class="exam-main">
          <strong>{nextExam.title}</strong>
          <span class="exam-meta">
            {#if nextExam.moduleId}{moduleTitle($appState, nextExam.moduleId)} · {/if}
            {formatDate(nextExam.date, 'long')} · {relativeDayLabel(nextExam.date)}
          </span>
        </span>
        <Icon name="chevronRight" size={15} />
      </a>
    {/if}
  </div>
  {/if}

  <section class="focus-compact" aria-label="Fokus-Timer">
    <div class="focus-compact-copy">
      <strong>{timerHeadline}</strong>
      <span>{timerState ? timerStatus : timerRound}</span>
    </div>
    <span class="focus-compact-clock mono">{timerClock}</span>
    <button class="focus-compact-action" type="button" on:click={handleTimerAction}>
      {timerActionLabel} <Icon name="chevronRight" size={15} />
    </button>
    {#if timerState}
      <span class="focus-compact-track" aria-hidden="true">
        <span style={`transform: scaleX(${Math.max(0, Math.min(1, timerProgress / 100))})`}></span>
      </span>
    {/if}
  </section>

  <section class="block" aria-labelledby="checklist-title">
    <div class="section-title">
      <h2 id="checklist-title">Aufgaben</h2>
      <span class="count" aria-live="polite">{remaining === 0 ? 'alles erledigt' : `${remaining} offen`}</span>
    </div>
    <div class="soft-surface pad">
      <Checklist
        items={checklist.items}
        on:toggle={(e) => toggleChecklistItem(e.detail)}
        on:add={(e) => addChecklistItem(e.detail)}
        on:remove={(e) => deleteChecklistItem(e.detail.id)}
      />
    </div>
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
  <div class="lower">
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

    <section class="block" aria-labelledby="links-title">
      <div class="section-title">
        <h2 id="links-title">Links</h2>
        <a href="#/links" class="quiet-link">Alle Links</a>
      </div>
      <div class="soft-surface pad">
        {#if shortcuts.length}
          <div class="link-list">
            {#each shortcuts as link (link.id)}
              <a class="link-row" href={link.url} target="_blank" rel="noopener noreferrer" style={`--link-color: ${link.color || defaultLinkColor(link.kind)}`}>
                <span class="link-icon"><Icon name={LINK_ICONS[link.kind] || 'links'} size={15} /></span>
                <span>{link.label}</span>
              </a>
            {/each}
          </div>
        {:else}
          <p class="muted small">Noch keine Links. <a class="quiet-link" href="#/links">Hinzufügen</a></p>
        {/if}
      </div>
    </section>
  </div>
  {/if}
</div>

<QuickCapture open={captureOpen} initialMode={captureMode} on:close={() => (captureOpen = false)} />

<style>
  .today {
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    gap: clamp(var(--space-5), 3vw, var(--space-6));
    max-width: 1180px;
    margin-inline: auto;
    transition: opacity var(--motion);
  }
  /* Even rhythm between sections — no mixed gaps. */
  .today > section,
  .today > .block,
  .today > .lower {
    margin: 0;
  }
  .page-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-4);
  }
  .head-actions {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex: none;
  }
  h1 {
    font-size: clamp(1.9rem, 3.4vw, 2.4rem);
    font-weight: 600;
    letter-spacing: -0.035em;
  }
  .date {
    margin-top: 2px;
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .focus-pill,
  .search-pill {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    min-height: 38px;
    padding: 0 var(--space-3);
    border: 1px solid transparent;
    border-radius: var(--radius-pill);
    background: var(--surface-soft);
    color: var(--ink-2);
    font-size: var(--text-sm);
    font-weight: 550;
  }
  .focus-pill {
    width: 38px;
    padding: 0;
    justify-content: center;
    flex: none;
  }
  .focus-pill:hover,
  .search-pill:hover {
    background: var(--surface-tint);
    color: var(--ink);
  }
  .focus-pill.active {
    background: var(--accent-soft);
    color: var(--accent-strong);
    border-color: var(--accent);
  }
  .search-pill {
    display: none;
    border-color: var(--rule);
    background: var(--surface);
  }
  kbd {
    padding: 1px 5px;
    border: 1px solid var(--rule);
    border-radius: 4px;
    font-family: var(--font-mono);
    font-size: 10px;
  }
  .backup-note {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-2);
    background: var(--warn-soft);
    color: var(--warn);
    font-size: var(--text-sm);
    text-decoration: none;
  }
  .backup-note {
    flex-wrap: wrap;
    row-gap: var(--space-1);
  }
  .backup-note > span:not(.dot):not(.backup-action) {
    flex: 1 1 240px;
    min-width: 0;
  }
  .backup-note .dot {
    flex: none;
    background: currentColor;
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
  .block {
    min-width: 0;
  }
  .section-title h2 {
    font-size: 1.0625rem;
    font-weight: 650;
    letter-spacing: -0.015em;
    margin-bottom: var(--space-2);
  }
  /* A = hero (dad), B = exam line (son) — one connected stack. */
  .hero-stack {
    display: flex;
    flex-direction: column;
  }
  /* Hero: typography on the canvas, one soft accent stroke. */
  .hero {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-5);
    min-height: 96px;
    padding: var(--space-4) var(--space-5);
    border-radius: var(--radius-soft) var(--radius-soft) 0 0;
    background: var(--surface);
    box-shadow: var(--shadow-1);
  }
  .hero-stack:not(:has(.exam-line)) .hero {
    border-radius: var(--radius-soft);
  }
  .hero::before {
    content: '';
    position: absolute;
    top: var(--space-3);
    bottom: var(--space-3);
    left: 0;
    width: 4px;
    border-radius: 0 var(--radius-pill) var(--radius-pill) 0;
    background: var(--accent);
  }
  .hero.overdue::before {
    background: var(--warn);
  }
  .hero-copy {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }
  .hero-kind {
    color: var(--ink-2);
    font-size: 0.8125rem;
    font-weight: 650;
  }
  .hero h2 {
    font-size: clamp(1.75rem, 3vw, 2.125rem);
    font-weight: 650;
    letter-spacing: -0.035em;
    line-height: 1.12;
    text-wrap: balance;
    overflow-wrap: anywhere;
  }
  .hero-meta {
    color: var(--ink-2);
    font-size: 0.8125rem;
  }
  .hero-meta strong {
    color: var(--ink);
    font-weight: 600;
  }
  .hero-meta strong.urgent {
    color: var(--warn);
  }
  .hero-actions {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex: none;
  }
  /* Timer: a calm strip with a subtle focus accent — like the hero above. */
  .focus-compact {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--space-4);
    width: 100%;
    min-height: 72px;
    padding: var(--space-3) var(--space-5);
    border-radius: var(--radius-soft);
    background: var(--surface-soft);
    color: var(--ink);
  }
  .focus-compact::before {
    content: '';
    position: absolute;
    top: var(--space-3);
    bottom: var(--space-3);
    left: 0;
    width: 3px;
    border-radius: 0 var(--radius-pill) var(--radius-pill) 0;
    background: var(--accent);
  }
  .focus-compact-copy { display: flex; flex: 1; min-width: 0; flex-direction: column; gap: 2px; }
  .focus-compact-copy strong { font-size: var(--text-sm); font-weight: 650; }
  .focus-compact-copy span { color: var(--ink-2); font-size: 0.8125rem; line-height: 1.3; }
  .focus-compact-clock {
    flex: none;
    padding: var(--space-1) var(--space-3);
    border-radius: var(--radius-2);
    background: var(--surface);
    color: var(--accent-strong);
    font-size: var(--text-xl);
    font-weight: 650;
    font-variant-numeric: tabular-nums;
  }
  .focus-compact-action {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: 40px;
    padding: 0 var(--space-3);
    border: 0;
    border-radius: var(--radius-2);
    background: var(--surface-tint);
    color: var(--accent-strong);
    font-size: var(--text-sm);
    font-weight: 600;
    transition: background var(--motion);
  }
  .focus-compact-action:hover { background: var(--accent-soft); }
  .focus-compact-track {
    position: absolute;
    right: var(--space-4);
    bottom: 10px;
    left: var(--space-4);
    height: 4px;
    border-radius: var(--radius-pill);
    overflow: hidden;
    background: var(--surface-tint);
  }
  .focus-compact-track span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--accent);
    transform-origin: left center;
    transition: transform 900ms linear;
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
    text-decoration-color: currentColor;
    text-decoration-thickness: 2px;
    text-underline-offset: 3px;
  }
  .pad {
    padding: var(--space-3);
  }
  /* Tone, not a border: the soft surface. */
  .soft-surface {
    background: var(--surface-soft);
    border-radius: var(--radius-soft);
  }
  .exam-line {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    min-height: 60px;
    padding: var(--space-3) var(--space-5);
    border-top: 1px solid var(--rule);
    border-radius: 0 0 var(--radius-soft) var(--radius-soft);
    background: var(--surface);
    box-shadow: var(--shadow-1);
    color: var(--ink);
    text-decoration: none;
    transition: background var(--motion);
  }
  .exam-line > :global(svg) {
    margin-left: auto;
    flex: none;
    color: var(--ink-3);
  }
  .exam-line:hover { background: var(--surface-tint); }
  .exam-line:hover > :global(svg) { color: var(--accent-strong); }
  .exam-kind {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex: none;
    color: var(--ink-2);
    font-size: 0.8125rem;
    font-weight: 650;
  }
  .exam-main {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }
  .exam-main strong {
    font-size: var(--text-sm);
    font-weight: 600;
  }
  .exam-meta {
    color: var(--ink-2);
    font-size: 0.8125rem;
  }
  .lesson-card {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-soft);
    background: var(--surface-soft);
    color: var(--ink);
    text-decoration: none;
  }
  .lesson-card:hover { background: var(--surface-tint); }
  .lesson-day {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    flex: none;
    border-radius: var(--radius-pill);
    background: var(--accent-soft);
    color: var(--accent-strong);
    font-size: 0.8125rem;
    font-weight: 600;
  }
  .lesson-main {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
    font-size: var(--text-sm);
  }
  .lesson-date {
    flex: none;
    font-size: 0.8125rem;
    font-weight: 550;
    color: var(--ink-2);
  }
  .lower {
    display: grid;
    gap: var(--space-5);
  }
  .notes-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: var(--space-3);
  }
  .link-list {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
  .link-row {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    min-height: 40px;
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-pill);
    /* Sits on a soft surface, so the pill needs the raised tone to read as a button. */
    background: var(--surface);
    box-shadow: var(--shadow-1);
    color: var(--ink);
    font-size: var(--text-sm);
    font-weight: 550;
    text-decoration: none;
    transition: background var(--motion), box-shadow var(--motion);
  }
  .link-row:hover {
    background: var(--surface-tint);
    box-shadow: var(--shadow-hover);
  }
  .link-icon {
    display: inline-flex;
    color: var(--link-color, var(--ink-2));
  }
  .small {
    font-size: 0.8125rem;
  }
  @media (max-width: 600px) {
    .hero {
      align-items: flex-start;
      flex-direction: column;
      padding: var(--space-3) var(--space-4);
    }
    .hero-actions {
      width: 100%;
    }
    .hero-actions .btn {
      flex: 1;
    }
    /* Stack label over content so the exam title gets the full width. */
    .exam-line {
      position: relative;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--space-1);
      padding: var(--space-3) var(--space-6) var(--space-3) var(--space-4);
    }
    .exam-line > :global(svg) {
      position: absolute;
      top: 50%;
      right: var(--space-4);
      transform: translateY(-50%);
    }
    .lesson-card {
      align-items: flex-start;
    }
  }
  @media (max-width: 480px) {
    .focus-compact { gap: var(--space-2); padding-inline: var(--space-3); }
    .focus-compact-clock { font-size: var(--text-lg); }
    .focus-compact-action { font-size: 0.8125rem; }
  }
  @media (min-width: 700px) {
    .search-pill {
      display: inline-flex;
    }
  }
  @container (min-width: 760px) {
    .lower {
      grid-template-columns: minmax(0, 1.5fr) minmax(220px, 1fr);
      align-items: start;
    }
  }
</style>
