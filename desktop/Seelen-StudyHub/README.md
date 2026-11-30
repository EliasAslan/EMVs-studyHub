# Study Hub companion for Seelen UI

A quiet companion at the edge of the Windows desktop, inspired by the Dynamic
Island but with Study Hub's own look: a pill while nothing is going on, a
glance on hover, and a small app on click. It sits at the top, bottom, left
or right edge, or wherever the user drags it.
Users set it up from inside Study Hub (**Einstellungen › Desktop-Widget**),
which offers the install file, a live preview for every edge and a guide.

## Code layout

| File | What it does |
| --- | --- |
| `src/state.js` | The state machine. Pure: event in, state out. |
| `src/placement.js` | Edge, monitor and free position → window rect. Pure. |
| `src/content.js` | Snapshot checks, date words, the pill's priorities. Pure. |
| `index.js` | Glue: DOM, timers, Seelen window, monitors, drag, data in and out. |
| `index.css` | Look and motion. Sizes come from `index.js` as CSS variables. |

The pure modules are tested in `tests/widgetCompanion.test.js` (state machine
with 5000 random events, every edge, monitor fallback, DPI, drag round trip,
pill priorities, the tick link).

## States and interactions

| State | Shows | Opens by | Closes by |
| --- | --- | --- | --- |
| hidden | a thin handle at the edge | Esc on the pill, H, «Verbergen» | resting the mouse on it, a click |
| compact | the pill (side edges: a slim tab with a short value) | start, reveal | |
| preview | next task, checklist ring, timer with start button | hover ~220 ms, an event, arrow | mouse leaving (~450 ms), by itself after 6 s for an event, Esc, click outside |
| expanded | today's checklist to tick, deadlines and exams, actions | click on the pill or the glance, Enter, arrow, a Seelen trigger | Esc, click on the pill, click outside or focus loss (not while pinned) |

Rules that keep it predictable:

- All changes go through `dispatch()` → `transition()`. It is synchronous;
  CSS transitions retarget, so fast clicks and keys never leave half states.
- *Why* it is open (`hover`, `announce`, `user`) decides how it closes. A panel
  the user opened never closes because the mouse left it.
- A mouse passing by opens nothing; leaving has a grace period; after closing
  under the mouse, or after coming back from the handle, it does not open the
  glance again until the mouse has left.
- The window always hugs the island (plus 8 px for the shadow), so the rest of
  the desktop stays clickable. It grows before the animation and shrinks after
  it; each move carries a generation number, so a late shrink never undoes a
  newer expand. The island is pinned to the side facing the screen edge, so it
  stays still while the window changes around it.
- Closed parts are `inert`; focus inside a closing part moves to the pill (or
  the handle).
- Click outside: a click in the window margin, the window losing focus, or
  Seelen's global focus event (also works when the widget never had focus).
- After a restart only a pinned panel comes back; nothing stays stuck open or
  hidden.
- `prefers-reduced-motion` drops travel and scaling and keeps short fades.
  Seelen's "Extreme" performance mode disables CSS animations itself.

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

## Seelen settings

`position`, `edge-offset`, `edge-gap`, `always-on-top`, `app-url`. The setting
kinds are written as Seelen's types name them (`Select`, `Range`, `Switch`,
`InputText`). Look, sections, hover, events and what the pill shows are set
in Study Hub and travel with the data.

## Known limits

- **No global hotkey.** Widget shortcuts in Seelen run CLI commands, and there
  is no documented command that reaches a third-party widget. If Seelen
  triggers the widget (`onTrigger`), it toggles the panel. Keys work while the
  widget has focus.
- **Not yet checked in a real Seelen UI install:** dragging
  (`startDragging` may need a permission the widget lacks; the widget then
  says so and the position stays settable), hover in an unfocused WebView2
  window, the global focus event, `setPosition` across monitors with
  different DPI, and the setting kinds' spelling. Everything else is tested
  in the browser with the same build: all states on all edges, hover, keys,
  rapid input, bad and stale data, reduced motion.
- Monitor rects include the taskbar; Seelen does not report the work area,
  hence the fixed 48 px at the bottom and the gap setting.
- The widget's own timer is separate from Study Hub's. While Study Hub's timer
  was running at the moment of copying, the widget counts that one down.
- New homework reaches the widget only with the next copy and paste.
