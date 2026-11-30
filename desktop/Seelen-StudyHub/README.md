# Study Hub widget for Seelen UI

A compact dark dashboard on the Windows desktop: what is next, what is due today,
the next deadlines, today's checklist progress, the next exam and a focus timer.
Users set it up from inside Study Hub (**Einstellungen › Desktop-Widget**), which
offers the install file, a live preview and a step-by-step guide.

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

The widget stores the last snapshot, its timer and its open/pinned state in its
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

Only **Adresse von Study Hub** (`app-url`), used by **Öffnen**. Everything
else is set in Study Hub.

## Known limits

- The widget's own timer is separate from Study Hub's. While Study Hub's timer
  was running at the moment of copying, the widget counts that one down instead.
- New homework reaches the widget only with the next copy and paste.
- Opening the app uses Seelen's `open_file` command and falls back to
  `window.open`.
- Not tested inside a real Seelen UI install yet; tested in a browser with the
  same build (preview mode).
