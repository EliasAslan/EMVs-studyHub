<script>
  import { route } from '../router.js';
  import Icon from './Icon.svelte';

  export let onMore;
  export let expanded = false;

  const MAIN = ['today', 'homework', 'focus', 'exams'];

  $: isMore =
    expanded ||
    ['links', 'settings', 'calendar', 'modules', 'module', 'tokens', 'assistant', 'notes', 'note'].includes($route.name);
  $: index = expanded ? 4 : MAIN.includes($route.name) ? MAIN.indexOf($route.name) : 4;
</script>

<nav class="tabbar" aria-label="Mobile Navigation" style:--tab-index={index}>
  <span class="thumb" aria-hidden="true"></span>
  <a class="tab" class:active={!expanded && $route.name === 'today'} href="#/" aria-current={$route.name === 'today' ? 'page' : undefined}>
    <Icon name="today" size={20} />
    <span>Heute</span>
  </a>
  <a class="tab" class:active={!expanded && $route.name === 'homework'} href="#/homework" aria-current={$route.name === 'homework' ? 'page' : undefined}>
    <Icon name="checklist" size={20} />
    <span>Aufgaben</span>
  </a>
  <a class="tab" class:active={!expanded && $route.name === 'focus'} href="#/focus" aria-current={$route.name === 'focus' ? 'page' : undefined} title="Pomodoro-Timer">
    <Icon name="focus" size={20} />
    <span>Fokus</span>
  </a>
  <a class="tab" class:active={!expanded && $route.name === 'exams'} href="#/exams" aria-current={$route.name === 'exams' ? 'page' : undefined}>
    <Icon name="exams" size={20} />
    <span>Prüfungen</span>
  </a>
  <button
    class="tab"
    class:active={isMore}
    type="button"
    on:click={onMore}
    aria-expanded={expanded}
    aria-controls="app-sidebar"
  >
    <Icon name="more" size={20} />
    <span>Mehr</span>
  </button>
</nav>

<style>
  /* Floating glass bar (iOS / macOS): it hovers above the content and a
     capsule glides to the active tab. */
  .tabbar {
    position: fixed;
    right: 12px;
    bottom: calc(8px + env(safe-area-inset-bottom, 0px));
    left: 12px;
    z-index: 50;
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    height: var(--tabbar-h);
    padding: 5px;
    border: 0.5px solid var(--glass-edge);
    border-radius: 22px;
    background: var(--glass);
    backdrop-filter: saturate(1.8) blur(24px);
    -webkit-backdrop-filter: saturate(1.8) blur(24px);
    box-shadow: 0 8px 30px rgb(0 0 0 / 0.12), 0 1px 3px rgb(0 0 0 / 0.08);
  }
  .thumb {
    position: absolute;
    top: 5px;
    bottom: 5px;
    left: 5px;
    width: calc((100% - 10px) / 5);
    border-radius: 17px;
    background: color-mix(in srgb, var(--accent) 12%, transparent);
    transform: translateX(calc(var(--tab-index, 0) * 100%));
    transition: transform 420ms var(--ease-spring);
    pointer-events: none;
  }
  .tab {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    min-width: 0;
    border: 0;
    border-radius: 17px;
    background: transparent;
    color: var(--ink-2);
    font-size: 10.5px;
    font-weight: 600;
    text-decoration: none;
    -webkit-tap-highlight-color: transparent;
    transition: color var(--motion-quick);
  }
  .tab span {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tab.active {
    color: var(--accent-strong);
  }
  .tab:hover {
    color: var(--ink);
  }
  .tab.active:hover {
    color: var(--accent-strong);
  }
  .tab :global(svg) {
    transition: transform 420ms var(--ease-spring);
  }
  .tab:active :global(svg) {
    transform: scale(0.86);
  }
  .tab.active :global(svg) {
    transform: translateY(-1px) scale(1.06);
  }
  /* Classic: docked to the bottom edge, full width. */
  :global(:root[data-layout='classic']) .tabbar {
    right: 0;
    bottom: 0;
    left: 0;
    height: calc(var(--tabbar-h) + env(safe-area-inset-bottom, 0px));
    padding: 4px 4px env(safe-area-inset-bottom, 0px);
    border: 0;
    border-top: 0.5px solid var(--glass-edge);
    border-radius: 0;
    box-shadow: none;
  }
  @media (min-width: 900px) {
    .tabbar {
      display: none;
    }
  }
</style>
