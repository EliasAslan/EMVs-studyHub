//! Study Hub desktop companion: one small, always-on-top window around Study
//! Hub's own web code. Notch, pill and expanded share one fixed, transparent
//! "stage" window at the screen edge (the page animates between them); the
//! panel resizes the window. Rust only does what a web page cannot: files on
//! disk, placement in physical pixels per monitor, letting the mouse through
//! outside the visible shape, the tray, autostart, notifications and updates.
//! All data logic — merge, sync, timer, planning — is the shared JavaScript.

use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::Duration;

use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{
    AppHandle, Emitter, LogicalPosition, LogicalSize, Manager, PhysicalPosition, PhysicalSize, State, WebviewWindow,
    WindowEvent,
};
use tauri_plugin_autostart::{MacosLauncher, ManagerExt};
use tauri_plugin_notification::NotificationExt;
use tauri_plugin_opener::OpenerExt;
use tauri_plugin_updater::UpdaterExt;

/// The documents the page may read and write: one JSON file each.
const STORE_KEYS: &[&str] = &[
    "studyhub_v1",
    "studyhub_timer_v1",
    "studyhub_pomodoro_prefs_v1",
    "studyhub_pomodoro_history_v1",
    "companion_prefs_v1",
];

/// Only these addresses may be opened in the default browser.
const OPEN_PREFIXES: &[&str] = &[
    "https://em-vs-study-hub.vercel.app/",
    "https://github.com/EliasAslan/StudyHub/",
];

const WEB_APP_URL: &str = "https://em-vs-study-hub.vercel.app/";

/// Set at build time by the release workflow; without it the app checks
/// GitHub for new versions and links to the download page instead.
const UPDATER_PUBKEY: Option<&str> = option_env!("STUDYHUB_UPDATER_PUBKEY");

fn updater_key() -> Option<&'static str> {
    UPDATER_PUBKEY.filter(|key| !key.trim().is_empty())
}

fn err<E: std::fmt::Display>(error: E) -> String {
    error.to_string()
}

fn store_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(err)?.join("data");
    fs::create_dir_all(&dir).map_err(err)?;
    Ok(dir)
}

fn store_path(app: &AppHandle, key: &str) -> Result<PathBuf, String> {
    if !STORE_KEYS.contains(&key) {
        return Err(format!("unknown store key: {key}"));
    }
    Ok(store_dir(app)?.join(format!("{key}.json")))
}

fn backup_path(path: &Path) -> PathBuf {
    path.with_extension("json.bak")
}

/// Every stored document as text. A missing file falls back to its backup.
#[tauri::command]
fn store_read_all(app: AppHandle) -> Result<HashMap<String, String>, String> {
    let mut out = HashMap::new();
    for key in STORE_KEYS {
        let path = store_path(&app, key)?;
        let text = match fs::read_to_string(&path) {
            Ok(text) => Some(text),
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => fs::read_to_string(backup_path(&path)).ok(),
            Err(error) => return Err(format!("{key}: {error}")),
        };
        if let Some(text) = text {
            out.insert((*key).to_string(), text);
        }
    }
    Ok(out)
}

/// The previous good copy of a document, for when the current one is unreadable.
#[tauri::command]
fn store_read_backup(app: AppHandle, key: String) -> Result<Option<String>, String> {
    let path = store_path(&app, &key)?;
    Ok(fs::read_to_string(backup_path(&path)).ok())
}

/// Atomic write: temp file, keep the old file as .bak, then rename.
#[tauri::command]
fn store_write(app: AppHandle, key: String, value: Option<String>) -> Result<(), String> {
    let path = store_path(&app, &key)?;
    let Some(text) = value else {
        return match fs::remove_file(&path) {
            Err(error) if error.kind() != std::io::ErrorKind::NotFound => Err(err(error)),
            _ => Ok(()),
        };
    };
    let tmp = path.with_extension("json.tmp");
    fs::write(&tmp, text.as_bytes()).map_err(err)?;
    if path.exists() {
        let _ = fs::copy(&path, backup_path(&path));
    }
    fs::rename(&tmp, &path).map_err(err)
}

#[tauri::command]
fn store_location(app: AppHandle) -> Result<String, String> {
    Ok(store_dir(&app)?.display().to_string())
}

#[tauri::command]
fn open_data_folder(app: AppHandle) -> Result<(), String> {
    let dir = store_dir(&app)?;
    app.opener().open_path(dir.display().to_string(), None::<&str>).map_err(err)
}

/// Size and place the window in logical pixels (the page computes both).
#[tauri::command]
fn window_geometry(window: WebviewWindow, x: f64, y: f64, width: f64, height: f64) -> Result<(), String> {
    window.set_size(LogicalSize::new(width, height)).map_err(err)?;
    window.set_position(LogicalPosition::new(x, y)).map_err(err)?;
    Ok(())
}

/* ---------- stage: placement and the mouse ---------- */

/// Where the window goes: a size in logical pixels, pinned to an edge of the
/// primary monitor's work area (without the taskbar).
#[derive(Clone, Copy, Debug, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct Placement {
    width: f64,
    height: f64,
    /// Pinned to the bottom edge instead of the top.
    edge_bottom: bool,
    /// Pinned to the right instead of centred.
    align_right: bool,
    /// Distance from the edges, logical pixels.
    margin: f64,
}

/// The part of the window that takes the mouse, logical pixels relative to
/// the window. Outside it, clicks go to whatever is below.
#[derive(Clone, Copy, Debug, serde::Deserialize)]
struct HitRect {
    x: f64,
    y: f64,
    width: f64,
    height: f64,
}

#[derive(Default)]
struct Stage {
    placement: Option<Placement>,
    /// The work area and scale the window was last placed for.
    placed_for: Option<(i32, i32, u32, u32, u64)>,
    /// None: the whole window takes the mouse (panel).
    hit: Option<HitRect>,
    /// Last known "cursor over the shape"; None forces the next check to apply.
    inside: Option<bool>,
    /// A fullscreen app (video, game, presentation) is in front: the stage steps aside.
    fullscreen: bool,
}

/// Is the window in front a fullscreen app on the given monitor (physical
/// bounds)? Maximised windows keep their title bar style and do not count,
/// nor does the desktop itself.
#[cfg(windows)]
fn foreground_fullscreen(monitor: (i32, i32, u32, u32)) -> bool {
    use windows_sys::Win32::Foundation::RECT;
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        GetClassNameW, GetDesktopWindow, GetForegroundWindow, GetShellWindow, GetWindowLongW, GetWindowRect, GWL_STYLE,
        WS_CAPTION,
    };
    unsafe {
        let fg = GetForegroundWindow();
        if fg.is_null() || fg == GetShellWindow() || fg == GetDesktopWindow() {
            return false;
        }
        let mut class = [0u16; 64];
        let len = GetClassNameW(fg, class.as_mut_ptr(), class.len() as i32);
        let class = String::from_utf16_lossy(&class[..len.max(0) as usize]);
        if class == "Progman" || class == "WorkerW" || class == "Shell_TrayWnd" {
            return false;
        }
        if (GetWindowLongW(fg, GWL_STYLE) as u32) & WS_CAPTION == WS_CAPTION {
            return false;
        }
        let mut r: RECT = std::mem::zeroed();
        if GetWindowRect(fg, &mut r) == 0 {
            return false;
        }
        let (mx, my, mw, mh) = monitor;
        r.left <= mx && r.top <= my && r.right >= mx + mw as i32 && r.bottom >= my + mh as i32
    }
}

#[cfg(not(windows))]
fn foreground_fullscreen(_monitor: (i32, i32, u32, u32)) -> bool {
    false
}

/// Full bounds (physical pixels) of the monitor the companion lives on.
fn monitor_bounds(window: &WebviewWindow) -> Option<(i32, i32, u32, u32)> {
    let monitor = window
        .primary_monitor()
        .ok()
        .flatten()
        .or_else(|| window.current_monitor().ok().flatten())?;
    let (p, s) = (monitor.position(), monitor.size());
    Some((p.x, p.y, s.width, s.height))
}

struct StageState(Mutex<Stage>);

/// Work area (physical pixels) and scale of the monitor the companion lives
/// on: the primary one, where the notch is expected.
fn work_area(window: &WebviewWindow) -> Option<(i32, i32, u32, u32, f64)> {
    let monitor = window
        .primary_monitor()
        .ok()
        .flatten()
        .or_else(|| window.current_monitor().ok().flatten())?;
    let area = monitor.work_area();
    Some((area.position.x, area.position.y, area.size.width, area.size.height, monitor.scale_factor()))
}

fn area_key(area: (i32, i32, u32, u32, f64)) -> (i32, i32, u32, u32, u64) {
    (area.0, area.1, area.2, area.3, (area.4 * 1000.0).round() as u64)
}

/// Place the window for `p` in physical pixels, so every monitor and scale
/// factor gives the same logical size at the same edge.
fn place(window: &WebviewWindow, p: Placement) -> Result<(i32, i32, u32, u32, u64), String> {
    let area = work_area(window).ok_or("no monitor")?;
    let (ax, ay, scale) = (area.0, area.1, area.4);
    let (aw, ah) = (area.2 as i32, area.3 as i32);
    let w = (p.width * scale).round() as i32;
    let h = (p.height * scale).round() as i32;
    let m = (p.margin * scale).round() as i32;
    let x = if p.align_right { ax + aw - w - m } else { ax + (aw - w) / 2 };
    let y = if p.edge_bottom { ay + ah - h - m } else { ay + m };
    // Move first: arriving on a monitor with another scale may resize the
    // window, so the size is set afterwards and the position once more.
    window.set_position(PhysicalPosition::new(x, y)).map_err(err)?;
    window.set_size(PhysicalSize::new(w.max(1) as u32, h.max(1) as u32)).map_err(err)?;
    window.set_position(PhysicalPosition::new(x, y)).map_err(err)?;
    Ok(area_key(area))
}

#[tauri::command]
fn window_place(window: WebviewWindow, stage: State<StageState>, placement: Placement) -> Result<(), String> {
    if let Ok(mut s) = stage.0.lock() {
        s.placement = Some(placement);
    }
    let placed = place(&window, placement)?;
    if let Ok(mut s) = stage.0.lock() {
        s.placed_for = Some(placed);
    }
    Ok(())
}

/// Which part of the window takes the mouse; `None` means all of it.
#[tauri::command]
fn window_hit(window: WebviewWindow, stage: State<StageState>, rect: Option<HitRect>) -> Result<(), String> {
    let whole = rect.is_none();
    if let Ok(mut s) = stage.0.lock() {
        s.hit = rect;
        s.inside = if whole { Some(true) } else { None };
        if whole {
            s.fullscreen = false;
        }
    }
    if whole {
        window.set_ignore_cursor_events(false).map_err(err)?;
    }
    Ok(())
}

/// About 30 times a second: is the cursor over the shape? Outside it the
/// window lets the mouse through; crossing the line tells the page
/// (`companion://hover`), which works without the window having focus.
/// Every two seconds it also re-places the window when the work area or the
/// scale changed (taskbar moved, display settings, monitor plugged in).
fn watch_stage(app: AppHandle) {
    std::thread::spawn(move || {
        let mut tick: u32 = 0;
        loop {
            std::thread::sleep(Duration::from_millis(33));
            tick = tick.wrapping_add(1);
            let Some(window) = app.get_webview_window("main") else { continue };
            if !window.is_visible().unwrap_or(false) {
                std::thread::sleep(Duration::from_millis(250));
                continue;
            }
            let stage = app.state::<StageState>();
            // Copy what is needed; never hold the lock while talking to the window.
            let (hit, inside, placement, placed_for, fullscreen) = match stage.0.lock() {
                Ok(s) => (s.hit, s.inside, s.placement, s.placed_for, s.fullscreen),
                Err(_) => continue,
            };

            // Twice a second: a fullscreen app in front hides the stage and
            // lets every click through; it comes back when the app leaves.
            if tick % 15 == 0 && hit.is_some() {
                let now_full = monitor_bounds(&window).map(foreground_fullscreen).unwrap_or(false);
                if now_full != fullscreen {
                    if let Ok(mut s) = stage.0.lock() {
                        s.fullscreen = now_full;
                        s.inside = None;
                    }
                    if now_full {
                        let _ = window.set_ignore_cursor_events(true);
                    }
                    let _ = window.emit("companion://fullscreen", now_full);
                    continue;
                }
            }
            if fullscreen && hit.is_some() {
                continue;
            }

            if tick % 60 == 0 {
                if let (Some(p), Some(area)) = (placement, work_area(&window)) {
                    if placed_for != Some(area_key(area)) {
                        if let Ok(placed) = place(&window, p) {
                            if let Ok(mut s) = stage.0.lock() {
                                s.placed_for = Some(placed);
                            }
                        }
                    }
                }
            }

            let Some(hit) = hit else { continue };
            let (Ok(cursor), Ok(pos), Ok(scale)) = (window.cursor_position(), window.outer_position(), window.scale_factor())
            else {
                continue;
            };
            let lx = (cursor.x - pos.x as f64) / scale;
            let ly = (cursor.y - pos.y as f64) / scale;
            let now_inside = lx >= hit.x && lx <= hit.x + hit.width && ly >= hit.y && ly <= hit.y + hit.height;
            if inside == Some(now_inside) {
                continue;
            }
            let _ = window.set_ignore_cursor_events(!now_inside);
            if let Ok(mut s) = stage.0.lock() {
                s.inside = Some(now_inside);
            }
            let _ = window.emit("companion://hover", now_inside);
        }
    });
}

/// After a scale change (window moved to another monitor, display settings),
/// put the window back where it belongs once the system has resized it.
fn replace_soon(app: &AppHandle) {
    let app = app.clone();
    std::thread::spawn(move || {
        std::thread::sleep(Duration::from_millis(60));
        let Some(window) = app.get_webview_window("main") else { return };
        let placement = app.state::<StageState>().0.lock().ok().and_then(|s| s.placement);
        if let Some(p) = placement {
            if let Ok(placed) = place(&window, p) {
                if let Ok(mut s) = app.state::<StageState>().0.lock() {
                    s.placed_for = Some(placed);
                }
            }
        }
    });
}

#[tauri::command]
fn window_show(window: WebviewWindow, focus: bool) -> Result<(), String> {
    window.show().map_err(err)?;
    if focus {
        window.set_focus().map_err(err)?;
    }
    Ok(())
}

#[tauri::command]
fn window_hide(window: WebviewWindow) -> Result<(), String> {
    window.hide().map_err(err)
}

/// Island and overview float above other windows; the panel is a normal
/// window with a taskbar button.
#[tauri::command]
fn window_layer(window: WebviewWindow, on_top: bool, taskbar: bool) -> Result<(), String> {
    window.set_always_on_top(on_top).map_err(err)?;
    window.set_skip_taskbar(!taskbar).map_err(err)
}

#[tauri::command]
fn notify(app: AppHandle, title: String, body: String) -> Result<(), String> {
    app.notification().builder().title(title).body(body).show().map_err(err)
}

#[tauri::command]
fn autostart_get(app: AppHandle) -> Result<bool, String> {
    app.autolaunch().is_enabled().map_err(err)
}

#[tauri::command]
fn autostart_set(app: AppHandle, enabled: bool) -> Result<(), String> {
    let launcher = app.autolaunch();
    let result = if enabled { launcher.enable() } else { launcher.disable() };
    result.map_err(err)
}

#[tauri::command]
fn open_external(app: AppHandle, url: String) -> Result<(), String> {
    if !OPEN_PREFIXES.iter().any(|prefix| url.starts_with(prefix)) {
        return Err("address not allowed".into());
    }
    app.opener().open_url(url, None::<&str>).map_err(err)
}

#[tauri::command]
fn app_info(app: AppHandle) -> serde_json::Value {
    serde_json::json!({
        "version": app.package_info().version.to_string(),
        "updater": updater_key().is_some(),
        "autostarted": std::env::args().any(|arg| arg == "--autostart"),
    })
}

#[tauri::command]
async fn update_check(app: AppHandle) -> Result<Option<String>, String> {
    if updater_key().is_none() {
        return Ok(None);
    }
    let update = app.updater().map_err(err)?.check().await.map_err(err)?;
    Ok(update.map(|found| found.version))
}

#[tauri::command]
async fn update_install(app: AppHandle) -> Result<(), String> {
    if updater_key().is_none() {
        return Err("updates are not set up".into());
    }
    let Some(update) = app.updater().map_err(err)?.check().await.map_err(err)? else {
        return Ok(());
    };
    update.download_and_install(|_, _| {}, || {}).await.map_err(err)?;
    app.restart();
}

#[tauri::command]
fn app_quit(app: AppHandle) {
    app.exit(0);
}

fn reveal(app: &AppHandle, mode: &str) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.set_focus();
        let _ = window.emit("companion://reveal", mode.to_string());
    }
}

fn toggle(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        if window.is_visible().unwrap_or(false) {
            let _ = window.hide();
        } else {
            reveal(app, "");
        }
    }
}

/// Let the page write pending changes first; quit anyway after a moment.
fn request_quit(app: &AppHandle) {
    let _ = app.emit("companion://quit", ());
    let handle = app.clone();
    std::thread::spawn(move || {
        std::thread::sleep(Duration::from_millis(2500));
        handle.exit(0);
    });
}

fn build_tray(app: &tauri::App) -> tauri::Result<()> {
    let show = MenuItem::with_id(app, "show", "Study Hub zeigen", true, None::<&str>)?;
    let overview = MenuItem::with_id(app, "overview", "Übersicht öffnen", true, None::<&str>)?;
    let web = MenuItem::with_id(app, "web", "Study Hub im Browser", true, None::<&str>)?;
    let separator = PredefinedMenuItem::separator(app)?;
    let quit = MenuItem::with_id(app, "quit", "Beenden", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&show, &overview, &web, &separator, &quit])?;

    let mut tray = TrayIconBuilder::with_id("main")
        .tooltip("Study Hub")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id.as_ref() {
            "show" => reveal(app, ""),
            "overview" => reveal(app, "overview"),
            "web" => {
                let _ = app.opener().open_url(WEB_APP_URL, None::<&str>);
            }
            "quit" => request_quit(app),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                toggle(tray.app_handle());
            }
        });
    if let Some(icon) = app.default_window_icon() {
        tray = tray.icon(icon.clone());
    }
    tray.build(app)?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut builder = tauri::Builder::default()
        // Must be first: a second start only brings the running one forward.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| reveal(app, "")))
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, Some(vec!["--autostart"])))
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .manage(StageState(Mutex::new(Stage::default())));
    if let Some(key) = updater_key() {
        builder = builder.plugin(tauri_plugin_updater::Builder::new().pubkey(key).build());
    }
    builder
        .invoke_handler(tauri::generate_handler![
            store_read_all,
            store_read_backup,
            store_write,
            store_location,
            open_data_folder,
            window_geometry,
            window_place,
            window_hit,
            window_show,
            window_hide,
            window_layer,
            notify,
            autostart_get,
            autostart_set,
            open_external,
            app_info,
            update_check,
            update_install,
            app_quit
        ])
        .setup(|app| {
            build_tray(app)?;
            watch_stage(app.handle().clone());
            Ok(())
        })
        .on_window_event(|window, event| match event {
            // Closing hides the window; "Beenden" in the tray quits.
            WindowEvent::CloseRequested { api, .. } => {
                api.prevent_close();
                let _ = window.hide();
            }
            WindowEvent::ScaleFactorChanged { .. } => replace_soon(window.app_handle()),
            _ => {}
        })
        .run(tauri::generate_context!())
        .expect("error while running the Study Hub companion");
}
