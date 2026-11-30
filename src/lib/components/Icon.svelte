<script>
  export let name = 'dot';
  export let size = 18;
  export let stroke = 1.8;
  export let label = '';

  const paths = {
    today: 'M4 11.2 12 4l8 7.2M6 9.5V20h12V9.5M10 20v-6h4v6',
    homework: 'M9 6h11M9 12h11M9 18h7M4.5 6.5l1.2 1.2 2.3-2.7M4.5 12.5l1.2 1.2 2.3-2.7M4.5 18.5l1.2 1.2 2.3-2.7',
    modules: 'M12 3 3 7.5 12 12l9-4.5L12 3ZM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5',
    notes: 'M6 3h9l4 4v14H6V3Zm8 0v5h5M9 13h6M9 17h4',
    exams: 'M9 4h6v2H9V4Zm-4 2v14h14V6M9 13l2 2 4-4',
    calendar: 'M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1ZM8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01',
    links: 'M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1',
    teams: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    onenote: 'M6 3h13v18H6V3Zm3 0v18M12 8h4M12 12h4',
    website: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9S9.5 5.5 12 3Z',
    focus: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm0-12v5l3 2M9 2h6M12 2v3M18 6l2-2',
    settings: 'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM19.4 13.6l1.7 1.3-2 3.5-2.1-.8a7.5 7.5 0 0 1-1.8 1l-.4 2.2h-4l-.4-2.2a7.5 7.5 0 0 1-1.8-1l-2.1.8-2-3.5 1.7-1.3a7.6 7.6 0 0 1 0-1.9l-1.7-1.3 2-3.5 2.1.8a7.5 7.5 0 0 1 1.8-1l.4-2.2h4l.4 2.2a7.5 7.5 0 0 1 1.8 1l2.1-.8 2 3.5-1.7 1.3a7.6 7.6 0 0 1 0 1.9Z',
    more: 'M5 12h.01M12 12h.01M19 12h.01',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm10 2-4.35-4.35',
    check: 'm4 12 5 5L20 6',
    x: 'M6 6l12 12M18 6 6 18',
    trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6',
    edit: 'M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4',
    chevronRight: 'm9 5 7 7-7 7',
    chevronLeft: 'm15 5-7 7 7 7',
    chevronDown: 'm5 9 7 7 7-7',
    arrowLeft: 'M20 12H4m6-6-6 6 6 6',
    photo: 'M4 5h16v14H4V5Zm0 11 4.5-4.5 3 3L15 10l5 5M15 9h.01',
    file: 'M6 3h9l4 4v14H6V3Zm8 0v5h5',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v5l3 2',
    menu: 'M4 7h16M4 12h16M4 17h16',
    sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm6 10 .8 2.2L21 16l-2.2.8L18 19l-.8-2.2L15 16l2.2-.8L18 13Z',
    expand: 'M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5',
    compress: 'M3 8h5V3M21 8h-5V3M16 21v-5h5M8 21v-5H3',
    send: 'M4 12l16-8-6 16-2.5-6.5L4 12Z',
    stop: 'M7 7h10v10H7z',
    repeat: 'M17 2l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3',
    youtube: 'M21 8.5c-.2-1-1-1.9-2-2.2C17.2 5.6 12 5.6 12 5.6s-5.2 0-7 .7c-1 .3-1.8 1.2-2 2.2C2.5 10.3 2.5 12 2.5 12s0 1.7.5 3.5c.2 1 1 1.9 2 2.2 1.8.7 7 .7 7 .7s5.2 0 7-.7c1-.3 1.8-1.2 2-2.2.5-1.8.5-3.5.5-3.5s0-1.7-.5-3.5ZM10 15.2V8.8l5.7 3.2L10 15.2Z',
    help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-.2-11.2a2 2 0 0 1 4 .2c0 1.4-2.4 1.9-2.4 3.5M12 17h.01',
    /* A sheet with one line marked: "only the essentials". */
    essentials: 'M5 4h14v16H5V4Zm3 5h8M8 12h8M8 16h4',
    /* Clipboard with checkmarks: clearer than the old homework lines. */
    checklist: 'M9 4h6v2H9V4ZM7 4H5v16h14V4h-2M9 12l1.6 1.6L14 10M9 17l1.6 1.6L14 15',
    keyboard: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm2 4h2m2 0h2m2 0h2m2 0h2M6 13h12M6 16h3m2 0h7',
    /* macOS "sidebar.left": window with a left pane. */
    sidebar: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm4 0v16M5.5 8h1.5M5.5 11h1.5',
    dot: 'M12 12h.01',
  };
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width={stroke}
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden={label ? undefined : 'true'}
  role={label ? 'img' : undefined}
  aria-label={label || undefined}
  focusable="false"
>
  <path d={paths[name] || paths.dot} />
</svg>
