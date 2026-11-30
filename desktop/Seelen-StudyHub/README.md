# Study Hub widget for Seelen UI

A small island on the Windows desktop, inspired by the Dynamic Island: a quiet
pill while nothing is going on, a glance on hover, and a full panel with
deadlines, checklist, exam, focus minutes and quick actions on click.
Users set it up from inside Study Hub (**Einstellungen › Desktop-Widget**), which
offers the install file, a live preview and a step-by-step guide.

## States and interactions

| State | Shows | Opens by | Closes by |
| --- | --- | --- | --- |
| compact | pill: running timer, overdue, due today, exam within 3 days, or next task | | |
| mini | next task, checklist ring, timer with start button | resting the mouse ~220 ms (hover), an event (announce), arrow down | mouse leaving (~450 ms) for hover; by itself after 6 s for announce; Esc, click outside |
| full | lists, tiles, quick actions, stamp | click on the pill or the glance, Enter, arrow down | Esc, click on the pill, click outside or window focus loss (not while pinned) |

All changes go through `setState()` in `index.js`. It is synchronous and
idempotent, records *why* the island is open (`hover`, `announce`, `user`) and
that decides how it closes. Rules that keep it predictable:

- A mouse passing by does not open anything (open delay); leaving has a grace
  period; after closing under the mouse it does not re-open until the mouse
  leaves (latch).
- Window size: grow before the animation, shrink after it; each resize carries
  a generation number so an old shrink never runs after a newer expand.
- Closed layers are `inert`; focus inside a closing layer moves to the pill.
- A hover peek is checked on every refresh and closed if the mouse is gone.
- After a restart only a pinned full panel comes back; everything else starts
  compact, so nothing stays stuck open.
- Keys (F timer, O open, P pin, arrows, Enter, Esc, Ctrl+V) work while the
  widget has focus. No global hotkey: Seelen's widget shortcuts run CLI
  commands, and there is no documented command that reaches a third-party
  widget yet, so we do not fake one.
- `prefers-reduced-motion` drops travel and scaling, keeping short fades.
  Seelen's "Extreme" performance mode disables CSS animations itself.

Events that announce (open mini for 6 s): own timer finished, Study Hub's timer
ended, bad or new data, and once a day when something is overdue or due today.
Hover and announce can be turned off in Study Hub.

## How data gets in

Seelen widgets run in their own webview and cannot read Study Hub's browser
storage. Study Hub therefore hands over a small JSON snapshot (version 1, see
`src/lib/data/widgetSnapshot.js`):

1. In Study Hub: **Daten kopieren** (clipboard).
2. In the widget: click it, press **Ctrl+V** (or **Einfügen** / **Datei**).

The snapshot holds titles, dates and counts only: no note bodies, grades, ids or
email. Optional fields beyond the original v1 shape (`today`, `checklist`,
`focus`, `display`) are ignored by older readers such as the Rainmeter skin.
`display` carries the sections, accent and refresh interval chosen in Study Hub.

The widget stores the last snapshot, its timer and its pinned state in its
own `localStorage`, so all of it survives restarts and updates. Day labels
("heute", "morgen") are recomputed from dates on every refresh.

## Build and bundle

```powershell
cd desktop\Seelen-StudyHub
npm install
npm run bundle
```

`npm run bundle` builds with Vite and writes to `public/seelen/`:

- `studyhub-widget.yml`: the installable file. It is `metadata.yml` with each
  `!include` replaced by the file content as a YAML block, which is how Seelen
  stores `html`, `js` and `css` (plain strings). The script parses the result
  again and fails if any part does not round-trip.
- `widget.js`, `widget.css`, `preview.html`: the same widget for the preview in
  Study Hub (outside Seelen it skips the Seelen API and takes data via
  `postMessage` from the same origin).
- `version.json`: version and a hash of the sources. A unit test fails when the
  bundle is older than the sources, so commit the regenerated files.

Bump `version` in `package.json` for every release; the widget shows it in its
footer tooltip and Study Hub shows it on the download step.

## Install, update, remove (what users do)

- **Install:** download `studyhub-widget.yml` from Study Hub, copy it into
  `%APPDATA%\com.seelen.seelen-ui\widgets\` (Study Hub offers a PowerShell
  command), restart Seelen UI, enable **Study Hub** under Settings › Widgets.
- **Update:** the same steps; the file is overwritten, widget data stays.
- **Remove:** disable it in Seelen, delete the file.

A browser cannot write into that folder, so copying and restarting Seelen stay
manual. For development, `slu resource load widget .\desktop\Seelen-StudyHub`
loads the folder for the current Seelen session only.

## Seelen settings

- **Adresse von Study Hub** (`app-url`), used by **Öffnen**.
- **Immer im Vordergrund** (`always-on-top`): calls the window's
  `setAlwaysOnTop`. If Seelen refuses, the island says so instead of
  pretending.

Everything else is set in Study Hub.

## Known limits

- The widget's own timer is separate from Study Hub's. While Study Hub's timer
  was running at the moment of copying, the widget counts that one down instead.
- New homework reaches the widget only with the next copy and paste.
- Opening the app uses Seelen's `open_file` command and falls back to
  `window.open`.
- Not tested inside a real Seelen UI install yet; tested in a browser with the
  same build (preview mode), including hover, keys, rapid toggles, bad data and
  reduced motion. Hover in an unfocused WebView2 window and `setAlwaysOnTop`
  still need a check on a real install.
- The window has a fixed width (360 px) and only changes height, so it grows
  downwards from where you placed it.
