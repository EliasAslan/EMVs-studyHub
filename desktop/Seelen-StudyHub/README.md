# Study Hub companion for Seelen UI

A quiet companion at the edge of the Windows desktop, inspired by the Dynamic
Island but with Study Hub's own look: a short status bar at rest, a pill when
you come near, a glance on hover, and a small app on click. It sits at the top, bottom, left
or right edge, or wherever the user drags it.
Users set it up from inside Study Hub (**Einstellungen › Desktop-Widget**),
which offers the install file, a live preview for every edge and a guide.

## Code layout

| File | What it does |
| --- | --- |
| `src/state.js` | The state machine. Pure: event in, state out. |
| `src/placement.js` | Edge, monitor and free position → window rect. Pure. |
| `src/content.js` | Snapshot checks, date words, the pill's priorities. Pure. |
| `src/link.js` | Live link to Study Hub through the bridge frame; timer helpers, reconnect back-off, silence watchdog. Mostly pure. |
| `src/foreground.js` | Seelen's foreground events → fullscreen here, real window switch, maximised; the layer rule. Pure. |
| `index.js` | Glue: DOM, timers, Seelen window, monitors, drag, data in and out. |
| `index.css` | Look and motion. Sizes come from `index.js` as CSS variables. |

The pure modules are tested in `tests/widgetCompanion.test.js` (state machine
with 5000 random events, every edge, monitor fallback, DPI, drag round trip,
pill priorities, the tick link) and `tests/widgetReliability.test.js`
(fullscreen and focus events, drag from an open panel, mixed DPI, reconnect,
bridge session rules). What only a real Seelen install can show is in
[`VERIFY.md`](VERIFY.md).

## States and interactions

| State | Shows | Opens by | Closes by |
| --- | --- | --- | --- |
| docked | a 36 × 5 px bar in the status colour; a running round fills it | 3 s without interaction (Seelen setting), Esc on the pill, «Einklappen», a fullscreen app on the same screen | mouse within 24 px (global mouse) or on it, a click, arrow down |
| compact | the pill (side edges: a slim tab with a short value) | waking, closing the panel | |
| preview | next task, checklist ring, timer with start button | hover ~220 ms, an event, arrow | mouse leaving the window (~450 ms), by itself after 6 s for an event, Esc, click outside |
| expanded | today's checklist to tick, deadlines and exams, actions | click on the pill or the glance, Enter, arrow, a Seelen trigger | Esc, click on the pill, click outside or focus loss (not while pinned) |

Rules that keep it predictable:

- All changes go through `dispatch()` → `transition()`; mouse-driven ones
  through `dispatchHover()`, which waits until the current state has stood
  for 120 ms and re-checks that the change still applies. No ping-pong while
  the window grows and shrinks under the mouse.
- **Where the mouse is** has two sources: DOM hover (instant) and Seelen's
  `global-mouse-move` with the window rect (works without focus). The window
  margin counts as the island, so the way from the pill into the panel never
  closes anything.
- **Idle:** one timer, reset by any mouse movement over the window, a key or
  a click. It only docks the plain pill: never while open, pinned, under the
  mouse, or (default) while a round runs. Pure rule: `mayDock()`.
- *Why* it is open (`hover`, `announce`, `user`) decides how it closes. A
  panel the user opened never closes because the mouse left it.
- The window always hugs the island plus a margin for the shadow (6 px toward
  the screen edge, up to 24 px where the shadow falls, `marginsFor()`). It
  grows before the animation and shrinks after it; during a change it holds
  both shapes; each move carries a generation number.
- **Keys** are an extra. Seelen does not activate a widget window on click, so
  `keydown` never arrived; a click on the pill now asks for focus
  (`widget.focus()`, as Seelen's own popups do). Everything works with the
  mouse alone.
- After a restart only a pinned panel comes back.
- Motion: `data-motion` on `<html>` from the Seelen setting, the system
  preference and Seelen's "Extreme" performance mode.

## Placement

Chosen in the Seelen settings of the widget: **Position** (top, bottom, left,
right, free), **Lage am Rand** (0–100 %) and **Abstand zum Rand**. Bottom adds
48 px for the taskbar.

- Seelen reports monitors in physical pixels with a scale factor and moves
  widgets with a physical rect (`setPosition`). The island is laid out in
  logical pixels, so sizes are scaled by the target monitor.
- Stored as fractions of the monitor plus the monitor id, not pixels, so it
  survives resolution and scaling changes. If the monitor is gone the
  companion waits on the primary one and goes back when it returns.
- `saveAndRestoreLastRect` is off: Seelen would restore the size of the open
  state and fight the edge logic.
- Free: dragging the pill (4 px threshold) calls Tauri's `startDragging`; when
  the window stops moving its centre becomes the new anchor. Near the bottom
  of the screen a free island opens upward.
- With several monitors the panel shows **Bildschirm** (key M).

## Live link (3.2)

Seelen widgets run in their own webview and cannot read Study Hub's browser storage. Since 3.2
the widget embeds a hidden frame with `<app-url>/widget-bridge.html` — a small page that ships
with Study Hub and runs Study Hub's own code: data store, cloud sync and the timer engine (in a
quiet mode without sound, notifications or history). Widget and bridge talk with `postMessage`:

| Direction | Message |
| --- | --- |
| widget → bridge | `{type: 'studyhub:bridge-cmd', cmd}` with `hello`, `refresh`, `timer` (`action`: start, pause, resume, break, next, skip, stop, toggle), `check` (`id`, `kind`, `checked`), `show-ui`, `sign-out` |
| bridge → widget | `{type: 'studyhub:bridge', status, mode, email, snapshot, keepDisplay, error}` with `status` ready, needs-login, needs-consent, error |

- **Where the data comes from:** in Seelen's webview the bridge has its own storage, so the
  user signs in once (the footer shows **Verbinden …**; a click opens the bridge inside the
  panel). It then syncs like another device. In the same browser as Study Hub (preview with
  `?link=1`) it reads that browser's data directly, and open Study Hub tabs follow through
  `storage` events.
- **Timer:** start, pause, break and stop in the widget go to the bridge's engine. With the
  cloud at schema level 2 the state is shared through `focus_timer` with the app and other
  devices; the widget counts down locally from the timestamps. The widget's own timer is only
  used without a link.
- **Ticks:** checklist and homework ticks go straight to Study Hub while linked; the
  `widget-check` link below stays as the fallback.
- **Safety:** messages are accepted only from the bridge frame and its origin and sent only to
  it. The bridge sends data only to the page that embeds it, and a page on another origin than
  Study Hub must be allowed once inside the bridge (**Verbinden**), stored per origin.
- **Staying connected (3.2.1):** the bridge reports at least once a minute; after 3 min of
  silence, or when it never answered, the widget retries by itself (15 s, 30 s, 60 s … up to
  5 min, and at once when Windows reports the network back), but never while the sign-in sheet
  is open. Opening the panel asks for fresh data; a signed-in bridge also pulls the cloud every
  5 min. Embedded in Seelen, a bridge whose session lapsed reports *needs-login* instead of
  showing its old copy as live.
- **Off switch:** Seelen setting *Live mit Study Hub verbinden* (`live-link`). Without it, or
  without an account, everything below works as before.

## How data gets in, and ticks get back

Seelen widgets run in their own webview and cannot read Study Hub's storage.
Study Hub hands over a JSON snapshot (version 1, see
`src/lib/data/widgetSnapshot.js`): **Daten kopieren** there, **Ctrl+V** here
(or **Einfügen** / **Datei**).

The snapshot holds titles, dates and counts, plus the opaque ids of today's
homework and checklist items. No note bodies, grades or email. Older readers
(the Rainmeter skin) ignore the newer fields.

Ticking a checklist item in the widget only marks it (the widget cannot write
to Study Hub). The panel then offers **In Study Hub übernehmen**, which opens
`#/?widget-check=<id>~1,…`. Study Hub applies the ticks once
(`src/lib/services/widgetActions.js`), removes the link from the address bar
and offers to copy fresh data. Marks disappear when a snapshot arrives that
already has them.

## Build and bundle

```powershell
cd desktop\Seelen-StudyHub
npm install
npm run bundle
```

`npm run bundle` builds with Vite and writes to `public/seelen/`:

- `studyhub-widget.yml`: the installable file, `metadata.yml` with each
  `!include` replaced by the file content. The script parses it back and
  fails if any part does not round-trip.
- `widget.js`, `widget.css`, `preview.html`: the same widget for the preview in
  Study Hub (no Seelen API; data and the edge come via `postMessage`, and it
  reports the window size it would want as `studyhub:size`).
- `version.json`: version and a hash of all sources (`SOURCES` in
  `scripts/bundle.mjs`). A unit test fails when the bundle is older than the
  sources, so commit the regenerated files.

Bump `version` in `package.json` for every release.

## Install, update, remove

- **Install:** download `studyhub-widget.yml` from Study Hub, copy it into
  `%APPDATA%\com.seelen.seelen-ui\widgets\` (Study Hub offers a PowerShell
  command), restart Seelen UI, enable **Study Hub** under Settings › Widgets.
- **Update:** the same steps; data, timer and position stay.
- **Remove:** disable it in Seelen, delete the file.

## Settings: who owns what

One owner per setting, no two-way sync. Study Hub is a website and can neither
read nor write Seelen; the widget could write with `Settings.save()`, but that
rewrites Seelen's whole settings file and would race with the settings
window. So:

| Owner | Settings |
| --- | --- |
| **Seelen** (this computer, groups in `metadata.yml`) | Position: edge, offset, gap, monitor · Behaviour: collapse after, preview on hover, stay while a timer runs · Layer: auto / always / desktop, dock on maximised windows · Look: shadow, motion · Connection: app URL, live link |
| **Study Hub** (travels with the data) | sections, what the pill shows, accent, event announcements, stale threshold, Pomodoro round length |

Older installs had one switch `always-on-top`; it is read as layer «Immer
sichtbar». `display.hoverPeek` in the snapshot is ignored since 3.1 (hover is
a Seelen setting now). The panel's **Einstellen** opens Seelen's settings
window (`trigger_widget` with `@seelen/settings`).

**Layer «Automatisch»:** above other windows, but while an app is fullscreen
on the same monitor (`global-focus-changed` → `isFullscreened`, `monitor`)
it docks and steps back (`setAlwaysOnTop(false)`).

## Known limits

- **No global hotkey.** Widget shortcuts in Seelen run CLI commands, and there
  is no documented command that reaches a third-party widget. If Seelen
  triggers the widget (`onTrigger`), it toggles the panel.
- **Not yet checked in a real Seelen UI install** (all guarded; failures are
  caught and reported once). Step-by-step checks with expected results:
  [`VERIFY.md`](VERIFY.md).
  - `widget.focus()` brings keys to a Desktop-preset widget,
  - rate of `global-mouse-move` (handled once per frame),
  - `isFullscreened` / `isMaximized` and `monitor` in `global-focus-changed`,
  - Seelen renders setting groups and the type names (`Select`, `Range`, …),
  - `setAlwaysOnTop(false)` returns a Desktop-preset widget behind windows,
  - `startDragging`, opening the settings window by trigger,
  - `setPosition` across monitors with different DPI.
- The shadow margin cannot be clicked through (WebView2 windows are rectangles).
- Monitor rects include the taskbar; Seelen does not report the work area,
  hence the fixed 48 px at the bottom and the gap setting.
- Without the live link the widget's own timer is separate from Study Hub's, and new homework
  reaches the widget only with the next copy and paste.
- **Live link not yet checked in Seelen:** that WebView2 lets the bridge frame keep the Neon
  sign-in (third-party storage), and which origin Seelen gives the widget page (shown in the
  bridge's consent step). In cloud mode the bridge has no widget look of the browser, so the
  widget keeps the look from its last pasted snapshot.
