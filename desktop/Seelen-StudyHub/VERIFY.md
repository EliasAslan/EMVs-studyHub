# Manual check on Windows with Seelen UI (widget 3.2.1)

What the unit tests cannot cover. Each step: what to do, what you should see.
Note anything that differs, with the Seelen UI version (Settings › About)
and the scaling of each monitor (Windows Settings › Display › Scale).

**Setup:** install `public/seelen/studyhub-widget.yml` (from this branch's
preview deployment or a local `npm run bundle`) into
`%APPDATA%\com.seelen.seelen-ui\widgets\`, restart Seelen UI, enable
**Study Hub**. Check the widget reports 3.2.1 (the file's first line). If
Seelen lets you open the widget's DevTools, keep the console open: every
guarded failure logs one `[StudyHub] …` warning.

## 1. Live link: sign-in and Neon session

| # | Do | Expect |
|---|----|--------|
| 1.1 | Fresh install, Seelen setting *Live mit Study Hub verbinden* on. Open the panel. | Footer shows **Verbinden …** within ~15 s (not *Verbindung gestört*). |
| 1.2 | Click **Verbinden …**. | The bridge opens inside the panel. First time: **Widget verbinden?** with *Herkunft: http(s)://…*. **Write down that origin.** If it says *unbekannt* and the button is disabled, the live link cannot work in this Seelen version: report it. |
| 1.3 | Click **Verbinden**, sign in with your Study Hub account. | Sheet closes by itself; footer shows **Live**; hovering it shows your email. Homework, exams and checklist match the app. |
| 1.4 | Restart Seelen UI (tray › Exit, start again). | Footer goes **Verbinde …** → **Live** without asking to sign in again. *This is the Neon session persistence check.* If it asks to sign in again after every restart, WebView2 is dropping the Neon cookie in the frame: report it. |
| 1.5 | Reboot Windows (Seelen autostarts, often before Wi-Fi is up). | Within ~1 min of the network coming up: **Live**, no click needed. Before 3.2.1 it stayed on *Offline/Verbindung gestört* until clicked. |
| 1.6 | While **Live**: add a homework in Study Hub on your phone or browser. Open the widget's panel after ~10 s. | It appears (opening the panel asks for fresh data; it also refreshes by itself every 5 min). |
| 1.7 | Start a focus round in the widget. Look at the app (signed in, same account). | The app shows the same running round within ~5 s; pause in the app → the widget shows paused within ~15 s. |
| 1.8 | Turn Wi-Fi off for ~4 min, then on. | Footer goes to **Offline** (or *Verbindung gestört*) after ≤ 3½ min; back to **Live** by itself within ~30 s of the network returning. The last data stays visible meanwhile. |
| 1.9 | Sign out in the app on another device, or wait out a session expiry if you know when it lapses. Then open the widget panel. | Footer shows **Verbinden …** (needs login), **not Live** with old data. Signing in again in the sheet restores **Live**. |
| 1.10 | Click **Verbinden …** while it says needs-login, leave the sheet open for 5 min with Wi-Fi off. | The sheet is never reloaded under you (reconnects wait until it is closed). |

## 2. Window focus

| # | Do | Expect |
|---|----|--------|
| 2.1 | Click the pill to open the panel, press ↓/↑ and Esc. | Keys act on the widget (Esc closes one level). If keys do nothing, `widget.focus()` does not work here: report it (the mouse still does everything). |
| 2.2 | Open the panel by click, then click on another app's window. | Panel closes to the pill. |
| 2.3 | Open the panel, move the mouse away and **don't click**, with Spotify or a browser tab whose title changes (a playing YouTube video) as the foreground app. Wait 30 s. | Panel stays open. Before 3.2.1 a title change could close it. |
| 2.4 | Pin the panel (**Anheften**), click another app. | Panel stays open. |
| 2.5 | Free position: open the file picker (**Datei**), cancel it. | Panel is still open. |

## 3. Monitors and DPI (two screens, ideally different scaling, e.g. 100 % and 150 %)

| # | Do | Expect |
|---|----|--------|
| 3.1 | Position *Oben*, offset 50 %. On each monitor (panel › **Bildschirm** / key M). | Pill centred at the top edge, gap the same size on both screens visually, never cut off. |
| 3.2 | Open the panel on the 150 % screen, then on the 100 % screen. | Panel is the same visual size as the app's text; no blurred or double-sized window, no empty band. If the window ends up the wrong size after a screen change, wait 1 s: 3.2.1 re-places it once the scale change settles. Report if it stays wrong. |
| 3.3 | Position *Unten*. | Pill sits just above the taskbar on both screens (48 px × scaling + gap). |
| 3.4 | Position *Frei*. Drag the pill a short way on one screen, release. Then open and close the panel. | Pill stays exactly where you dropped it; opening grows down (or up near the bottom) without the pill moving. |
| 3.5 | Frei: open the panel, then drag the pill by its pill part. | On release the pill is where you dropped it, not half a panel lower. (Fixed in 3.2.1.) |
| 3.6 | Frei: drag the pill from the 100 % screen onto the 150 % screen. | Lands where dropped, correct size. Restart Seelen: it comes back on that screen at the same spot. |
| 3.7 | Unplug the second monitor while the widget is on it; plug it back. | Widget moves to the main screen; returns to the second screen when it is back. |
| 3.8 | Move the mouse to the docked bar on each screen. | It wakes when the pointer is within ~24 px (scaled) of the bar, on both screens. If it wakes far away or not at all on one screen, the mouse coordinates are not physical px: report it with that screen's scaling. |

## 4. Fullscreen

Layer setting *Automatisch* (default).

| # | Do | Expect |
|---|----|--------|
| 4.1 | Play a video fullscreen (YouTube in the browser, F) on the widget's screen. | Widget docks and is **behind** the video. Moving the mouse to the top edge does not bring it up. |
| 4.2 | Leave fullscreen with Esc (same window stays focused). | Widget comes back on top within a second. If it only comes back after clicking another window, Seelen does not report fullscreen changes of the same window: report it. |
| 4.3 | Two screens: video fullscreen on the widget's screen, then click a window on the **other** screen. | Widget stays behind the video (3.2.1; before, it jumped over the video). |
| 4.4 | Same, then close the video from its screen. | Widget comes back on top. |
| 4.5 | A fullscreen game or PowerPoint presentation (F5). | Same as 4.1/4.2. |
| 4.6 | *Bei maximierten Fenstern einklappen* on: maximise a window on the widget's screen. | Pill docks to the bar once; hovering wakes it and it does not dock again while that window just updates its title. |

## 5. Always on top / layer

| # | Do | Expect |
|---|----|--------|
| 5.1 | Layer *Immer sichtbar*. Click a normal window that overlaps the widget. | Widget stays above it. Fullscreen video (4.1) does **not** hide it. |
| 5.2 | Layer *Automatisch*. Same click. | Widget stays above. |
| 5.3 | Layer *Nur auf dem Desktop*. Click a window that overlaps it. | Widget goes behind the window. If it stays above, Seelen's Desktop preset does not lower it after `setAlwaysOnTop(false)`: report it. |
| 5.4 | Switch *Nur auf dem Desktop* → *Automatisch* → *Immer sichtbar* without restarting. | Each change applies at once. |
| 5.5 | If a status line *Diese Seelen-Version lässt das Widget nicht über andere Fenster.* ever appears | Report it with the Seelen version; it appears at most once per start. |

## Most worth checking first

1.4 (session survives restart), 1.2 (the origin Seelen gives the widget),
3.2/3.6 (mixed DPI), 4.2 (leaving fullscreen in the same window), 5.3.
