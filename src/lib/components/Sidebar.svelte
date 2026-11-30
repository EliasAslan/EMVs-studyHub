<script>
  import { onMount, tick } from 'svelte';
  import { appState, openHomework, updateSettings } from '../stores/app.js';
  import { aiReady } from '../stores/ai.js';
  import { openPalette } from '../stores/ui.js';
  import { route, navigate, modulePath } from '../router.js';
  import { persistedStore } from '../stores/viewPrefs.js';
  import { todayKey } from '../data/dates.js';
  import Icon from './Icon.svelte';
  import { hint } from '../actions/hint.js';

  /** Drawer visibility on small screens. Ignored on desktop. */
  export let open = false;
  /** Called when a drawer link is used or the close button is pressed. */
  export let onClose = null;

  const modulePrefs = persistedStore('studyhub_sidebar_modules', { collapsed: false });

  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || '');
  const searchKey = isMac ? '⌥K' : 'Alt K';

  let navEl;
  let lastModuleId = null;
  let indicator = { y: 0, h: 0, visible: false };
  let indicatorReady = false;
  let isDesktop = typeof window === 'undefined' ? true : window.matchMedia('(min-width: 900px)').matches;

  onMount(() => {
    const mq = window.matchMedia('(min-width: 900px)');
    isDesktop = mq.matches;
    const onChange = (event) => (isDesktop = event.matches);
    mq.addEventListener('change', onChange);

    // The selection pill follows layout changes (fonts, collapsing groups).
    const ro = new ResizeObserver(() => measureIndicator());
    if (navEl) ro.observe(navEl);
    // First placement without animation, then let it glide.
    measureIndicator().then(() => requestAnimationFrame(() => (indicatorReady = true)));
    return () => {
      mq.removeEventListener('change', onChange);
      ro.disconnect();
    };
  });

  $: modules = $appState.modules || [];
  $: programs = $appState.programs || [];
  $: currentProgramId = $appState.settings.currentProgramId || programs[0]?.id;
  $: collapsed = !!$appState.settings.navCollapsed;
  // The rail only exists on desktop; the mobile drawer always shows full labels.
  $: compact = collapsed && isDesktop;
  $: modulesCollapsed = !!$modulePrefs.collapsed;
  $: openCount = $openHomework.length;
  $: today = todayKey(new Date());
  $: dueNow = $openHomework.filter((h) => h.dueDate && h.dueDate <= today).length;
  $: examCount = ($appState.exams || []).filter((e) => e.date && e.date >= today).length;
  $: noteCount = ($appState.notes || []).length;
  $: currentProgram = programs.find((p) => p.id === currentProgramId) || programs[0] || null;
  $: programIndex = Math.max(0, programs.findIndex((p) => p.id === currentProgramId));
  $: programModules = modules
    .filter((m) => m.programId === currentProgramId)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  $: activeModuleId = $route.name === 'module' ? $route.id : null;
  $: name = $route.name;

  // macOS Reminders-style smart lists: the four places used every day.
  $: tiles = [
    { key: 'today', href: '#/', label: 'Heute', icon: 'today', color: 'var(--sys-blue)', count: dueNow, active: name === 'today' },
    { key: 'homework', href: '#/homework', label: 'Aufgaben', full: 'Hausaufgaben', icon: 'homework', color: 'var(--sys-orange)', count: openCount, active: name === 'homework' },
    { key: 'exams', href: '#/exams', label: 'Prüfungen', icon: 'exams', color: 'var(--sys-red)', count: examCount, active: name === 'exams' },
    { key: 'notes', href: '#/notes', label: 'Notizen', icon: 'notes', color: 'var(--sys-gray)', count: noteCount, active: name === 'notes' || name === 'note' },
  ];

  // Opening a module from search/Today should bring its program into view.
  $: if (activeModuleId && activeModuleId !== lastModuleId) {
    lastModuleId = activeModuleId;
    const active = modules.find((m) => m.id === activeModuleId);
    if (active && active.programId && active.programId !== currentProgramId) {
      updateSettings({ currentProgramId: active.programId });
    }
  }

  // Re-place the selection pill whenever the list or the route changes.
  $: $route.path, programModules, modulesCollapsed, compact, $aiReady, navEl && measureIndicator();

  async function measureIndicator() {
    await tick();
    const active = navEl?.querySelector('.nav-link.active');
    if (!active) {
      indicator = { ...indicator, visible: false };
      return;
    }
    indicator = { y: active.offsetTop, h: active.offsetHeight, visible: true };
    active.scrollIntoView({ block: 'nearest' });
  }

  function toggleCollapsed() {
    updateSettings({ navCollapsed: !collapsed });
  }

  function toggleModules() {
    modulePrefs.update((prefs) => ({ ...prefs, collapsed: !prefs.collapsed }));
  }

  function selectProgram(programId) {
    if (programId === currentProgramId) return;
    updateSettings({ currentProgramId: programId });
    if ($route.name === 'module') navigate('/modules');
  }

  function cycleProgram() {
    if (programs.length < 2) return;
    const next = programs[(programIndex + 1) % programs.length];
    selectProgram(next.id);
  }

  function moduleTitle(mod) {
    return [mod.code, mod.title].filter(Boolean).join(' ');
  }

  function search() {
    if (!isDesktop) onClose?.();
    openPalette();
  }

  // Close the mobile drawer after a navigation link, including links to the
  // page that is already open (no hashchange fires in that case).
  function closeDrawerOnNavigation(node) {
    const handler = (event) => {
      if (isDesktop) return;
      if (event.target instanceof Element && event.target.closest('a')) onClose?.();
    };
    node.addEventListener('click', handler);
    return {
      destroy() {
        node.removeEventListener('click', handler);
      },
    };
  }
</script>

<aside
  class="sidebar"
  class:collapsed={compact}
  class:open
  aria-label="Hauptnavigation"
  id="app-sidebar"
  role={open && !isDesktop ? 'dialog' : undefined}
  aria-modal={open && !isDesktop ? 'true' : undefined}
>
  <div class="brand-row">
    <a class="brand" href="#/" aria-label={compact ? 'Study Hub' : undefined} on:click={() => !isDesktop && onClose?.()}>
      <span class="brand-mark" aria-hidden="true">S</span>
      {#if !compact}<span class="brand-word">Study Hub</span>{/if}
    </a>
    {#if isDesktop}
      <button
        class="collapse"
        type="button"
        on:click={toggleCollapsed}
        aria-label={compact ? 'Sidebar ausklappen' : 'Sidebar einklappen'}
        use:hint={{ text: compact ? 'Sidebar ausklappen' : 'Sidebar einklappen' }}
      >
        <Icon name="sidebar" size={18} />
      </button>
    {:else}
      <button class="collapse" type="button" on:click={() => onClose?.()} aria-label="Navigation schliessen" title="Schliessen">
        <Icon name="x" size={18} />
      </button>
    {/if}
  </div>

  <!-- Zen: the address bar lives at the top of the sidebar. -->
  <button
    class="search"
    type="button"
    on:click={search}
    aria-label={compact ? 'Suchen' : undefined}
    aria-keyshortcuts="Alt+K"
    use:hint={compact ? { text: 'Suchen', shortcut: searchKey } : undefined}
  >
    <Icon name="search" size={15} />
    {#if !compact}
      <span class="search-text">Suchen oder springen</span>
      <kbd>{searchKey}</kbd>
    {/if}
  </button>

  <div class="tiles" use:closeDrawerOnNavigation>
    {#each tiles as tile (tile.key)}
      <a
        class="tile"
        class:active={tile.active}
        href={tile.href}
        style:--tile={tile.color}
        aria-current={tile.active ? 'page' : undefined}
        aria-label={compact ? `${tile.full || tile.label}${tile.count ? `, ${tile.count}` : ''}` : undefined}
        use:hint={compact ? { text: tile.full || tile.label } : undefined}
      >
        <span class="tile-icon" aria-hidden="true"><Icon name={tile.icon} size={compact ? 17 : 15} stroke={2} /></span>
        {#if compact}
          {#if tile.count && !tile.active}<span class="tile-dot" aria-hidden="true"></span>{/if}
        {:else}
          <span class="tile-count" aria-hidden={tile.count ? undefined : 'true'}>{tile.count || ''}</span>
          <span class="tile-label">{tile.full || tile.label}</span>
        {/if}
      </a>
    {/each}
  </div>

  <nav class="nav-scroll" bind:this={navEl} aria-label="Seiten" use:closeDrawerOnNavigation>
    <span
      class="indicator"
      class:visible={indicator.visible}
      class:ready={indicatorReady}
      style:--y={`${indicator.y}px`}
      style:--h={`${indicator.h}px`}
      aria-hidden="true"
    ></span>

    {#if !compact}
      <button class="section-head" type="button" aria-expanded={!modulesCollapsed} on:click={toggleModules}>
        <span class="section-name">{currentProgram?.name || 'Module'}</span>
        <span class="section-sub">Module</span>
        <span class="section-chevron" class:closed={modulesCollapsed}><Icon name="chevronDown" size={13} stroke={2.2} /></span>
      </button>
    {/if}

    <div class="group" class:closed={modulesCollapsed && !compact} on:transitionend={measureIndicator}>
      <div class="group-inner" inert={modulesCollapsed && !compact}>
        {#each programModules as mod (mod.id)}
          <a
            class="nav-link module-link"
            class:active={$route.name === 'module' && $route.id === mod.id}
            href="#{modulePath(mod.id)}"
            aria-current={$route.name === 'module' && $route.id === mod.id ? 'page' : undefined}
            use:hint={compact ? { text: moduleTitle(mod) } : undefined}
          >
            {#if compact}
              <span class="rail-code">{mod.code || mod.title?.slice(0, 2)}</span>
            {:else}
              <span class="mod-dot" style:--dot={mod.accent || currentProgram?.accent} aria-hidden="true"></span>
              <span class="module-title">{mod.title || mod.code}</span>
              {#if mod.code && mod.title}<span class="module-code">{mod.code}</span>{/if}
            {/if}
          </a>
        {/each}

        {#if programModules.length === 0}
          <a class="nav-link quiet" href="#/modules" use:hint={compact ? { text: 'Modul erstellen' } : undefined}>
            <Icon name="plus" size={16} />
            {#if !compact}<span>Modul erstellen</span>{/if}
          </a>
        {:else}
          <a
            class="nav-link quiet"
            class:active={$route.name === 'modules'}
            href="#/modules"
            aria-label={compact ? 'Alle Module' : undefined}
            aria-current={$route.name === 'modules' ? 'page' : undefined}
            use:hint={compact ? { text: 'Alle Module' } : undefined}
          >
            <Icon name="modules" size={16} />
            {#if !compact}<span>Alle Module</span>{/if}
          </a>
        {/if}
      </div>
    </div>

    {#if !compact}<p class="section-label">Werkzeuge</p>{:else}<span class="rail-rule" aria-hidden="true"></span>{/if}
    <a class="nav-link" class:active={name === 'calendar'} href="#/calendar" aria-current={name === 'calendar' ? 'page' : undefined} use:hint={compact ? { text: 'Kalender' } : undefined}>
      <Icon name="calendar" size={17} />
      {#if !compact}<span>Kalender</span>{/if}
    </a>
    <a class="nav-link" class:active={name === 'focus'} href="#/focus" aria-current={name === 'focus' ? 'page' : undefined} use:hint={compact ? { text: 'Fokus' } : undefined}>
      <Icon name="focus" size={17} />
      {#if !compact}<span>Fokus</span>{/if}
    </a>
    <a class="nav-link" class:active={name === 'links'} href="#/links" aria-current={name === 'links' ? 'page' : undefined} use:hint={compact ? { text: 'Links' } : undefined}>
      <Icon name="links" size={17} />
      {#if !compact}<span>Links</span>{/if}
    </a>
    {#if $aiReady}
      <a class="nav-link" class:active={name === 'assistant'} href="#/assistant" aria-current={name === 'assistant' ? 'page' : undefined} use:hint={compact ? { text: 'Assistent' } : undefined}>
        <Icon name="sparkle" size={17} />
        {#if !compact}<span>Assistent</span>{/if}
      </a>
    {/if}
  </nav>

  <!-- Zen: spaces live at the bottom; settings sit beside them. -->
  <div class="dock" use:closeDrawerOnNavigation>
    <a
      class="dock-btn settings-link"
      class:active={name === 'settings'}
      href="#/settings"
      aria-label="Einstellungen"
      aria-current={name === 'settings' ? 'page' : undefined}
      use:hint={{ text: 'Einstellungen' }}
    >
      <Icon name="settings" size={17} />
    </a>

    {#if programs.length > 1}
      {#if compact}
        <button
          class="dock-btn program-rail"
          type="button"
          on:click={cycleProgram}
          style:--dot={currentProgram?.accent}
          aria-label={`Programm wechseln, aktuell ${currentProgram?.name || '—'}`}
          use:hint={{ text: `${currentProgram?.name || '—'} — wechseln` }}
        >
          <span class="space-dot" aria-hidden="true"></span>
        </button>
      {:else}
        <div
          class="spaces"
          role="group"
          aria-label="Programm wählen"
          style:--seg-index={programIndex}
          style:--seg-count={programs.length}
        >
          {#each programs as program (program.id)}
            <button
              class="program-option"
              class:active={program.id === currentProgramId}
              type="button"
              aria-pressed={program.id === currentProgramId}
              style:--dot={program.accent}
              on:click={() => selectProgram(program.id)}
            >
              <span class="space-dot" aria-hidden="true"></span>
              <span>{program.name}</span>
            </button>
          {/each}
        </div>
      {/if}
    {/if}
  </div>
</aside>

<style>
  .sidebar {
    --row-h: 32px;
    position: fixed;
    inset: 0 auto 0 0;
    z-index: 80;
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: min(var(--sidebar-w), 86vw);
    height: 100dvh;
    padding: 12px 10px calc(10px + env(safe-area-inset-bottom, 0px));
    overflow: hidden;
    background: var(--chrome-tint);
    color: var(--chrome-ink);
    box-shadow: var(--shadow-3);
    border-radius: 0 16px 16px 0;
    transform: translateX(-104%);
    visibility: hidden;
    transition:
      transform var(--motion-smooth),
      width var(--motion-smooth),
      background-color 600ms var(--ease-out),
      visibility 0s linear 320ms;
  }
  .sidebar.open {
    transform: translateX(0);
    visibility: visible;
    transition:
      transform var(--motion-smooth),
      width var(--motion-smooth),
      background-color 600ms var(--ease-out),
      visibility 0s;
  }

  /* ---------- brand + window controls ---------- */
  .brand-row {
    display: flex;
    align-items: center;
    gap: 4px;
    flex: none;
    min-height: 32px;
    padding-left: 4px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 9px;
    flex: 1;
    min-width: 0;
    padding: 4px;
    border-radius: 8px;
    color: var(--ink);
    text-decoration: none;
  }
  .brand:hover {
    color: var(--ink);
  }
  .brand-word {
    font-family: var(--font-display);
    font-size: 0.9375rem;
    font-weight: 650;
    letter-spacing: -0.015em;
    white-space: nowrap;
  }
  .brand-mark {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    flex: none;
    border-radius: 6px;
    background: linear-gradient(160deg, color-mix(in srgb, var(--accent) 82%, white), var(--accent));
    box-shadow: inset 0 0 0 0.5px rgb(255 255 255 / 0.25), 0 1px 2px rgb(0 0 0 / 0.18);
    color: var(--accent-ink);
    font-size: 0.6875rem;
    font-weight: 800;
    transition: transform var(--motion-smooth);
  }
  .brand:hover .brand-mark {
    transform: rotate(-6deg) scale(1.06);
  }
  .collapse {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    flex: none;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--ink-2);
    transition: background var(--motion-quick), color var(--motion-quick);
  }
  .collapse:hover {
    background: var(--chrome-hover);
    color: var(--ink);
  }
  .collapse:active {
    background: var(--chrome-active);
  }

  /* ---------- search (Zen address bar) ---------- */
  .search {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: none;
    width: 100%;
    height: 34px;
    padding: 0 8px 0 10px;
    border: 0;
    border-radius: 10px;
    background: color-mix(in srgb, var(--frame) 62%, transparent);
    box-shadow: inset 0 0 0 0.5px var(--frame-edge);
    color: var(--ink-2);
    font-size: 0.8125rem;
    text-align: left;
    transition: background var(--motion-quick), box-shadow var(--motion-quick), transform 80ms var(--ease-out);
  }
  .search:hover {
    background: var(--frame);
    box-shadow: inset 0 0 0 0.5px var(--frame-edge), 0 1px 3px rgb(0 0 0 / 0.06);
    color: var(--ink);
  }
  .search:active {
    transform: scale(0.985);
  }
  .search-text {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .search kbd {
    padding: 1px 5px;
    border-radius: 5px;
    background: var(--chrome-hover);
    color: var(--ink-2);
    font-family: var(--font-ui);
    font-size: 0.6875rem;
    font-weight: 550;
  }

  /* ---------- smart-list tiles (macOS Reminders) ---------- */
  .tiles {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
    flex: none;
  }
  .tile {
    position: relative;
    display: grid;
    grid-template-columns: auto 1fr;
    grid-template-rows: auto auto;
    align-items: center;
    row-gap: 6px;
    min-width: 0;
    padding: 8px 9px 7px;
    border-radius: 11px;
    background: color-mix(in srgb, var(--frame) 55%, transparent);
    box-shadow: inset 0 0 0 0.5px var(--frame-edge);
    color: var(--ink);
    text-decoration: none;
    transition:
      background var(--motion-quick),
      box-shadow var(--motion-quick),
      transform 120ms var(--ease-out);
  }
  .tile:hover {
    background: color-mix(in srgb, var(--frame) 85%, transparent);
    color: var(--ink);
  }
  .tile:active {
    transform: scale(0.965);
  }
  /* Selected tile: lifted and washed with its own colour (light and dark). */
  .tile.active {
    background: color-mix(in srgb, var(--tile) 12%, var(--frame));
    box-shadow:
      inset 0 0 0 1px color-mix(in srgb, var(--tile) 55%, transparent),
      0 1px 2px rgb(0 0 0 / 0.08),
      0 4px 12px color-mix(in srgb, var(--tile) 14%, transparent);
  }
  :global([data-theme='dark']) .tile.active {
    background: color-mix(in srgb, var(--tile) 20%, var(--surface-tint));
  }
  .tile-icon {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: var(--tile);
    color: #fff;
    box-shadow: inset 0 -1px 0 rgb(0 0 0 / 0.12);
    transition: transform var(--motion-smooth);
  }
  .tile.active .tile-icon {
    transform: scale(1.08);
  }
  .tile-count {
    justify-self: end;
    font-family: var(--font-display);
    font-size: 1.125rem;
    font-weight: 700;
    line-height: 1;
    font-variant-numeric: tabular-nums;
    color: var(--ink);
  }
  .tile-label {
    grid-column: 1 / -1;
    overflow: hidden;
    color: var(--ink-2);
    font-size: 0.75rem;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tile.active .tile-label {
    color: var(--ink);
  }

  /* ---------- list ---------- */
  .nav-scroll {
    position: relative;
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: 1px;
    min-height: 0;
    margin: 0 -4px;
    padding: 2px 4px 8px;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    mask-image: linear-gradient(to bottom, transparent 0, #000 6px, #000 calc(100% - 14px), transparent 100%);
  }
  .nav-scroll::-webkit-scrollbar {
    display: none;
  }
  /* Zen-style selection: one raised pill that glides to the active row. */
  .indicator {
    position: absolute;
    top: 0;
    right: 4px;
    left: 4px;
    z-index: 0;
    height: var(--h);
    border-radius: 8px;
    background: var(--frame);
    box-shadow: 0 0 0 0.5px var(--frame-edge), 0 1px 2px rgb(0 0 0 / 0.07);
    opacity: 0;
    transform: translateY(var(--y)) scale(0.96);
    pointer-events: none;
  }
  .indicator.visible {
    opacity: 1;
    transform: translateY(var(--y));
  }
  .indicator.ready {
    transition:
      transform var(--motion-smooth),
      height var(--motion-smooth),
      opacity 200ms var(--ease-out);
  }
  .nav-link {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 10px;
    flex: none;
    width: 100%;
    min-height: var(--row-h);
    padding: 0 9px;
    border-radius: 8px;
    color: var(--chrome-ink);
    font-size: 0.8125rem;
    font-weight: 500;
    line-height: 1.2;
    text-decoration: none;
    transition: background var(--motion-quick), color var(--motion-quick);
  }
  .nav-link :global(svg) {
    flex: none;
    color: var(--ink-2);
    transition: color var(--motion-quick), transform var(--motion-smooth);
  }
  .nav-link:hover {
    background: var(--chrome-hover);
    color: var(--ink);
  }
  .nav-link:active :global(svg) {
    transform: scale(0.9);
  }
  .nav-link.active {
    background: transparent;
    color: var(--ink);
    font-weight: 600;
  }
  .nav-link.active :global(svg) {
    color: var(--accent-strong);
  }
  .quiet {
    color: var(--ink-2);
  }

  .section-head {
    display: flex;
    align-items: baseline;
    gap: 6px;
    width: 100%;
    margin-top: 4px;
    padding: 6px 9px 4px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--ink-2);
    text-align: left;
  }
  .section-name {
    color: var(--ink);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.01em;
  }
  .section-sub,
  .section-label {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--ink-2);
  }
  .section-label {
    margin: 12px 9px 4px;
  }
  /* Finder: the disclosure chevron only shows on hover/focus. */
  .section-chevron {
    display: grid;
    place-items: center;
    align-self: center;
    margin-left: auto;
    opacity: 0;
    transition: opacity var(--motion-quick), transform var(--motion-smooth);
  }
  .section-chevron.closed {
    transform: rotate(-90deg);
  }
  .section-head:hover .section-chevron,
  .section-head:focus-visible .section-chevron,
  .section-chevron.closed {
    opacity: 1;
  }
  .group {
    display: grid;
    grid-template-rows: 1fr;
    transition: grid-template-rows var(--motion-smooth);
  }
  .group.closed {
    grid-template-rows: 0fr;
  }
  .group-inner {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-height: 0;
    overflow: hidden;
    transition: opacity var(--motion-smooth);
  }
  .group.closed .group-inner {
    opacity: 0;
  }
  .module-link {
    gap: 9px;
  }
  .mod-dot {
    width: 8px;
    height: 8px;
    flex: none;
    margin-inline: 4px;
    border-radius: 50%;
    background: var(--dot, var(--accent));
    box-shadow: inset 0 0 0 0.5px rgb(0 0 0 / 0.15);
    transition: transform var(--motion-smooth), box-shadow var(--motion-smooth);
  }
  .nav-link.active .mod-dot {
    transform: scale(1.15);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--dot, var(--accent)) 20%, transparent);
  }
  .module-title {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .module-code {
    flex: none;
    color: var(--ink-2);
    font-size: 0.6875rem;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
  }
  .rail-code {
    font-size: 0.6875rem;
    font-weight: 650;
    letter-spacing: 0.01em;
    color: var(--ink-2);
  }
  .nav-link.active .rail-code {
    color: var(--accent-strong);
  }
  .rail-rule {
    display: block;
    width: 22px;
    height: 1px;
    margin: 8px auto;
    background: var(--frame-edge);
  }

  /* ---------- dock: settings + spaces ---------- */
  .dock {
    display: flex;
    align-items: center;
    gap: 6px;
    flex: none;
    padding-top: 8px;
    border-top: 0.5px solid var(--frame-edge);
  }
  .dock-btn {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    flex: none;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--ink-2);
    transition: background var(--motion-quick), color var(--motion-quick);
  }
  .dock-btn:hover {
    background: var(--chrome-hover);
    color: var(--ink);
  }
  .dock-btn.active {
    background: var(--frame);
    box-shadow: 0 0 0 0.5px var(--frame-edge), 0 1px 2px rgb(0 0 0 / 0.07);
    color: var(--accent-strong);
  }
  .dock-btn :global(svg) {
    transition: transform 500ms var(--ease-spring);
  }
  .settings-link:hover :global(svg) {
    transform: rotate(60deg);
  }
  .spaces {
    position: relative;
    display: flex;
    flex: 1;
    min-width: 0;
    padding: 2px;
    border-radius: 9px;
    background: var(--chrome-hover);
  }
  /* Sliding thumb, like a macOS segmented control. */
  .spaces::before {
    content: '';
    position: absolute;
    top: 2px;
    bottom: 2px;
    left: 2px;
    width: calc((100% - 4px) / var(--seg-count, 2));
    border-radius: 7px;
    background: var(--frame);
    box-shadow: 0 0 0 0.5px var(--frame-edge), 0 1px 3px rgb(0 0 0 / 0.1);
    transform: translateX(calc(var(--seg-index, 0) * 100%));
    transition: transform var(--motion-smooth);
    pointer-events: none;
  }
  .program-option {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    flex: 1;
    min-width: 0;
    height: 28px;
    padding: 0 6px;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: var(--ink-2);
    font-size: 0.75rem;
    font-weight: 600;
    white-space: nowrap;
    transition: color var(--motion-quick);
  }
  .program-option:hover,
  .program-option.active {
    color: var(--ink);
  }
  .space-dot {
    width: 7px;
    height: 7px;
    flex: none;
    border-radius: 50%;
    background: var(--dot, var(--accent));
    transition: transform var(--motion-smooth), box-shadow var(--motion-smooth);
  }
  .program-option.active .space-dot,
  .program-rail .space-dot {
    transform: scale(1.2);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--dot) 22%, transparent);
  }

  /* ---------- collapsed rail ---------- */
  .sidebar.collapsed {
    width: var(--sidebar-w-collapsed);
    align-items: center;
    padding-inline: 8px;
  }
  .sidebar.collapsed .brand-row {
    flex-direction: column;
    gap: 8px;
    padding: 0;
  }
  .sidebar.collapsed .brand {
    flex: none;
    padding: 4px;
  }
  .sidebar.collapsed .search {
    justify-content: center;
    width: 40px;
    padding: 0;
  }
  .sidebar.collapsed .tiles {
    grid-template-columns: 1fr;
    gap: 4px;
  }
  .sidebar.collapsed .tile {
    display: grid;
    grid-template-columns: 1fr;
    grid-template-rows: 1fr;
    place-items: center;
    width: 40px;
    height: 40px;
    padding: 0;
    background: transparent;
    box-shadow: none;
  }
  .sidebar.collapsed .tile:hover {
    background: var(--chrome-hover);
  }
  /* Rail: no card, just a soft pill behind the coloured icon. */
  .sidebar.collapsed .tile.active {
    background: color-mix(in srgb, var(--tile) 16%, transparent);
    box-shadow: none;
  }
  :global([data-theme='dark']) .sidebar.collapsed .tile.active {
    background: color-mix(in srgb, var(--tile) 24%, transparent);
  }
  .sidebar.collapsed .tile-icon {
    width: 28px;
    height: 28px;
  }
  .tile-dot {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--tile);
    box-shadow: 0 0 0 2px var(--chrome-tint);
  }
  .sidebar.collapsed .nav-scroll {
    align-items: center;
    width: 100%;
  }
  .sidebar.collapsed .indicator {
    right: auto;
    left: 50%;
    width: 40px;
    margin-left: -20px;
  }
  .sidebar.collapsed .nav-link {
    justify-content: center;
    gap: 0;
    width: 40px;
    min-height: 36px;
    padding: 0;
  }
  .sidebar.collapsed .dock {
    flex-direction: column-reverse;
    gap: 4px;
  }

  /* ---------- classic layout ---------- */
  :global(:root[data-layout='classic']) .sidebar {
    background: var(--surface);
    border-right: 1px solid var(--rule);
  }
  :global(:root[data-layout='classic']) .search {
    background: var(--surface-2);
  }
  :global(:root[data-layout='classic']) .sidebar:not(.collapsed) .tiles {
    grid-template-columns: 1fr;
    gap: 1px;
  }
  :global(:root[data-layout='classic']) .sidebar:not(.collapsed) .tile {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: var(--row-h);
    padding: 0 9px;
    border-radius: 8px;
    background: transparent;
    box-shadow: none;
  }
  :global(:root[data-layout='classic']) .sidebar:not(.collapsed) .tile:hover {
    background: var(--surface-2);
  }
  :global(:root[data-layout='classic']) .sidebar:not(.collapsed) .tile.active {
    background: var(--accent-soft);
    box-shadow: none;
  }
  :global(:root[data-layout='classic']) .sidebar:not(.collapsed) .tile-icon {
    width: 20px;
    height: 20px;
  }
  :global(:root[data-layout='classic']) .sidebar:not(.collapsed) .tile-label {
    order: 1;
    flex: 1;
    color: var(--chrome-ink);
    font-size: 0.8125rem;
    font-weight: 500;
  }
  :global(:root[data-layout='classic']) .sidebar:not(.collapsed) .tile.active .tile-label {
    color: var(--ink);
    font-weight: 600;
  }
  :global(:root[data-layout='classic']) .sidebar:not(.collapsed) .tile-count {
    order: 2;
    min-width: 20px;
    padding: 1px 6px;
    border-radius: 999px;
    background: var(--surface-2);
    color: var(--ink-2);
    font-family: var(--font-ui);
    font-size: 0.6875rem;
    font-weight: 600;
    text-align: center;
  }
  :global(:root[data-layout='classic']) .sidebar:not(.collapsed) .tile-count:empty {
    display: none;
  }
  :global(:root[data-layout='classic']) .indicator {
    background: var(--accent-soft);
    box-shadow: none;
  }

  @media (min-width: 900px) {
    .sidebar {
      background: transparent;
      z-index: 40;
      width: var(--sidebar-w);
      padding-top: 14px;
      border-radius: 0;
      box-shadow: none;
      transform: none;
      visibility: visible;
    }
    .sidebar.collapsed {
      width: var(--sidebar-w-collapsed);
    }
  }
  @media (pointer: coarse) {
    .sidebar {
      --row-h: 44px;
    }
    .collapse,
    .dock-btn {
      width: 44px;
      height: 44px;
    }
    .search {
      height: 44px;
    }
    .program-option {
      height: 40px;
    }
    .section-chevron {
      opacity: 1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .sidebar,
    .indicator.ready,
    .group,
    .group-inner {
      transition: none;
    }
  }
</style>
