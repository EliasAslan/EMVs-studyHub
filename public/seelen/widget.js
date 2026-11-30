// node_modules/@tauri-apps/api/external/tslib/tslib.es6.js
function e(e, t, n, r) {
	if (n === "a" && !r) throw TypeError("Private accessor was defined without a getter");
	if (typeof t == "function" ? e !== t || !r : !t.has(e)) throw TypeError("Cannot read private member from an object whose class did not declare it");
	return n === "m" ? r : n === "a" ? r.call(e) : r ? r.value : t.get(e);
}
function t(e, t, n, r, i) {
	if (r === "m") throw TypeError("Private method is not writable");
	if (r === "a" && !i) throw TypeError("Private accessor was defined without a setter");
	if (typeof t == "function" ? e !== t || !i : !t.has(e)) throw TypeError("Cannot write private member to an object whose class did not declare it");
	return r === "a" ? i.call(e, n) : i ? i.value = n : t.set(e, n), n;
}
// node_modules/@tauri-apps/api/core.js
var n, r = "__TAURI_TO_IPC_KEY__";
function i(e, t = !1) {
	return window.__TAURI_INTERNALS__.transformCallback(e, t);
}
async function a(e, t = {}, n) {
	return window.__TAURI_INTERNALS__.invoke(e, t, n);
}
var o = class {
	get rid() {
		return e(this, n, "f");
	}
	constructor(e) {
		n.set(this, void 0), t(this, n, e, "f");
	}
	async close() {
		return a("plugin:resources|close", { rid: this.rid });
	}
	async [(n = /* @__PURE__ */ new WeakMap(), Symbol.asyncDispose)]() {
		await this.close();
	}
}, s;
(function(e) {
	e.WINDOW_RESIZED = "tauri://resize", e.WINDOW_MOVED = "tauri://move", e.WINDOW_CLOSE_REQUESTED = "tauri://close-requested", e.WINDOW_DESTROYED = "tauri://destroyed", e.WINDOW_FOCUS = "tauri://focus", e.WINDOW_BLUR = "tauri://blur", e.WINDOW_SCALE_FACTOR_CHANGED = "tauri://scale-change", e.WINDOW_THEME_CHANGED = "tauri://theme-changed", e.WINDOW_CREATED = "tauri://window-created", e.WINDOW_SUSPENDED = "tauri://suspended", e.WINDOW_RESUMED = "tauri://resumed", e.WEBVIEW_CREATED = "tauri://webview-created", e.DRAG_ENTER = "tauri://drag-enter", e.DRAG_OVER = "tauri://drag-over", e.DRAG_DROP = "tauri://drag-drop", e.DRAG_LEAVE = "tauri://drag-leave";
})(s ||= {});
async function c(e, t) {
	window.__TAURI_EVENT_PLUGIN_INTERNALS__.unregisterListener(e, t), await a("plugin:event|unlisten", {
		event: e,
		eventId: t
	});
}
async function l(e, t, n) {
	return a("plugin:event|listen", {
		event: e,
		target: typeof n?.target == "string" ? {
			kind: "AnyLabel",
			label: n.target
		} : n?.target ?? { kind: "Any" },
		handler: i(t)
	}).then((t) => async () => c(e, t));
}
async function u(e, t, n) {
	return l(e, (n) => {
		c(e, n.id), t(n);
	}, n);
}
async function ee(e, t) {
	await a("plugin:event|emit", {
		event: e,
		payload: t
	});
}
async function te(e, t, n) {
	await a("plugin:event|emit_to", {
		target: typeof e == "string" ? {
			kind: "AnyLabel",
			label: e
		} : e,
		event: t,
		payload: n
	});
}
// node_modules/@seelen-ui/lib/esm/src/handlers/events.js
var d;
(function(e) {
	e.VirtualDesktopsChanged = "virtual-desktops::changed", e.GlobalFocusChanged = "global-focus-changed", e.GlobalMouseMove = "global-mouse-move", e.SystemMonitorsChanged = "system::monitors-changed", e.SystemLanguagesChanged = "system::languages-changed", e.SystemImeStateChanged = "system::ime-state-changed", e.SystemMonitorsBrightnessChanged = "system::monitors-brightness-changed", e.UserChanged = "user-changed", e.UserFolderChanged = "user::known-folder-changed", e.UserAppWindowsChanged = "user::windows-changed", e.UserAppWindowsPreviewsChanged = "user::windows-previews-changed", e.UserAppWindowsColorsChanged = "user::windows-colors-changed", e.MediaSessions = "media-sessions", e.MediaDevices = "media::devices", e.MediaInputs = "media-inputs", e.MediaOutputs = "media-outputs", e.MediaWaveform = "media::waveform", e.NetworkDefaultLocalIp = "network-default-local-ip", e.NetworkAdapters = "network-adapters", e.NetworkInternetConnection = "network-internet-connection", e.NetworkWlanScanned = "wlan-scanned", e.PowerStatus = "power-status", e.PowerMode = "power-mode", e.BatteriesStatus = "batteries-status", e.ColorsChanged = "colors-changed", e.SystemFontsChanged = "system::fonts-changed", e.WMSetReservation = "wm::set-reservation", e.WMForceRetiling = "wm::force-retiling", e.WMTreeChanged = "wm::tree-changed", e.StateSettingsChanged = "settings-changed", e.StateThemesChanged = "themes", e.StateIconPacksChanged = "icon-packs", e.StatePluginsChanged = "plugins-changed", e.StateWidgetsChanged = "widgets-changed", e.StateWallpapersChanged = "UserResources::wallpapers-changed", e.SystemTrayChanged = "system-tray::changed", e.StatePerformanceModeChanged = "state::performance-mode-changed", e.WidgetTriggered = "widget::triggered", e.RadiosChanged = "radio::changed", e.SystemDisksChanged = "system::disks-changed", e.SystemNetworkChanged = "system::network-changed", e.SystemMemoryChanged = "system::memory-changed", e.SystemCoresChanged = "system::cores-changed", e.BluetoothDevicesChanged = "bluetooth-devices-changed", e.StartMenuItemsChanged = "start-menu::items-changed", e.WegAddItem = "weg::add-item", e.WegItemsChanged = "weg::items-changed", e.TrashBinChanged = "trash-bin::changed", e.SeelenSessionChanged = "session::changed", e.SeelenBackupStatusChanged = "backup::status-changed", e.ClipboardDataChanged = "clipboard::data-changed", e.FocusAssistChanged = "focus-assist::changed", e.NotificationsModeChanged = "notifications::mode-changed", e.Notifications = "notifications", e.PluginEnabled = "plugin::enabled", e.ShortcutsPaused = "shortcuts::paused", e.WidgetDebugInfoChanged = "widget::debug-info-changed";
})(d ||= {});
// node_modules/@seelen-ui/lib/esm/src/handlers/commands.js
var f;
(function(e) {
	e.StateGetVirtualDesktops = "get_virtual_desktops", e.SwitchWorkspace = "switch_workspace", e.CreateWorkspace = "create_workspace", e.CreateWorkspaceRow = "create_workspace_row", e.DestroyWorkspace = "destroy_workspace", e.RenameWorkspace = "rename_workspace", e.MoveWindowToWorkspace = "move_window_to_workspace", e.WallpaperNext = "wallpaper_next", e.WallpaperPrev = "wallpaper_prev", e.WallpaperSaveThumbnail = "wallpaper_save_thumbnail", e.SetAsWallpaper = "set_as_wallpaper", e.LogFromWebview = "log_from_webview", e.OpenFile = "open_file", e.SelectFileOnExplorer = "select_file_on_explorer", e.Run = "run", e.SimulatePerm = "simulate_perm", e.IsDevMode = "is_dev_mode", e.IsAppxPackage = "is_appx_package", e.HasFixedRuntime = "has_fixed_runtime", e.GetFocusedApp = "get_focused_app", e.GetMousePosition = "get_mouse_position", e.GetKeyState = "get_key_state", e.GetUserEnvs = "get_user_envs", e.ShowStartMenu = "show_start_menu", e.GetIcon = "get_icon", e.ShowDesktop = "show_desktop", e.RequestToUserInputShortcut = "request_to_user_input_shortcut", e.CheckForUpdates = "check_for_updates", e.InstallLastAvailableUpdate = "install_last_available_update", e.SystemGetForegroundWindowColor = "get_foreground_window_color", e.SystemGetMonitors = "get_connected_monitors", e.SystemGetColors = "get_system_colors", e.SystemSetAccentColor = "set_system_accent_color", e.SystemGetLanguages = "get_system_languages", e.SystemSetKeyboardLayout = "set_system_keyboard_layout", e.SystemGetImeState = "get_ime_state", e.RegisterAppBar = "register_app_bar", e.UnregisterAppBar = "unregister_app_bar", e.StateGetDefaultSettings = "state_get_default_settings", e.StateGetDefaultMonitorSettings = "state_get_default_monitor_settings", e.StateGetDefaultWallpaperSettings = "state_get_default_wallpaper_settings", e.SetAutoStart = "set_auto_start", e.GetAutoStartStatus = "get_auto_start_status", e.RemoveResource = "remove_resource", e.StateGetThemes = "state_get_themes", e.StateGetWegItems = "state_get_weg_items", e.StateWriteWegItems = "state_write_weg_items", e.StateGetToolbarItems = "state_get_toolbar_items", e.StateWriteToolbarItems = "state_write_toolbar_items", e.StateGetSettings = "state_get_settings", e.StateWriteSettings = "state_write_settings", e.StateGetSettingsByApp = "state_get_settings_by_app", e.StateGetPlugins = "state_get_plugins", e.StateGetWidgets = "state_get_widgets", e.StateGetSystemShortcuts = "state_get_system_shortcuts", e.StateGetIconPacks = "state_get_icon_packs", e.StateGetWallpapers = "state_get_wallpapers", e.StateSetCustomIconPack = "state_add_icon_to_custom_icon_pack", e.StateDeleteCachedIcons = "state_delete_cached_icons", e.RegisterUserCustomAppIcon = "register_user_custom_app_icon", e.DeleteUserCustomAppIcon = "delete_user_custom_app_icon", e.StateRequestWallpaperAddition = "state_request_wallpaper_addition", e.StateGetPerformanceMode = "state_get_performance_mode", e.DebugGetWidgetsStatuses = "debug_get_widgets_statuses", e.DebugOpenDevTools = "debug_open_dev_tools", e.TriggerWidget = "trigger_widget", e.TriggerContextMenu = "trigger_context_menu", e.TriggerDialog = "trigger_dialog", e.SetCurrentWidgetStatus = "set_current_widget_status", e.GetSelfWindowId = "get_self_window_handle", e.SetSelfPosition = "set_self_position", e.SetSelfZOrder = "set_self_z_order", e.WriteFile = "write_data_file", e.ReadFile = "read_data_file", e.GetNativeShellWallpaper = "get_native_shell_wallpaper", e.SetNativeShellWallpaper = "set_native_shell_wallpaper", e.GetUser = "get_user", e.GetUserFolderContent = "get_user_folder_content", e.GetUserAppWindows = "get_user_app_windows", e.GetUserAppWindowsPreviews = "get_user_app_windows_previews", e.GetUserAppWindowsColors = "get_user_app_windows_colors", e.GetMediaDevices = "get_media_devices", e.GetMediaSessions = "get_media_sessions", e.MediaPrev = "media_prev", e.MediaTogglePlayPause = "media_toggle_play_pause", e.MediaNext = "media_next", e.MediaSeek = "media_seek", e.SetVolumeLevel = "set_volume_level", e.MediaToggleMute = "media_toggle_mute", e.MediaSetDefaultDevice = "media_set_default_device", e.GetMediaWaveform = "get_media_waveform", e.GetAllMonitorsBrightness = "get_all_monitors_brightness", e.SetMonitorBrightness = "set_monitor_brightness", e.GetPowerStatus = "get_power_status", e.GetPowerMode = "get_power_mode", e.GetBatteries = "get_batteries", e.LogOut = "log_out", e.Suspend = "suspend", e.Hibernate = "hibernate", e.Restart = "restart", e.Shutdown = "shutdown", e.Lock = "lock", e.WegCloseApp = "weg_close_app", e.WegKillApp = "weg_kill_app", e.WegToggleWindowState = "weg_toggle_window_state", e.WegPinItem = "weg_pin_item", e.WegImportPinnedTaskbarItems = "weg_import_pinned_taskbar_items", e.WmGetRenderTree = "wm_get_render_tree", e.SetAppWindowsPositions = "set_app_windows_positions", e.RequestFocus = "request_focus", e.WmSetStackActiveWindow = "wm_set_stack_active_window", e.WlanScan = "wlan_scan", e.WlanConnect = "wlan_connect", e.WlanDisconnect = "wlan_disconnect", e.WlanForget = "wlan_forget", e.GetNetworkDefaultLocalIp = "get_network_default_local_ip", e.GetNetworkAdapters = "get_network_adapters", e.GetNetworkInternetConnection = "get_network_internet_connection", e.GetSystemTrayIcons = "get_system_tray_icons", e.SendSystemTrayIconAction = "send_system_tray_icon_action", e.GetNotifications = "get_notifications", e.NotificationsClose = "notifications_close", e.NotificationsCloseAll = "notifications_close_all", e.ActivateNotification = "activate_notification", e.GetRadios = "get_radios", e.SetRadioState = "set_radios_state", e.GetSystemDisks = "get_system_disks", e.GetSystemNetwork = "get_system_network", e.GetSystemMemory = "get_system_memory", e.GetSystemCores = "get_system_cores", e.GetBluetoothDevices = "get_bluetooth_devices", e.StartBluetoothScanning = "start_bluetooth_scanning", e.StopBluetoothScanning = "stop_bluetooth_scanning", e.RequestPairBluetoothDevice = "request_pair_bluetooth_device", e.ConfirmBluetoothDevicePairing = "confirm_bluetooth_device_pairing", e.DisconnectBluetoothDevice = "disconnect_bluetooth_device", e.ConnectBluetoothDevice = "connect_bluetooth_device", e.ForgetBluetoothDevice = "forget_bluetooth_device", e.GetStartMenuItems = "get_start_menu_items", e.GetNativeStartMenu = "get_native_start_menu", e.GetTrashBinInfo = "get_trash_bin_info", e.TrashBinEmpty = "trash_bin_empty", e.GetSeelenSession = "get_seelen_session", e.SeelenLogin = "seelen_login", e.SeelenLogout = "seelen_logout", e.GetBackupStatus = "get_backup_status", e.ClipboardGetData = "clipboard_get_data", e.ClipboardDeleteEntry = "clipboard_delete_entry", e.ClipboardClearHistory = "clipboard_clear_history", e.ClipboardSetContent = "clipboard_set_content", e.ClipboardPaste = "clipboard_paste", e.ClipboardPinEntry = "clipboard_pin_entry", e.ClipboardUnpinEntry = "clipboard_unpin_entry", e.GetFonts = "get_fonts", e.GetFocusAssist = "get_focus_assist", e.SetFocusAssist = "set_focus_assist", e.GetNotificationsMode = "get_notifications_mode", e.SetNotificationsMode = "set_notifications_mode";
})(f ||= {});
// node_modules/@seelen-ui/lib/esm/src/handlers/mod.js
function p(...e) {
	let [t, n, r] = e;
	return a(t, n, r);
}
function ne(e, t, n) {
	return l(e, t, n);
}
// node_modules/@seelen-ui/lib/esm/src/utils/List.js
var re = class {
	inner;
	constructor(e) {
		if (this.inner = e, !e) throw Error("The inner array cannot be null or undefined.");
		if (!Array.isArray(e)) throw Error("The inner array must be an array.");
	}
	[Symbol.iterator]() {
		return this.inner[Symbol.iterator]();
	}
	get length() {
		return this.inner.length;
	}
	asArray() {
		return this.inner;
	}
	all() {
		return [...this.inner];
	}
};
// node_modules/@seelen-ui/lib/esm/src/utils/State.js
async function m(e, t, n) {
	return new e(await a(t, n));
}
function ie(e, t, n, r) {
	return l(n, (n) => {
		e(new t(n.payload));
	}, r);
}
var ae = oe(globalThis, {});
function oe(e, t) {
	return new Proxy(e, {
		get(n, r, i) {
			return r in t ? t[r] : e[r];
		},
		set(n, r, i) {
			return r in t && delete t[r], e[r] = i, !0;
		},
		deleteProperty(n, r) {
			let i = !1;
			return r in t && (delete t[r], i = !0), r in e && (delete e[r], i = !0), i;
		},
		ownKeys(n) {
			let r = Reflect.ownKeys(e), i = Reflect.ownKeys(t), a = new Set(i);
			return [...r.filter((e) => !a.has(e)), ...i];
		},
		defineProperty(n, r, i) {
			return r in t && delete t[r], Reflect.defineProperty(e, r, i), !0;
		},
		getOwnPropertyDescriptor(n, r) {
			return r in t ? Reflect.getOwnPropertyDescriptor(t, r) : Reflect.getOwnPropertyDescriptor(e, r);
		},
		has(n, r) {
			return r in t || r in e;
		}
	});
}
// node_modules/@seelen-ui/lib/esm/gen/types/UpdateChannel.js
var se;
(function(e) {
	e.Release = "Release", e.Beta = "Beta", e.Nightly = "Nightly";
})(se ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/SeelenWegMode.js
var ce;
(function(e) {
	e.FullWidth = "FullWidth", e.MinContent = "MinContent";
})(ce ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/FancyToolbarSide.js
var le;
(function(e) {
	e.Top = "Top", e.Bottom = "Bottom";
})(le ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ResourceAttribute.js
var ue;
(function(e) {
	e.NotWorking = "NotWorking", e.StaffLiked = "StaffLiked", e.Promoted = "Promoted";
})(ue ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastTemplateType.js
var de;
(function(e) {
	e.ToastImageAndText01 = "ToastImageAndText01", e.ToastImageAndText02 = "ToastImageAndText02", e.ToastImageAndText03 = "ToastImageAndText03", e.ToastImageAndText04 = "ToastImageAndText04", e.ToastText01 = "ToastText01", e.ToastText02 = "ToastText02", e.ToastText03 = "ToastText03", e.ToastText04 = "ToastText04", e.ToastGeneric = "ToastGeneric", e.Unknown = "Unknown";
})(de ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/AppBarEdge.js
var fe;
(function(e) {
	e.Top = "Top", e.Left = "Left", e.Bottom = "Bottom", e.Right = "Right";
})(fe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WegMiddleClickAction.js
var pe;
(function(e) {
	e.CloseApp = "CloseApp", e.OpenNewInstance = "OpenNewInstance";
})(pe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ResourceStatus.js
var me;
(function(e) {
	e.Draft = "Draft", e.Reviewing = "Reviewing", e.Rejected = "Rejected", e.Published = "Published", e.Deleted = "Deleted";
})(me ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/MatchingStrategy.js
var he;
(function(e) {
	e.Equals = "Equals", e.StartsWith = "StartsWith", e.EndsWith = "EndsWith", e.Contains = "Contains", e.Regex = "Regex";
})(he ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastImageCropType.js
var ge;
(function(e) {
	e.Circle = "Circle", e.Unknown = "Unknown";
})(ge ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastActionAfterActivationBehavior.js
var _e;
(function(e) {
	e.Default = "Default", e.PendingUpdate = "PendingUpdate", e.Unknown = "Unknown";
})(_e ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WidgetInstanceMode.js
var ve;
(function(e) {
	e.Single = "Single", e.Multiple = "Multiple", e.ReplicaByMonitor = "ReplicaByMonitor";
})(ve ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/TwmNodeKind.js
var ye;
(function(e) {
	e.Leaf = "Leaf", e.Stack = "Stack", e.Vertical = "Vertical", e.Horizontal = "Horizontal";
})(ye ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/AppExtraFlag.js
var be;
(function(e) {
	e.NoInteractive = "NoInteractive", e.WmFloat = "WmFloat", e.WmForce = "WmForce", e.WmUnmanage = "WmUnmanage", e.VdPinned = "VdPinned", e.Unknown = "Unknown";
})(be ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/PlaybackSpeed.js
var xe;
(function(e) {
	e.xDot25 = "xDot25", e.xDot5 = "xDot5", e.xDot75 = "xDot75", e.x1 = "x1", e.x1Dot25 = "x1Dot25", e.x1Dot5 = "x1Dot5", e.x1Dot75 = "x1Dot75", e.x2 = "x2";
})(xe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/MixBlendMode.js
var Se;
(function(e) {
	e.normal = "normal", e.multiply = "multiply", e.screen = "screen", e.overlay = "overlay", e.darken = "darken", e.lighten = "lighten", e["color-dodge"] = "color-dodge", e["color-burn"] = "color-burn", e["hard-light"] = "hard-light", e["soft-light"] = "soft-light", e.difference = "difference", e.exclusion = "exclusion", e.hue = "hue", e.saturation = "saturation", e.color = "color", e.luminosity = "luminosity", e["plus-darker"] = "plus-darker", e["plus-lighter"] = "plus-lighter";
})(Se ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ZOrder.js
var Ce;
(function(e) {
	e.TopMost = "TopMost", e.NoTopMost = "NoTopMost", e.Top = "Top", e.Bottom = "Bottom";
})(Ce ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/Alignment.js
var h;
(function(e) {
	e.Start = "Start", e.Center = "Center", e.End = "End";
})(h ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WidgetLoader.js
var we;
(function(e) {
	e.Legacy = "Legacy", e.InternalReact = "InternalReact", e.Internal = "Internal", e.ThirdParty = "ThirdParty";
})(we ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/CanvasSize.js
var Te;
(function(e) {
	e.Small = "Small", e.Medium = "Medium", e.Large = "Large";
})(Te ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/TwmReservation.js
var Ee;
(function(e) {
	e.Left = "Left", e.Right = "Right", e.Top = "Top", e.Bottom = "Bottom", e.Stack = "Stack", e.Float = "Float";
})(Ee ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WidgetPreset.js
var g;
(function(e) {
	e.None = "None", e.Desktop = "Desktop", e.Overlay = "Overlay", e.Popup = "Popup";
})(g ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WmDragBehavior.js
var De;
(function(e) {
	e.Sort = "Sort", e.Swap = "Swap";
})(De ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/HideMode.js
var Oe;
(function(e) {
	e.Never = "Never", e.Always = "Always", e.OnOverlap = "OnOverlap";
})(Oe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WallpaperKind.js
var ke;
(function(e) {
	e.Image = "Image", e.Video = "Video", e.Layered = "Layered", e.MediaPlayer = "MediaPlayer", e.Unsupported = "Unsupported";
})(ke ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/OldWegItemSubtype.js
var Ae;
(function(e) {
	e.File = "File", e.Folder = "Folder", e.App = "App", e.UnknownV2_1_6 = "UnknownV2_1_6";
})(Ae ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WegPinnedItemsVisibility.js
var je;
(function(e) {
	e.Always = "Always", e.WhenPrimary = "WhenPrimary";
})(je ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastDuration.js
var Me;
(function(e) {
	e.Short = "Short", e.Long = "Long", e.Unknown = "Unknown";
})(Me ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/NotificationsMode.js
var Ne;
(function(e) {
	e.All = "All", e.PriorityOnly = "PriorityOnly", e.AlarmsOnly = "AlarmsOnly";
})(Ne ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/FolderType.js
var Pe;
(function(e) {
	e.Recent = "Recent", e.Desktop = "Desktop", e.Downloads = "Downloads", e.Documents = "Documents", e.Music = "Music", e.Pictures = "Pictures", e.Videos = "Videos";
})(Pe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/TwmStackPolicy.js
var Fe;
(function(e) {
	e.Manual = "Manual", e.AutoWhenOverflow = "AutoWhenOverflow", e.Auto = "Auto";
})(Fe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/PowerMode.js
var Ie;
(function(e) {
	e.BatterySaver = "BatterySaver", e.BetterBattery = "BetterBattery", e.Balanced = "Balanced", e.HighPerformance = "HighPerformance", e.MaxPerformance = "MaxPerformance", e.GameMode = "GameMode", e.MixedReality = "MixedReality", e.Unknown = "Unknown";
})(Ie ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastInputType.js
var Le;
(function(e) {
	e.Text = "Text", e.Selection = "Selection", e.Unknown = "Unknown";
})(Le ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/MediaDeviceType.js
var Re;
(function(e) {
	e.input = "input", e.output = "output";
})(Re ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/RadioDeviceKind.js
var ze;
(function(e) {
	e.Other = "Other", e.WiFi = "WiFi", e.MobileBroadband = "MobileBroadband", e.Bluetooth = "Bluetooth", e.FM = "FM";
})(ze ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/Operand.js
var Be;
(function(e) {
	e["tiling-windows"] = "tiling-windows", e["is-reindexing"] = "is-reindexing";
})(Be ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastActionActivationType.js
var Ve;
(function(e) {
	e.Foreground = "Foreground", e.Background = "Background", e.Protocol = "Protocol", e.System = "System", e.Unknown = "Unknown";
})(Ve ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WidgetSelectSubtype.js
var He;
(function(e) {
	e.List = "List", e.Inline = "Inline";
})(He ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/SystrayIconAction.js
var Ue;
(function(e) {
	e.HoverEnter = "HoverEnter", e.HoverLeave = "HoverLeave", e.HoverMove = "HoverMove", e.LeftClick = "LeftClick", e.RightClick = "RightClick", e.MiddleClick = "MiddleClick", e.LeftDoubleClick = "LeftDoubleClick";
})(Ue ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ObjectPosition.js
var We;
(function(e) {
	e.top = "top", e.center = "center", e.bottom = "bottom", e.left = "left", e.right = "right";
})(We ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/StartOfWeek.js
var Ge;
(function(e) {
	e.Monday = "Monday", e.Sunday = "Sunday", e.Saturday = "Saturday";
})(Ge ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/TwmNodeLifetime.js
var Ke;
(function(e) {
	e.Temporal = "Temporal", e.Permanent = "Permanent";
})(Ke ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WmStackBarVisibility.js
var qe;
(function(e) {
	e.Always = "Always", e.AsNeeded = "AsNeeded";
})(qe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastActionPlacement.js
var Je;
(function(e) {
	e.ContextMenu = "ContextMenu", e.Unknown = "Unknown";
})(Je ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastActionButtonStyle.js
var Ye;
(function(e) {
	e.Sucess = "Sucess", e.Critical = "Critical", e.Unknown = "Unknown";
})(Ye ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WidgetStatus.js
var Xe;
(function(e) {
	e.Pending = "Pending", e.Creating = "Creating", e.Mounting = "Mounting", e.Ready = "Ready", e.CrashedOnCreation = "CrashedOnCreation", e.Restarting = "Restarting";
})(Xe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/AdapterStatus.js
var Ze;
(function(e) {
	e.up = "up", e.down = "down";
})(Ze ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/PerformanceMode.js
var Qe;
(function(e) {
	e.Disabled = "Disabled", e.Minimal = "Minimal", e.Extreme = "Extreme";
})(Qe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/MultimonitorBehaviour.js
var $e;
(function(e) {
	e.PerMonitor = "PerMonitor", e.Extend = "Extend";
})($e ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/SeelenWegSide.js
var et;
(function(e) {
	e.Left = "Left", e.Right = "Right", e.Top = "Top", e.Bottom = "Bottom";
})(et ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/Comparator.js
var tt;
(function(e) {
	e.eq = "eq", e.ne = "ne", e.lt = "lt", e.le = "le", e.gt = "gt", e.ge = "ge";
})(tt ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ResourceKind.js
var nt;
(function(e) {
	e.Theme = "Theme", e.IconPack = "IconPack", e.Widget = "Widget", e.Plugin = "Plugin", e.Wallpaper = "Wallpaper", e.SoundPack = "SoundPack";
})(nt ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WegTemporalItemsVisibility.js
var rt;
(function(e) {
	e.All = "All", e.OnMonitor = "OnMonitor";
})(rt ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/AppIdentifierType.js
var it;
(function(e) {
	e.Exe = "Exe", e.Class = "Class", e.Title = "Title", e.Path = "Path";
})(it ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ObjectFit.js
var at;
(function(e) {
	e.fill = "fill", e.contain = "contain", e.cover = "cover";
})(at ||= {}), new TextEncoder();
var ot = {
	base32: new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"),
	base32hex: new TextEncoder().encode("0123456789ABCDEFGHIJKLMNOPQRSTUV"),
	base32crockford: new TextEncoder().encode("0123456789ABCDEFGHJKMNPQRSTVWXYZ")
}, st = {
	base32: (/* @__PURE__ */ new Uint8Array(128)).fill(32),
	base32hex: (/* @__PURE__ */ new Uint8Array(128)).fill(32),
	base32crockford: (/* @__PURE__ */ new Uint8Array(128)).fill(32)
};
ot.base32.forEach((e, t) => st.base32[e] = t), ot.base32hex.forEach((e, t) => st.base32hex[e] = t), ot.base32crockford.forEach((e, t) => st.base32crockford[e] = t);
var ct = new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"), lt = (/* @__PURE__ */ new Uint8Array(128)).fill(32);
ct.forEach((e, t) => lt[e] = t), "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz".split("");
var ut = {
	base64: new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"),
	base64url: new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_")
}, dt = {
	base64: (/* @__PURE__ */ new Uint8Array(128)).fill(64),
	base64url: (/* @__PURE__ */ new Uint8Array(128)).fill(64)
};
ut.base64.forEach((e, t) => dt.base64[e] = t), ut.base64url.forEach((e, t) => dt.base64url[e] = t);
function ft(e, t, n, r, i) {
	for (let t = e.length - 2; t < e.length; ++t) if (e[t] === i) {
		for (let n = t + 1; n < e.length; ++n) if (e[n] !== i) throw TypeError(`Cannot decode input as base64: Invalid character (${String.fromCharCode(e[n])})`);
		e = e.subarray(0, t);
		break;
	}
	if ((e.length - n) % 4 == 1) throw RangeError(`Cannot decode input as base64: Length (${e.length - n}), excluding padding, must not have a remainder of 1 when divided by 4`);
	for (t += 3; t < e.length; t += 4) {
		let i = _(e[t - 3], r) << 18 | _(e[t - 2], r) << 12 | _(e[t - 1], r) << 6 | _(e[t], r);
		e[n++] = i >> 16, e[n++] = i >> 8 & 255, e[n++] = i & 255;
	}
	switch (t) {
		case e.length + 1: {
			let i = _(e[t - 3], r) << 18 | _(e[t - 2], r) << 12;
			e[n++] = i >> 16;
			break;
		}
		case e.length: {
			let i = _(e[t - 3], r) << 18 | _(e[t - 2], r) << 12 | _(e[t - 1], r) << 6;
			e[n++] = i >> 16, e[n++] = i >> 8 & 255;
			break;
		}
	}
	return n;
}
function _(e, t) {
	let n = t[e] ?? 64;
	if (n === 64) throw TypeError(`Cannot decode input as base64: Invalid character (${String.fromCharCode(e)})`);
	return n;
}
var pt = new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"), mt = (/* @__PURE__ */ new Uint8Array(128)).fill(64);
pt.forEach((e, t) => mt[e] = t);
// node_modules/@seelen-ui/lib/esm/deps/jsr.io/@std/encoding/1.0.11/base64url.js
var ht = 61, gt = new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"), _t = (/* @__PURE__ */ new Uint8Array(128)).fill(64);
gt.forEach((e, t) => _t[e] = t);
function vt(e) {
	let t = new TextEncoder().encode(e);
	return new Uint8Array(t.buffer.transfer(ft(t, 0, 0, _t, ht)));
}
// node_modules/@seelen-ui/lib/esm/deps/jsr.io/@std/encoding/1.0.11/_common16.js
var yt = new TextEncoder().encode("0123456789abcdef"), bt = (/* @__PURE__ */ new Uint8Array(128)).fill(16);
yt.forEach((e, t) => bt[e] = t), new TextEncoder().encode("ABCDEF").forEach((e, t) => bt[e] = t + 10);
// node_modules/@seelen-ui/lib/esm/deps/jsr.io/@std/encoding/1.0.11/hex.js
var xt = new TextEncoder().encode("0123456789abcdef"), St = (/* @__PURE__ */ new Uint8Array(128)).fill(16);
xt.forEach((e, t) => St[e] = t), new TextEncoder().encode("ABCDEF").forEach((e, t) => St[e] = t + 10);
// node_modules/@seelen-ui/lib/esm/deps/jsr.io/@std/encoding/1.0.11/varint.js
var Ct = /* @__PURE__ */ new ArrayBuffer(8);
new Uint32Array(Ct), new BigUint64Array(Ct);
// node_modules/@seelen-ui/lib/esm/src/utils/async.js
function v(e, t) {
	let n = null, r = null, i = (...i) => {
		r = i, n && clearTimeout(n), n = setTimeout(() => {
			r &&= (e(...r), null), n = null;
		}, t);
	};
	return i.cancel = () => {
		n &&= (clearTimeout(n), null), r = null;
	}, i.flush = () => {
		n &&= (clearTimeout(n), null), r &&= (e(...r), null);
	}, i.pending = () => n !== null, i;
}
var wt = class {
	_rawValue;
	constructor(e) {
		this._rawValue = e;
	}
	lock = null;
	async acquire() {
		for (; this.lock;) await this.lock.__promise;
		let e, t, n = new Promise((n, r) => {
			e = n, t = r;
		});
		return this.lock = {
			__promise: n,
			__resolve: e,
			__reject: t
		}, new Tt(this._rawValue, () => {
			this.lock = null, e();
		});
	}
	async runExclusive(e) {
		let t = await this.acquire();
		try {
			return await e(t.value);
		} finally {
			t.release();
		}
	}
}, Tt = class {
	value;
	release;
	constructor(e, t) {
		this.value = e, this.release = t;
	}
}, y = { value: [] };
async function Et() {
	y.value = await p(f.SystemGetMonitors), ne(d.SystemMonitorsChanged, ({ payload: e }) => {
		y.value = e;
	});
}
function Dt(e, t) {
	return y.value.find((n) => n.rect.left <= e && e < n.rect.right && n.rect.top <= t && t < n.rect.bottom);
}
function Ot() {
	return y.value.find((e) => e.isPrimary);
}
function kt({ frame: { x: e, y: t, width: n, height: r }, originX: i, originY: a }) {
	i === h.Center ? e -= n / 2 : i === h.End && (e -= n), a === h.Center ? t -= r / 2 : a === h.End && (t -= r);
	let o = At({
		x: e,
		y: t,
		width: n,
		height: r
	});
	return {
		x: Math.round(o.x),
		y: Math.round(o.y),
		width: Math.round(o.width),
		height: Math.round(o.height)
	};
}
function At({ x: e, y: t, width: n, height: r }) {
	let i = Dt(Math.round(e), Math.round(t)) || Ot();
	if (i) {
		n = Math.min(n, i.rect.right - i.rect.left), r = Math.min(r, i.rect.bottom - i.rect.top);
		let a = e + n, o = t + r;
		e < i.rect.left && (e = i.rect.left), t < i.rect.top && (t = i.rect.top), a > i.rect.right && (e = i.rect.right - n), o > i.rect.bottom && (t = i.rect.bottom - r);
	}
	return {
		x: e,
		y: t,
		width: n,
		height: r
	};
}
var b = new wt(new class {
	x = 0;
	y = 0;
	width = 0;
	height = 0;
	async init(e) {
		let { width: t, height: n } = await e.window.outerSize(), { x: r, y: i } = await e.window.outerPosition();
		this.width = t, this.height = n, this.x = r, this.y = i, e.window.onResized((e) => {
			b.runExclusive((t) => {
				t.width = e.payload.width, t.height = e.payload.height;
			});
		}), e.window.onMoved((e) => {
			b.runExclusive((t) => {
				t.x = e.payload.x, t.y = e.payload.y;
			});
		});
	}
}()), jt = class {
	widget;
	element;
	fitOnScreen;
	originX;
	originY;
	constructor(e, t, n) {
		this.widget = e, this.element = t, this.fitOnScreen = n, this.execute = this.execute.bind(this), this.setup();
	}
	setup() {
		this.widget.window.setResizable(!1), this.widget.onTrigger(({ alignX: e, alignY: t }) => {
			b.runExclusive(() => {
				this.originX = e, this.originY = t;
			});
		});
		let e = new ResizeObserver(this.execute);
		return e.observe(this.element, { box: "border-box" }), () => {
			e.disconnect();
		};
	}
	async execute() {
		let e = await b.acquire(), { x: t, y: n, width: r, height: i } = e.value, a = {
			x: t,
			y: n,
			width: Math.ceil(this.element.scrollWidth * globalThis.window.devicePixelRatio),
			height: Math.ceil(this.element.scrollHeight * globalThis.window.devicePixelRatio)
		}, o = a.width - r, s = a.height - i;
		if (o === 0 && s === 0) e.release();
		else {
			this.originX === h.Center ? a.x -= o / 2 : this.originX === h.End && (a.x -= o), this.originY === h.Center ? a.y -= s / 2 : this.originY === h.End && (a.y -= s), this.fitOnScreen && (a = At(a));
			try {
				await this.widget.__unsafe_setPosition({
					left: a.x,
					top: a.y,
					right: a.x + a.width,
					bottom: a.y + a.height
				}, e.value);
			} finally {
				e.release();
			}
		}
	}
}, x = class {
	#e;
	#t = [];
	#n = [];
	constructor(e) {
		let t = document.getElementById(e);
		t || (t = document.createElement("style"), t.id = e, document.head.appendChild(t)), this.#e = t;
	}
	addVariable(e, t) {
		this.#t.push([e, t]);
	}
	addStyle(e) {
		this.#n.push(e);
	}
	clear() {
		this.#t = [], this.#n = [];
	}
	applyToDocument() {
		let e = this.#t.map(([e, t]) => `${e}: ${t};`).join("\n");
		this.#e.textContent = `:root {\n${e}\n}\n\n`, this.#e.textContent += this.#n.join("\n\n/* -=-=-=-=-=-=-=-=- */\n\n");
	}
}, Mt = class {
	inner;
	constructor(e) {
		this.inner = e;
	}
	static getAsync() {
		return m(this, f.SystemGetColors);
	}
	static onChange(e) {
		return ie(e, this, d.ColorsChanged);
	}
	setAsCssVariables() {
		let e = new x("@deprecated/system-colors"), t = new x("@runtime/system-colors");
		for (let [n, r] of Object.entries(this.inner)) {
			let i = new Nt(r), { r: a, g: o, b: s } = r, c = n.replace("_", "-");
			e.addVariable(`--config-${c}-color`, i.toHexString()), e.addVariable(`--config-${c}-color-rgb`, `${a}, ${o}, ${s}`), c.startsWith("accent") && t.addVariable(`--system-${c}-color`, i.toHexString());
		}
		e.applyToDocument(), t.applyToDocument();
	}
}, Nt = class e {
	constructor(e) {
		this.r = e.r, this.g = e.g, this.b = e.b, this.a = e.a;
	}
	static random() {
		return new e({
			r: Math.floor(Math.random() * 255),
			g: Math.floor(Math.random() * 255),
			b: Math.floor(Math.random() * 255),
			a: 255
		});
	}
	static fromHex(t) {
		t.startsWith("#") && (t = t.slice(1)), t.length === 3 && (t = t.split("").map((e) => `${e}${e}`).join("")), t.length === 6 && (t = t.padStart(8, "f"));
		let n = parseInt(t.replace("#", ""), 16);
		return new e({
			r: n >> 24 & 255,
			g: n >> 16 & 255,
			b: n >> 8 & 255,
			a: n & 255
		});
	}
	toHexString() {
		return "#" + this.r.toString(16).padStart(2, "0") + this.g.toString(16).padStart(2, "0") + this.b.toString(16).padStart(2, "0") + (this.a === 255 ? "" : this.a.toString(16).padStart(2, "0"));
	}
	getRuntimeStyleSheet() {
		let e = "slu-lib-runtime-color-variables", t = document.getElementById(e);
		return t || (t = document.createElement("style"), t.id = e, t.textContent = ":root {\n}", document.head.appendChild(t)), t;
	}
	insertIntoStyleSheet(e) {
		let t = this.getRuntimeStyleSheet(), n = t.textContent.split("\n");
		n.pop();
		for (let [t, r] of Object.entries(e)) {
			let e = n.findIndex((e) => e.startsWith(t));
			e === -1 ? n.push(`${t}: ${r};`) : n[e] = `${t}: ${r};`;
		}
		n.push("}"), t.textContent = n.join("\n");
	}
	setAsCssVariable(e) {
		let t = e.replace("_", "-").replace(/[^a-zA-Z0-9\-]/g, "").toLowerCase();
		this.insertIntoStyleSheet({ [`--color-${t}`]: this.toHexString() });
	}
	calcLuminance(e) {
		if (e) {
			let e = this.r ** 2.2, t = this.g ** 2.2, n = this.b ** 2.2;
			return (.299 * e + .587 * t + .114 * n) ** (1 / 2.2);
		}
		return .2126 * this.r + .7152 * this.g + .0722 * this.b;
	}
	complementary() {
		return new e({
			r: 255 - this.r,
			g: 255 - this.g,
			b: 255 - this.b,
			a: this.a
		});
	}
}, S = class {
	inner;
	constructor(e) {
		this.inner = e, Object.assign(this, this.inner);
	}
	static default() {
		return m(this, f.StateGetDefaultSettings);
	}
	static getAsync() {
		return m(this, f.StateGetSettings);
	}
	static onChange(e) {
		return ie(e, this, d.StateSettingsChanged);
	}
	static loadCustom(e) {
		return m(this, f.StateGetSettings, { path: e });
	}
	getCurrentWidgetConfig() {
		let e = A.getCurrent(), t = e.id, { monitorId: n, instanceId: r } = e.decoded, i = this.inner.byWidget[t], a = r ? i?.$instances?.[r] : void 0, o = n ? this.inner.monitorsV3[n]?.byWidget[t] : void 0;
		return {
			...e.getDefaultConfig(),
			...i || {},
			...a || {},
			...o || {}
		};
	}
	save() {
		return p(f.StateWriteSettings, { settings: this.inner });
	}
};
// node_modules/@seelen-ui/lib/esm/src/state/theme/theming.js
async function Pt() {
	let e = await S.getAsync(), t = await sn.getAsync();
	await sn.onChange((n) => {
		t = n, t.applyToDocument(e.activeThemes, e.byTheme);
	}), await S.onChange((n) => {
		e = n, t.applyToDocument(e.activeThemes, e.byTheme);
	}), It(), Lt(), (await Mt.getAsync()).setAsCssVariables(), await Mt.onChange((e) => e.setAsCssVariables()), t.applyToDocument(e.activeThemes, e.byTheme);
}
var Ft = "\nhtml[data-animations-off] *,\nhtml[data-animations-off] *::before,\nhtml[data-animations-off] *::after {\n  animation-duration: 0.001ms !important;\n  animation-iteration-count: 1 !important;\n  animation-delay: 0s !important;\n\n  transition-duration: 0.001ms !important;\n  transition-delay: 0s !important;\n\n  scroll-behavior: auto !important;\n}";
function It() {
	let e = new x("@static/performance");
	e.addStyle(Ft), e.applyToDocument();
}
function Lt() {
	Rt(), setInterval(Rt, 6e4);
}
function Rt() {
	let e = /* @__PURE__ */ new Date(), t = navigator.language, n = e.getHours(), r = e.getMinutes(), i = new Intl.DateTimeFormat(t, { weekday: "long" }).format(e), a = new Intl.DateTimeFormat(t, { month: "long" }).format(e), o = e.getDate(), s = e.getMonth() + 1, c = e.getFullYear(), l = new x("@runtime/date-variables");
	l.addVariable("--date-hour", String(n)), l.addVariable("--date-minute", String(r)), l.addVariable("--date-day-name", i), l.addVariable("--date-month-name", a), l.addVariable("--date-day", String(o)), l.addVariable("--date-month", String(s)), l.addVariable("--date-year", String(c)), l.applyToDocument();
}
// node_modules/@seelen-ui/lib/esm/src/state/widget/performance.js
async function zt() {
	Bt(await p(f.StateGetPerformanceMode)), ne(d.StatePerformanceModeChanged, (e) => {
		Bt(e.payload);
	});
}
function Bt(e) {
	let t = document.documentElement;
	e === Qe.Extreme ? t.setAttribute("data-animations-off", "") : t.removeAttribute("data-animations-off");
}
// node_modules/@tauri-apps/api/dpi.js
var Vt = class {
	constructor(...e) {
		this.type = "Logical", e.length === 1 ? "Logical" in e[0] ? (this.width = e[0].Logical.width, this.height = e[0].Logical.height) : (this.width = e[0].width, this.height = e[0].height) : (this.width = e[0], this.height = e[1]);
	}
	toPhysical(e) {
		return new C(this.width * e, this.height * e);
	}
	[r]() {
		return {
			width: this.width,
			height: this.height
		};
	}
	toJSON() {
		return this[r]();
	}
}, C = class {
	constructor(...e) {
		this.type = "Physical", e.length === 1 ? "Physical" in e[0] ? (this.width = e[0].Physical.width, this.height = e[0].Physical.height) : (this.width = e[0].width, this.height = e[0].height) : (this.width = e[0], this.height = e[1]);
	}
	toLogical(e) {
		return new Vt(this.width / e, this.height / e);
	}
	[r]() {
		return {
			width: this.width,
			height: this.height
		};
	}
	toJSON() {
		return this[r]();
	}
}, w = class {
	constructor(e) {
		this.size = e;
	}
	toLogical(e) {
		return this.size instanceof Vt ? this.size : this.size.toLogical(e);
	}
	toPhysical(e) {
		return this.size instanceof C ? this.size : this.size.toPhysical(e);
	}
	[r]() {
		return { [`${this.size.type}`]: {
			width: this.size.width,
			height: this.size.height
		} };
	}
	toJSON() {
		return this[r]();
	}
}, Ht = class {
	constructor(...e) {
		this.type = "Logical", e.length === 1 ? "Logical" in e[0] ? (this.x = e[0].Logical.x, this.y = e[0].Logical.y) : (this.x = e[0].x, this.y = e[0].y) : (this.x = e[0], this.y = e[1]);
	}
	toPhysical(e) {
		return new T(this.x * e, this.y * e);
	}
	[r]() {
		return {
			x: this.x,
			y: this.y
		};
	}
	toJSON() {
		return this[r]();
	}
}, T = class {
	constructor(...e) {
		this.type = "Physical", e.length === 1 ? "Physical" in e[0] ? (this.x = e[0].Physical.x, this.y = e[0].Physical.y) : (this.x = e[0].x, this.y = e[0].y) : (this.x = e[0], this.y = e[1]);
	}
	toLogical(e) {
		return new Ht(this.x / e, this.y / e);
	}
	[r]() {
		return {
			x: this.x,
			y: this.y
		};
	}
	toJSON() {
		return this[r]();
	}
}, E = class {
	constructor(e) {
		this.position = e;
	}
	toLogical(e) {
		return this.position instanceof Ht ? this.position : this.position.toLogical(e);
	}
	toPhysical(e) {
		return this.position instanceof T ? this.position : this.position.toPhysical(e);
	}
	[r]() {
		return { [`${this.position.type}`]: {
			x: this.position.x,
			y: this.position.y
		} };
	}
	toJSON() {
		return this[r]();
	}
}, Ut = class e extends o {
	constructor(e) {
		super(e);
	}
	static async new(t, n, r) {
		return a("plugin:image|new", {
			rgba: t,
			width: n,
			height: r
		}).then((t) => new e(t));
	}
	static async fromBytes(t) {
		return a("plugin:image|from_bytes", { bytes: t }).then((t) => new e(t));
	}
	static async fromPath(t) {
		return a("plugin:image|from_path", { path: t }).then((t) => new e(t));
	}
	async rgba() {
		return a("plugin:image|rgba", { rid: this.rid }).then((e) => new Uint8Array(e));
	}
	async size() {
		return a("plugin:image|size", { rid: this.rid });
	}
};
function Wt(e) {
	return e == null ? null : typeof e == "string" ? e : e instanceof Ut ? e.rid : e;
}
// node_modules/@tauri-apps/api/window.js
var Gt;
(function(e) {
	e[e.Critical = 1] = "Critical", e[e.Informational = 2] = "Informational";
})(Gt ||= {});
var Kt = class {
	constructor(e) {
		this._preventDefault = !1, this.event = e.event, this.id = e.id;
	}
	preventDefault() {
		this._preventDefault = !0;
	}
	isPreventDefault() {
		return this._preventDefault;
	}
}, qt;
(function(e) {
	e.None = "none", e.Normal = "normal", e.Indeterminate = "indeterminate", e.Paused = "paused", e.Error = "error";
})(qt ||= {});
function Jt() {
	return new D(window.__TAURI_INTERNALS__.metadata.currentWindow.label, { skip: !0 });
}
async function Yt() {
	return a("plugin:window|get_all_windows").then((e) => e.map((e) => new D(e, { skip: !0 })));
}
var Xt = ["tauri://created", "tauri://error"], D = class {
	constructor(e, t = {}) {
		this.label = e, this.listeners = Object.create(null), t?.skip || a("plugin:window|create", { options: {
			...t,
			parent: typeof t.parent == "string" ? t.parent : t.parent?.label,
			label: e
		} }).then(async () => this.emit("tauri://created")).catch(async (e) => this.emit("tauri://error", e));
	}
	static async getByLabel(e) {
		return (await Yt()).find((t) => t.label === e) ?? null;
	}
	static getCurrent() {
		return Jt();
	}
	static async getAll() {
		return Yt();
	}
	static async getFocusedWindow() {
		for (let e of await Yt()) if (await e.isFocused()) return e;
		return null;
	}
	async listen(e, t) {
		return this._handleTauriEvent(e, t) ? () => {
			let n = this.listeners[e];
			n.splice(n.indexOf(t), 1);
		} : l(e, t, { target: {
			kind: "Window",
			label: this.label
		} });
	}
	async once(e, t) {
		return this._handleTauriEvent(e, t) ? () => {
			let n = this.listeners[e];
			n.splice(n.indexOf(t), 1);
		} : u(e, t, { target: {
			kind: "Window",
			label: this.label
		} });
	}
	async emit(e, t) {
		if (Xt.includes(e)) for (let n of this.listeners[e] || []) n({
			event: e,
			id: -1,
			payload: t
		});
		else return ee(e, t);
	}
	async emitTo(e, t, n) {
		if (Xt.includes(t)) for (let e of this.listeners[t] || []) e({
			event: t,
			id: -1,
			payload: n
		});
		else return te(e, t, n);
	}
	_handleTauriEvent(e, t) {
		return Xt.includes(e) ? (e in this.listeners ? this.listeners[e].push(t) : this.listeners[e] = [t], !0) : !1;
	}
	async scaleFactor() {
		return a("plugin:window|scale_factor", { label: this.label });
	}
	async innerPosition() {
		return a("plugin:window|inner_position", { label: this.label }).then((e) => new T(e));
	}
	async outerPosition() {
		return a("plugin:window|outer_position", { label: this.label }).then((e) => new T(e));
	}
	async innerSize() {
		return a("plugin:window|inner_size", { label: this.label }).then((e) => new C(e));
	}
	async outerSize() {
		return a("plugin:window|outer_size", { label: this.label }).then((e) => new C(e));
	}
	async isFullscreen() {
		return a("plugin:window|is_fullscreen", { label: this.label });
	}
	async isMinimized() {
		return a("plugin:window|is_minimized", { label: this.label });
	}
	async isMaximized() {
		return a("plugin:window|is_maximized", { label: this.label });
	}
	async isFocused() {
		return a("plugin:window|is_focused", { label: this.label });
	}
	async isDecorated() {
		return a("plugin:window|is_decorated", { label: this.label });
	}
	async isResizable() {
		return a("plugin:window|is_resizable", { label: this.label });
	}
	async isMaximizable() {
		return a("plugin:window|is_maximizable", { label: this.label });
	}
	async isMinimizable() {
		return a("plugin:window|is_minimizable", { label: this.label });
	}
	async isClosable() {
		return a("plugin:window|is_closable", { label: this.label });
	}
	async isVisible() {
		return a("plugin:window|is_visible", { label: this.label });
	}
	async title() {
		return a("plugin:window|title", { label: this.label });
	}
	async theme() {
		return a("plugin:window|theme", { label: this.label });
	}
	async isAlwaysOnTop() {
		return a("plugin:window|is_always_on_top", { label: this.label });
	}
	async activityName() {
		return a("plugin:window|activity_name", { label: this.label });
	}
	async sceneIdentifier() {
		return a("plugin:window|scene_identifier", { label: this.label });
	}
	async center() {
		return a("plugin:window|center", { label: this.label });
	}
	async requestUserAttention(e) {
		let t = null;
		return e && (t = e === Gt.Critical ? { type: "Critical" } : { type: "Informational" }), a("plugin:window|request_user_attention", {
			label: this.label,
			value: t
		});
	}
	async setResizable(e) {
		return a("plugin:window|set_resizable", {
			label: this.label,
			value: e
		});
	}
	async setEnabled(e) {
		return a("plugin:window|set_enabled", {
			label: this.label,
			value: e
		});
	}
	async isEnabled() {
		return a("plugin:window|is_enabled", { label: this.label });
	}
	async setMaximizable(e) {
		return a("plugin:window|set_maximizable", {
			label: this.label,
			value: e
		});
	}
	async setMinimizable(e) {
		return a("plugin:window|set_minimizable", {
			label: this.label,
			value: e
		});
	}
	async setClosable(e) {
		return a("plugin:window|set_closable", {
			label: this.label,
			value: e
		});
	}
	async setTitle(e) {
		return a("plugin:window|set_title", {
			label: this.label,
			value: e
		});
	}
	async maximize() {
		return a("plugin:window|maximize", { label: this.label });
	}
	async unmaximize() {
		return a("plugin:window|unmaximize", { label: this.label });
	}
	async toggleMaximize() {
		return a("plugin:window|toggle_maximize", { label: this.label });
	}
	async minimize() {
		return a("plugin:window|minimize", { label: this.label });
	}
	async unminimize() {
		return a("plugin:window|unminimize", { label: this.label });
	}
	async show() {
		return a("plugin:window|show", { label: this.label });
	}
	async hide() {
		return a("plugin:window|hide", { label: this.label });
	}
	async close() {
		return a("plugin:window|close", { label: this.label });
	}
	async destroy() {
		return a("plugin:window|destroy", { label: this.label });
	}
	async setDecorations(e) {
		return a("plugin:window|set_decorations", {
			label: this.label,
			value: e
		});
	}
	async setShadow(e) {
		return a("plugin:window|set_shadow", {
			label: this.label,
			value: e
		});
	}
	async setEffects(e) {
		return a("plugin:window|set_effects", {
			label: this.label,
			value: e
		});
	}
	async clearEffects() {
		return a("plugin:window|set_effects", {
			label: this.label,
			value: null
		});
	}
	async setAlwaysOnTop(e) {
		return a("plugin:window|set_always_on_top", {
			label: this.label,
			value: e
		});
	}
	async setAlwaysOnBottom(e) {
		return a("plugin:window|set_always_on_bottom", {
			label: this.label,
			value: e
		});
	}
	async setContentProtected(e) {
		return a("plugin:window|set_content_protected", {
			label: this.label,
			value: e
		});
	}
	async setSize(e) {
		return a("plugin:window|set_size", {
			label: this.label,
			value: e instanceof w ? e : new w(e)
		});
	}
	async setMinSize(e) {
		return a("plugin:window|set_min_size", {
			label: this.label,
			value: e instanceof w ? e : e ? new w(e) : null
		});
	}
	async setMaxSize(e) {
		return a("plugin:window|set_max_size", {
			label: this.label,
			value: e instanceof w ? e : e ? new w(e) : null
		});
	}
	async setSizeConstraints(e) {
		function t(e) {
			return e ? { Logical: e } : null;
		}
		return a("plugin:window|set_size_constraints", {
			label: this.label,
			value: {
				minWidth: t(e?.minWidth),
				minHeight: t(e?.minHeight),
				maxWidth: t(e?.maxWidth),
				maxHeight: t(e?.maxHeight)
			}
		});
	}
	async setPosition(e) {
		return a("plugin:window|set_position", {
			label: this.label,
			value: e instanceof E ? e : new E(e)
		});
	}
	async setFullscreen(e) {
		return a("plugin:window|set_fullscreen", {
			label: this.label,
			value: e
		});
	}
	async setFullscreenOnMonitor(e) {
		return a("plugin:window|set_fullscreen_on_monitor", {
			label: this.label,
			value: e
		});
	}
	async setSimpleFullscreen(e) {
		return a("plugin:window|set_simple_fullscreen", {
			label: this.label,
			value: e
		});
	}
	async setFocus() {
		return a("plugin:window|set_focus", { label: this.label });
	}
	async setFocusable(e) {
		return a("plugin:window|set_focusable", {
			label: this.label,
			value: e
		});
	}
	async setIcon(e) {
		return a("plugin:window|set_icon", {
			label: this.label,
			value: Wt(e)
		});
	}
	async setSkipTaskbar(e) {
		return a("plugin:window|set_skip_taskbar", {
			label: this.label,
			value: e
		});
	}
	async setCursorGrab(e) {
		return a("plugin:window|set_cursor_grab", {
			label: this.label,
			value: e
		});
	}
	async setCursorVisible(e) {
		return a("plugin:window|set_cursor_visible", {
			label: this.label,
			value: e
		});
	}
	async setCursorIcon(e) {
		return a("plugin:window|set_cursor_icon", {
			label: this.label,
			value: e
		});
	}
	async setBackgroundColor(e) {
		return a("plugin:window|set_background_color", {
			label: this.label,
			value: e
		});
	}
	async setCursorPosition(e) {
		return a("plugin:window|set_cursor_position", {
			label: this.label,
			value: e instanceof E ? e : new E(e)
		});
	}
	async setIgnoreCursorEvents(e) {
		return a("plugin:window|set_ignore_cursor_events", {
			label: this.label,
			value: e
		});
	}
	async startDragging() {
		return a("plugin:window|start_dragging", { label: this.label });
	}
	async startResizeDragging(e) {
		return a("plugin:window|start_resize_dragging", {
			label: this.label,
			value: e
		});
	}
	async setBadgeCount(e) {
		return a("plugin:window|set_badge_count", {
			label: this.label,
			value: e
		});
	}
	async setBadgeLabel(e) {
		return a("plugin:window|set_badge_label", {
			label: this.label,
			value: e
		});
	}
	async setOverlayIcon(e) {
		return a("plugin:window|set_overlay_icon", {
			label: this.label,
			value: e ? Wt(e) : void 0
		});
	}
	async setProgressBar(e) {
		return a("plugin:window|set_progress_bar", {
			label: this.label,
			value: e
		});
	}
	async setVisibleOnAllWorkspaces(e) {
		return a("plugin:window|set_visible_on_all_workspaces", {
			label: this.label,
			value: e
		});
	}
	async setTitleBarStyle(e) {
		return a("plugin:window|set_title_bar_style", {
			label: this.label,
			value: e
		});
	}
	async setTheme(e) {
		return a("plugin:window|set_theme", {
			label: this.label,
			value: e
		});
	}
	async onResized(e) {
		return this.listen(s.WINDOW_RESIZED, (t) => {
			t.payload = new C(t.payload), e(t);
		});
	}
	async onMoved(e) {
		return this.listen(s.WINDOW_MOVED, (t) => {
			t.payload = new T(t.payload), e(t);
		});
	}
	async onCloseRequested(e) {
		return this.listen(s.WINDOW_CLOSE_REQUESTED, async (t) => {
			let n = new Kt(t);
			await e(n), n.isPreventDefault() || await this.destroy();
		});
	}
	async onDragDropEvent(e) {
		let t = await this.listen(s.DRAG_ENTER, (t) => {
			e({
				...t,
				payload: {
					type: "enter",
					paths: t.payload.paths,
					position: new T(t.payload.position)
				}
			});
		}), n = await this.listen(s.DRAG_OVER, (t) => {
			e({
				...t,
				payload: {
					type: "over",
					position: new T(t.payload.position)
				}
			});
		}), r = await this.listen(s.DRAG_DROP, (t) => {
			e({
				...t,
				payload: {
					type: "drop",
					paths: t.payload.paths,
					position: new T(t.payload.position)
				}
			});
		}), i = await this.listen(s.DRAG_LEAVE, (t) => {
			e({
				...t,
				payload: { type: "leave" }
			});
		});
		return async () => {
			await Promise.all([
				t(),
				r(),
				n(),
				i()
			]);
		};
	}
	async onFocusChanged(e) {
		let t = await this.listen(s.WINDOW_FOCUS, (t) => {
			e({
				...t,
				payload: !0
			});
		}), n = await this.listen(s.WINDOW_BLUR, (t) => {
			e({
				...t,
				payload: !1
			});
		});
		return async () => {
			await Promise.all([t(), n()]);
		};
	}
	async onScaleChanged(e) {
		return this.listen(s.WINDOW_SCALE_FACTOR_CHANGED, (t) => {
			t.payload.size = new C(t.payload.size), e(t);
		});
	}
	async onThemeChanged(e) {
		return this.listen(s.WINDOW_THEME_CHANGED, e);
	}
}, Zt;
(function(e) {
	e.Disabled = "disabled", e.Throttle = "throttle", e.Suspend = "suspend";
})(Zt ||= {});
var Qt;
(function(e) {
	e.Default = "default", e.FluentOverlay = "fluentOverlay";
})(Qt ||= {});
var $t;
(function(e) {
	e.AppearanceBased = "appearanceBased", e.Light = "light", e.Dark = "dark", e.MediumLight = "mediumLight", e.UltraDark = "ultraDark", e.Titlebar = "titlebar", e.Selection = "selection", e.Menu = "menu", e.Popover = "popover", e.Sidebar = "sidebar", e.HeaderView = "headerView", e.Sheet = "sheet", e.WindowBackground = "windowBackground", e.HudWindow = "hudWindow", e.FullScreenUI = "fullScreenUI", e.Tooltip = "tooltip", e.ContentBackground = "contentBackground", e.UnderWindowBackground = "underWindowBackground", e.UnderPageBackground = "underPageBackground", e.LiquidGlassRegular = "liquidGlassRegular", e.LiquidGlassClear = "liquidGlassClear", e.Mica = "mica", e.Blur = "blur", e.Acrylic = "acrylic", e.Tabbed = "tabbed", e.TabbedDark = "tabbedDark", e.TabbedLight = "tabbedLight";
})($t ||= {});
var en;
(function(e) {
	e.FollowsWindowActiveState = "followsWindowActiveState", e.Active = "active", e.Inactive = "inactive";
})(en ||= {});
// node_modules/@tauri-apps/api/webview.js
function O() {
	return new k(Jt(), window.__TAURI_INTERNALS__.metadata.currentWebview.label, { skip: !0 });
}
async function tn() {
	return a("plugin:webview|get_all_webviews").then((e) => e.map((e) => new k(new D(e.windowLabel, { skip: !0 }), e.label, { skip: !0 })));
}
var nn = ["tauri://created", "tauri://error"], k = class {
	constructor(e, t, n) {
		this.window = e, this.label = t, this.listeners = Object.create(null), n?.skip || a("plugin:webview|create_webview", {
			windowLabel: e.label,
			options: {
				...n,
				label: t
			}
		}).then(async () => this.emit("tauri://created")).catch(async (e) => this.emit("tauri://error", e));
	}
	static async getByLabel(e) {
		return (await tn()).find((t) => t.label === e) ?? null;
	}
	static getCurrent() {
		return O();
	}
	static async getAll() {
		return tn();
	}
	async listen(e, t) {
		return this._handleTauriEvent(e, t) ? () => {
			let n = this.listeners[e];
			n.splice(n.indexOf(t), 1);
		} : l(e, t, { target: {
			kind: "Webview",
			label: this.label
		} });
	}
	async once(e, t) {
		return this._handleTauriEvent(e, t) ? () => {
			let n = this.listeners[e];
			n.splice(n.indexOf(t), 1);
		} : u(e, t, { target: {
			kind: "Webview",
			label: this.label
		} });
	}
	async emit(e, t) {
		if (nn.includes(e)) for (let n of this.listeners[e] || []) n({
			event: e,
			id: -1,
			payload: t
		});
		else return ee(e, t);
	}
	async emitTo(e, t, n) {
		if (nn.includes(t)) for (let e of this.listeners[t] || []) e({
			event: t,
			id: -1,
			payload: n
		});
		else return te(e, t, n);
	}
	_handleTauriEvent(e, t) {
		return nn.includes(e) ? (e in this.listeners ? this.listeners[e].push(t) : this.listeners[e] = [t], !0) : !1;
	}
	async position() {
		return a("plugin:webview|webview_position", { label: this.label }).then((e) => new T(e));
	}
	async size() {
		return a("plugin:webview|webview_size", { label: this.label }).then((e) => new C(e));
	}
	async close() {
		return a("plugin:webview|webview_close", { label: this.label });
	}
	async setSize(e) {
		return a("plugin:webview|set_webview_size", {
			label: this.label,
			value: e instanceof w ? e : new w(e)
		});
	}
	async setPosition(e) {
		return a("plugin:webview|set_webview_position", {
			label: this.label,
			value: e instanceof E ? e : new E(e)
		});
	}
	async setFocus() {
		return a("plugin:webview|set_webview_focus", { label: this.label });
	}
	async setAutoResize(e) {
		return a("plugin:webview|set_webview_auto_resize", {
			label: this.label,
			value: e
		});
	}
	async hide() {
		return a("plugin:webview|webview_hide", { label: this.label });
	}
	async show() {
		return a("plugin:webview|webview_show", { label: this.label });
	}
	async setZoom(e) {
		return a("plugin:webview|set_webview_zoom", {
			label: this.label,
			value: e
		});
	}
	async reparent(e) {
		return a("plugin:webview|reparent", {
			label: this.label,
			window: typeof e == "string" ? e : e.label
		});
	}
	async clearAllBrowsingData() {
		return a("plugin:webview|clear_all_browsing_data");
	}
	async setBackgroundColor(e) {
		return a("plugin:webview|set_webview_background_color", {
			label: this.label,
			value: e
		});
	}
	async onDragDropEvent(e) {
		let t = await this.listen(s.DRAG_ENTER, (t) => {
			e({
				...t,
				payload: {
					type: "enter",
					paths: t.payload.paths,
					position: new T(t.payload.position)
				}
			});
		}), n = await this.listen(s.DRAG_OVER, (t) => {
			e({
				...t,
				payload: {
					type: "over",
					position: new T(t.payload.position)
				}
			});
		}), r = await this.listen(s.DRAG_DROP, (t) => {
			e({
				...t,
				payload: {
					type: "drop",
					paths: t.payload.paths,
					position: new T(t.payload.position)
				}
			});
		}), i = await this.listen(s.DRAG_LEAVE, (t) => {
			e({
				...t,
				payload: { type: "leave" }
			});
		});
		return async () => {
			await Promise.all([
				t(),
				r(),
				n(),
				i()
			]);
		};
	}
}, A = class e {
	static getCurrent() {
		let t = ae;
		if (!t.__SLU_WIDGET) throw Error("The library is being used on a non Seelen UI environment");
		return t.__SLU_WIDGET_INSTANCE ||= new e(t.__SLU_WIDGET);
	}
	static get self() {
		return e.getCurrent();
	}
	id;
	def;
	decoded;
	webview;
	window;
	autoSizer;
	destroyOnHide = !1;
	runtimeState = {
		hwnd: 0,
		initialized: !1,
		ready: !1,
		firstFocus: !0
	};
	constructor(e) {
		this.def = e, this.webview = O(), this.window = Jt();
		let [t, n] = an(), r = new URLSearchParams(n), i = Object.freeze(Object.fromEntries(r));
		this.id = t, this.decoded = Object.freeze({
			label: `${t}${n ? `?${n}` : ""}`,
			monitorId: i.monitorId || null,
			instanceId: i.instanceId || null,
			params: Object.freeze(Object.fromEntries(r))
		});
	}
	get windowId() {
		return this.runtimeState.hwnd;
	}
	get isReady() {
		return this.runtimeState.ready;
	}
	getDefaultConfig() {
		let e = { enabled: !0 };
		for (let t of this.def.settings) Object.assign(e, on(t));
		return e;
	}
	applyDesktopPreset() {}
	applyOverlayPreset() {}
	applyPopupPreset() {
		this.onTrigger(async ({ desiredPosition: e, alignX: t, alignY: n }) => {
			e && await this.adjustAndSetPosition(e.x, e.y, t, n), await this.show(), await this.focus(), await this.autoSizer?.execute();
		});
	}
	hideOnFocusLoss() {
		let e = !1, t = v(() => {
			this.hide();
		}, 100);
		ne(d.GlobalFocusChanged, ({ payload: n }) => {
			n.hwnd !== this.runtimeState.hwnd && n.ownerHwnd !== this.runtimeState.hwnd ? (e && t(), e = !1) : (e = !0, t.cancel());
		});
	}
	async persistPositionAndSize() {
		let e = globalThis.window.localStorage, t = !!this.autoSizer, [n, r, i, a] = [
			"x",
			"y",
			"width",
			"height"
		].map((t) => e.getItem(`${t}`));
		if (n && r) {
			let e = At(await b.runExclusive((e) => ({
				x: Number(n),
				y: Number(r),
				width: t ? e.width : Number(i),
				height: t ? e.height : Number(a)
			})));
			await this.setPosition({
				left: e.x,
				top: e.y,
				right: e.x + e.width,
				bottom: e.y + e.height
			});
		}
		this.window.onMoved(v((t) => {
			let { x: n, y: r } = t.payload;
			e.setItem("x", n.toString()), e.setItem("y", r.toString()), console.info(`Widget position saved: ${n} ${r}`);
		}, 500)), t || this.window.onResized(v((t) => {
			let { width: n, height: r } = t.payload;
			e.setItem("width", n.toString()), e.setItem("height", r.toString()), console.info(`Widget size saved: ${n} ${r}`);
		}, 500));
	}
	async normalizeDevicePixelRatio() {
		let e = globalThis.devicePixelRatio;
		await this.webview.setZoom(1 / e), this.window.onScaleChanged(() => {
			globalThis.devicePixelRatio !== 1 && (e *= globalThis.devicePixelRatio, this.webview.setZoom(1 / e));
		});
	}
	async init(e = {}) {
		if (this.runtimeState.initialized) console.warn("Widget already initialized");
		else {
			switch (this.runtimeState.initialized = !0, this.runtimeState.hwnd = await p(f.GetSelfWindowId), this.destroyOnHide = e.closeOnHide ?? this.def.lazy, e.normalizeDevicePixelRatio && await this.normalizeDevicePixelRatio(), await Et(), await b.runExclusive(async (e) => {
				await e.init(this);
			}), e.autoSizeByContent && (this.autoSizer = new jt(this, e.autoSizeByContent, e.autoSizeFitOnScreen ?? !0)), (e.saveAndRestoreLastRect ?? this.def.preset === g.Desktop) && await this.persistPositionAndSize(), (e.hideOnFocusLoss ?? this.def.preset === g.Popup) && this.hideOnFocusLoss(), this.def.preset) {
				case g.None: break;
				case g.Desktop:
					this.applyDesktopPreset();
					break;
				case g.Overlay:
					this.applyOverlayPreset();
					break;
				case g.Popup: this.applyPopupPreset();
			}
			(e.useThemes ?? !0) && await Pt(), e.disableCssAnimations ?? !0 ? await zt() : console.trace("Animations won't be disabled because widget configuration");
		}
	}
	async ready(e = {}) {
		let { show: t = !this.def.lazy } = e;
		if (!this.runtimeState.initialized) throw Error("Widget was not initialized before ready");
		this.runtimeState.ready ? console.warn("Widget is already ready") : (this.runtimeState.ready = !0, await this.autoSizer?.execute(), t && !await this.window.isVisible() && await this.show(), await p(f.SetCurrentWidgetStatus, { status: Xe.Ready }));
	}
	onTrigger(e) {
		this.webview.listen(d.WidgetTriggered, ({ payload: t }) => {
			e(t);
		});
	}
	async __unsafe_setPosition(e, t) {
		await p(f.SetSelfPosition, { rect: {
			left: Math.round(e.left),
			top: Math.round(e.top),
			right: Math.round(e.right),
			bottom: Math.round(e.bottom)
		} }), t.x = e.left, t.y = e.top, t.width = e.right - e.left, t.height = e.bottom - e.top;
	}
	async adjustAndSetPosition(t, n, r, i) {
		await b.runExclusive(async (a) => {
			let o = kt({
				frame: {
					x: t,
					y: n,
					width: a.width,
					height: a.height
				},
				originX: r,
				originY: i
			});
			await e.self.__unsafe_setPosition({
				left: o.x,
				top: o.y,
				right: o.x + o.width,
				bottom: o.y + o.height
			}, a);
		});
	}
	async setPosition(e) {
		await b.runExclusive(async (t) => {
			await this.__unsafe_setPosition(e, t);
		});
	}
	async show() {
		rn.cancel(), await this.window.show();
	}
	async focus() {
		this.runtimeState.firstFocus && (await O().setFocus(), this.runtimeState.firstFocus = !1), await p(f.RequestFocus, { hwnd: this.runtimeState.hwnd }).catch(() => {});
	}
	hide() {
		this.window.hide(), this.destroyOnHide && rn();
	}
}, rn = v(() => {
	A.self.window.close();
}, 3e4);
function an() {
	let e = O().label, [t, n] = new TextDecoder().decode(vt(e)).split("?");
	if (!t) throw Error("Missing widget id on webview label");
	return [t, n];
}
function on(e) {
	let t = {};
	if ("group" in e) for (let n of e.group.items) Object.assign(t, on(n));
	else {
		let n = e;
		"key" in n && "defaultValue" in n && (t[n.key] = n.defaultValue);
	}
	return t;
}
// node_modules/@seelen-ui/lib/esm/src/state/theme/mod.js
var sn = class extends re {
	static getAsync() {
		return m(this, f.StateGetThemes);
	}
	static onChange(e) {
		return ie(e, this, d.StateThemesChanged);
	}
	applyToDocument(e, t) {
		let n = [];
		for (let t of this.asArray()) e.includes(t.id) && n.push(new cn(t));
		n.sort((t, n) => e.indexOf(t.id) - e.indexOf(n.id)), dn();
		for (let e of n) e.applyToDocument(t[e.id]);
	}
}, cn = class {
	constructor(e) {
		Object.assign(this, e);
	}
	forEachVariableDefinition(e) {
		un(this.settings, e);
	}
	applyToDocument(e = {}) {
		let t = A.self.id, n = "";
		this.forEachVariableDefinition((e) => {
			ln(e.name) && (n += `
        @property ${e.name} {
          syntax: "${e.syntax}";
          inherits: true;
          initial-value: ${e.initialValue}${"initialValueUnit" in e ? e.initialValueUnit : ""};
        }
      `);
		});
		let r = "theme-" + this.id.toLowerCase().replaceAll("@", "").replaceAll(/[^a-zA-Z0-9\-\_]/g, "_");
		n += `@layer ${r}-shared {\n${this.sharedStyles}\n}\n`;
		let i = Object.entries(e).filter(([e, t]) => ln(e)).map(([e, t]) => `${e}: ${t || ""};`).join("\n");
		n += `@layer ${r} {\n:root {${i}}\n${this.styles[t] ?? ""}\n}\n`, this.removeFromDocument();
		let a = document.createElement("style");
		a.id = this.id, a.textContent = n, a.setAttribute("data-source", "theme"), document.head.appendChild(a);
	}
	removeFromDocument() {
		document.getElementById(this.id)?.remove();
	}
};
function ln(e) {
	return /^--[\w\d-]*$/.test(e);
}
function un(e, t) {
	for (let n of e) "group" in n ? un(n.group.items, t) : t(n);
}
function dn() {
	let e = document.querySelectorAll("style[data-source=\"theme\"]");
	for (let t of e) t instanceof HTMLStyleElement && t.remove();
}
// node_modules/@tauri-apps/api/app.js
var fn;
(function(e) {
	e.Nsis = "nsis", e.Msi = "msi", e.Deb = "deb", e.Rpm = "rpm", e.AppImage = "appimage", e.App = "app";
})(fn ||= {});
// node_modules/@tauri-apps/api/menu/base.js
var pn;
(function(e) {
	e.Add = "Add", e.Advanced = "Advanced", e.Bluetooth = "Bluetooth", e.Bookmarks = "Bookmarks", e.Caution = "Caution", e.ColorPanel = "ColorPanel", e.ColumnView = "ColumnView", e.Computer = "Computer", e.EnterFullScreen = "EnterFullScreen", e.Everyone = "Everyone", e.ExitFullScreen = "ExitFullScreen", e.FlowView = "FlowView", e.Folder = "Folder", e.FolderBurnable = "FolderBurnable", e.FolderSmart = "FolderSmart", e.FollowLinkFreestanding = "FollowLinkFreestanding", e.FontPanel = "FontPanel", e.GoLeft = "GoLeft", e.GoRight = "GoRight", e.Home = "Home", e.IChatTheater = "IChatTheater", e.IconView = "IconView", e.Info = "Info", e.InvalidDataFreestanding = "InvalidDataFreestanding", e.LeftFacingTriangle = "LeftFacingTriangle", e.ListView = "ListView", e.LockLocked = "LockLocked", e.LockUnlocked = "LockUnlocked", e.MenuMixedState = "MenuMixedState", e.MenuOnState = "MenuOnState", e.MobileMe = "MobileMe", e.MultipleDocuments = "MultipleDocuments", e.Network = "Network", e.Path = "Path", e.PreferencesGeneral = "PreferencesGeneral", e.QuickLook = "QuickLook", e.RefreshFreestanding = "RefreshFreestanding", e.Refresh = "Refresh", e.Remove = "Remove", e.RevealFreestanding = "RevealFreestanding", e.RightFacingTriangle = "RightFacingTriangle", e.Share = "Share", e.Slideshow = "Slideshow", e.SmartBadge = "SmartBadge", e.StatusAvailable = "StatusAvailable", e.StatusNone = "StatusNone", e.StatusPartiallyAvailable = "StatusPartiallyAvailable", e.StatusUnavailable = "StatusUnavailable", e.StopProgressFreestanding = "StopProgressFreestanding", e.StopProgress = "StopProgress", e.TrashEmpty = "TrashEmpty", e.TrashFull = "TrashFull", e.User = "User", e.UserAccounts = "UserAccounts", e.UserGroup = "UserGroup", e.UserGuest = "UserGuest";
})(pn ||= {});
// node_modules/@tauri-apps/api/path.js
var mn;
(function(e) {
	e[e.Audio = 1] = "Audio", e[e.Cache = 2] = "Cache", e[e.Config = 3] = "Config", e[e.Data = 4] = "Data", e[e.LocalData = 5] = "LocalData", e[e.Document = 6] = "Document", e[e.Download = 7] = "Download", e[e.Picture = 8] = "Picture", e[e.Public = 9] = "Public", e[e.Video = 10] = "Video", e[e.Resource = 11] = "Resource", e[e.Temp = 12] = "Temp", e[e.AppConfig = 13] = "AppConfig", e[e.AppData = 14] = "AppData", e[e.AppLocalData = 15] = "AppLocalData", e[e.AppCache = 16] = "AppCache", e[e.AppLog = 17] = "AppLog", e[e.Desktop = 18] = "Desktop", e[e.Executable = 19] = "Executable", e[e.Font = 20] = "Font", e[e.Home = 21] = "Home", e[e.Runtime = 22] = "Runtime", e[e.Template = 23] = "Template";
})(mn ||= {});
// node_modules/@tauri-apps/api/webviewWindow.js
function hn() {
	return new _n(O().label, { skip: !0 });
}
async function gn() {
	return a("plugin:window|get_all_windows").then((e) => e.map((e) => new _n(e, { skip: !0 })));
}
var _n = class e {
	constructor(e, t = {}) {
		this.label = e, this.listeners = Object.create(null), t?.skip || a("plugin:webview|create_webview_window", { options: {
			...t,
			parent: typeof t.parent == "string" ? t.parent : t.parent?.label,
			label: e
		} }).then(async () => this.emit("tauri://created")).catch(async (e) => this.emit("tauri://error", e));
	}
	static async getByLabel(t) {
		let n = (await gn()).find((e) => e.label === t) ?? null;
		return n ? new e(n.label, { skip: !0 }) : null;
	}
	static getCurrent() {
		return hn();
	}
	static async getAll() {
		return gn();
	}
	async listen(e, t) {
		return this._handleTauriEvent(e, t) ? () => {
			let n = this.listeners[e];
			n.splice(n.indexOf(t), 1);
		} : l(e, t, { target: {
			kind: "WebviewWindow",
			label: this.label
		} });
	}
	async once(e, t) {
		return this._handleTauriEvent(e, t) ? () => {
			let n = this.listeners[e];
			n.splice(n.indexOf(t), 1);
		} : u(e, t, { target: {
			kind: "WebviewWindow",
			label: this.label
		} });
	}
	async setBackgroundColor(e) {
		return a("plugin:window|set_background_color", {
			label: this.label,
			value: e
		}).then(() => a("plugin:webview|set_webview_background_color", {
			label: this.label,
			value: e
		}));
	}
};
vn(_n, [D, k]);
function vn(e, t) {
	(Array.isArray(t) ? t : [t]).forEach((t) => {
		Object.getOwnPropertyNames(t.prototype).forEach((n) => {
			typeof e.prototype == "object" && e.prototype && n in e.prototype || Object.defineProperty(e.prototype, n, Object.getOwnPropertyDescriptor(t.prototype, n) ?? Object.create(null));
		});
	});
}
// index.js
var yn = "1.0.0", j = (e) => document.getElementById(e), M = "https://em-vs-study-hub.vercel.app", bn = "studyhub-seelen-snapshot-v1", xn = "studyhub-seelen-timer-v1", Sn = "studyhub-seelen-ui-state-v1", N = {
	focus: 1500,
	break: 300
}, Cn = 340, wn = [
	"today",
	"deadlines",
	"checklist",
	"focus",
	"exam"
], P = {
	sections: {
		today: !0,
		deadlines: !0,
		checklist: !0,
		focus: !0,
		exam: !0
	},
	accent: "#6366f1",
	refreshMinutes: 1,
	staleHours: 24
}, F = null;
try {
	F = A.self;
} catch {
	F = null;
}
var I = !!F, Tn = M, L = null, R = Mn(), z = jn(), B = null, V = null, En = null, Dn = !1, On = 0;
function kn(e, t) {
	try {
		let n = localStorage.getItem(e);
		return n ? JSON.parse(n) : t;
	} catch {
		return t;
	}
}
function H(e, t) {
	try {
		localStorage.setItem(e, JSON.stringify(t));
	} catch (t) {
		console.warn("[StudyHub] could not save", e, t);
	}
}
function An() {
	try {
		let e = kn(bn, null);
		return e ? In(e) : null;
	} catch {
		return null;
	}
}
function jn() {
	let e = kn(Sn, null);
	return {
		expanded: !!e?.expanded,
		pinned: !!e?.pinned
	};
}
function Mn() {
	let e = {
		mode: "focus",
		remaining: N.focus,
		running: !1,
		endsAt: null
	}, t = kn(xn, null);
	if (!t || !["focus", "break"].includes(t.mode)) return e;
	let n = Number(t.endsAt);
	if (t.running === !0 && Number.isFinite(n)) {
		let e = Math.max(0, Math.ceil((n - Date.now()) / 1e3));
		if (e > 0) return {
			mode: t.mode,
			remaining: e,
			running: !0,
			endsAt: n
		};
		let r = t.mode === "focus" ? "break" : "focus";
		return {
			mode: r,
			remaining: N[r],
			running: !1,
			endsAt: null
		};
	}
	let r = N[t.mode], i = Number.isFinite(t.remaining) ? Math.min(r, Math.max(0, Math.floor(t.remaining))) : r;
	return {
		mode: t.mode,
		remaining: i,
		running: !1,
		endsAt: null
	};
}
var Nn = (e, t = 120) => typeof e == "string" ? e.slice(0, t) : "", U = (e) => Number.isFinite(e) ? e : null;
function W(e) {
	return !e || typeof e != "object" ? null : {
		kind: e.kind === "exam" ? "exam" : "homework",
		title: Nn(e.title) || "Ohne Titel",
		date: /^\d{4}-\d{2}-\d{2}$/.test(e.date || "") ? e.date : null,
		days: U(e.days),
		overdue: e.overdue === !0
	};
}
function Pn(e) {
	let t = e && typeof e == "object" ? e : {}, n = {};
	for (let e of wn) n[e] = typeof t.sections?.[e] == "boolean" ? t.sections[e] : P.sections[e];
	return {
		sections: n,
		accent: /^#[0-9a-f]{6}$/i.test(t.accent || "") ? t.accent : P.accent,
		refreshMinutes: [
			1,
			5,
			15
		].includes(t.refreshMinutes) ? t.refreshMinutes : P.refreshMinutes,
		staleHours: [
			6,
			12,
			24,
			48
		].includes(t.staleHours) ? t.staleHours : P.staleHours
	};
}
function Fn(e) {
	return !e || typeof e != "object" ? null : {
		phase: e.phase === "work" ? "work" : e.phase ? "break" : null,
		status: [
			"running",
			"paused",
			"workDone",
			"breakDone"
		].includes(e.status) ? e.status : "idle",
		endsAt: U(e.endsAt),
		remainingMs: U(e.remainingMs),
		durationMs: U(e.durationMs),
		minutesToday: Math.max(0, Math.round(U(e.minutesToday) || 0)),
		task: Nn(e.task) || null
	};
}
function In(e) {
	let t = Date.parse(e?.generatedAt);
	if (!e || e.version !== 1 || !Number.isFinite(t) || !Array.isArray(e.deadlines) || !Number.isFinite(e.openHomeworkCount)) throw Error("Das sind keine Study-Hub-Daten. In Study Hub auf «Daten kopieren» klicken.");
	let n = e.checklist && typeof e.checklist == "object" ? {
		done: Math.max(0, Math.floor(U(e.checklist.done) || 0)),
		total: Math.max(0, Math.floor(U(e.checklist.total) || 0))
	} : null;
	return {
		version: 1,
		generatedAt: new Date(t).toISOString(),
		startHere: W(e.startHere),
		nextExam: W(e.nextExam),
		openHomeworkCount: Math.max(0, Math.floor(e.openHomeworkCount)),
		deadlines: e.deadlines.slice(0, 3).map(W).filter(Boolean),
		today: Array.isArray(e.today) ? e.today.slice(0, 5).map(W).filter(Boolean) : null,
		checklist: n,
		focus: Fn(e.focus),
		display: Pn(e.display)
	};
}
function Ln(e, t) {
	let n = In(typeof e == "string" ? JSON.parse(e) : e);
	return L = n, H(bn, n), Gn(), t && Q("Daten übernommen (" + Vn(n.generatedAt) + ")."), n;
}
var Rn = new Intl.DateTimeFormat("de-CH", {
	weekday: "long",
	day: "numeric",
	month: "long"
}), zn = new Intl.DateTimeFormat("de-CH", {
	weekday: "short",
	day: "numeric",
	month: "short"
});
function Bn(e = /* @__PURE__ */ new Date()) {
	let t = (e) => String(e).padStart(2, "0");
	return e.getFullYear() + "-" + t(e.getMonth() + 1) + "-" + t(e.getDate());
}
function G(e) {
	if (e?.date) {
		let [t, n, r] = e.date.split("-").map(Number), i = new Date(t, n - 1, r), [a, o, s] = Bn().split("-").map(Number);
		return Math.round((i - new Date(a, o - 1, s)) / 864e5);
	}
	return e?.days ?? null;
}
function K(e) {
	return e == null ? "ohne Datum" : e < -1 ? Math.abs(e) + " Tage überfällig" : e === -1 ? "seit gestern" : e === 0 ? "heute" : e === 1 ? "morgen" : "in " + e + " Tagen";
}
function Vn(e) {
	return new Date(e).toLocaleTimeString("de-CH", {
		hour: "2-digit",
		minute: "2-digit"
	});
}
function Hn(e) {
	let t = Math.max(0, Math.floor(e));
	return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
}
function q() {
	return L?.display || Pn(null);
}
function Un() {
	document.documentElement.style.setProperty("--accent", q().accent);
}
function Wn(e, t, n) {
	if (e.replaceChildren(), !t.length) {
		let t = document.createElement("li");
		t.innerHTML = "<p class=\"empty\"></p>", t.firstChild.textContent = n, e.append(t);
	} else for (let n of t) {
		let t = G(n), r = document.createElement("li"), i = document.createElement("span");
		i.className = "row-dot" + (n.kind === "exam" ? " exam" : "");
		let a = document.createElement("span");
		a.className = "row-title", a.textContent = n.title, a.title = n.title;
		let o = document.createElement("span");
		o.className = "row-due" + (t !== null && t < 0 ? " overdue" : ""), o.textContent = K(t), r.append(i, a, o), e.append(r);
	}
}
function J() {
	let e = L?.focus;
	if (!e || e.status !== "running" || !e.endsAt) return null;
	let t = Math.ceil((e.endsAt - Date.now()) / 1e3);
	return t > 0 ? {
		...e,
		remaining: t
	} : null;
}
function Gn() {
	Un();
	let e = q(), t = L?.startHere, n = t ? G(t) : null, r = n !== null && n < 0;
	j("bar-title").textContent = t ? t.title : L ? "Nichts Dringendes" : "Noch keine Daten", j("bar-label").textContent = t ? (t.kind === "exam" ? "Prüfung " : "Als Nächstes · ") + K(n) : "Study Hub", j("bar-label").classList.toggle("overdue", r);
	let i = L?.nextExam ? G(L.nextExam) : null;
	j("bar-exam").textContent = i !== null && i >= 0 ? i === 0 ? "Prüfung heute" : "Prüfung in " + i + " T." : "", j("panel-date").textContent = Rn.format(/* @__PURE__ */ new Date()), j("next-label").textContent = t ? r ? "Überfällig" : t.kind === "exam" ? "Prüfung" : "Als Nächstes" : "Als Nächstes", j("next-label").classList.toggle("overdue", r), j("next-title").textContent = t ? t.title : L ? "Nichts Dringendes" : "Noch keine Daten", j("next-meta").textContent = t ? [t.date ? zn.format(/* @__PURE__ */ new Date(t.date + "T00:00:00")) : null, K(n)].filter(Boolean).join(" · ") : L ? "Keine offenen Hausaufgaben und keine Prüfung in den nächsten zwei Wochen." : "In Study Hub: Einstellungen › Desktop-Widget › Daten kopieren, dann hier Strg+V.";
	for (let t of wn) {
		let n = document.querySelector("[data-section=\"" + t + "\"]");
		n && (n.hidden = !e.sections[t] || !L && t !== "focus");
	}
	let a = L?.today ?? (L?.deadlines || []).filter((e) => e.kind === "homework" && (G(e) ?? 1) <= 0), o = a.filter((e) => !(t && e.title === t.title && e.date === t.date));
	j("today-count").textContent = a.length ? String(a.length) : "", Wn(j("today-list"), o, a.length ? "Nur die Aufgabe oben." : "Heute ist nichts fällig.");
	let s = (L?.deadlines || []).filter((e) => (G(e) ?? 1) > 0);
	j("open-count").textContent = L ? L.openHomeworkCount + " offen" : "", Wn(j("deadline-list"), s, "Keine weiteren Fristen.");
	let c = L?.checklist, l = c && c.total ? Math.round(c.done / c.total * 100) : 0;
	j("checklist-count").textContent = c ? c.done + " von " + c.total : "", j("checklist-meter").style.setProperty("--value", l + "%"), j("checklist-meter").setAttribute("aria-valuenow", String(l)), c || (document.querySelector("[data-section=\"checklist\"]").hidden = !0);
	let u = L?.nextExam;
	j("exam-name").textContent = u ? u.title : "Keine geplant", j("exam-when").textContent = u ? K(G(u)) : "", Y(), Kn(), X();
}
function Y() {
	let e = J(), t = L?.focus;
	j("focus-today").textContent = t && t.minutesToday ? t.minutesToday + " Min heute" : "", j("focus-task").textContent = t?.task || "";
	let n, r, i;
	if (e) {
		n = e.remaining, r = !0;
		let t = (e.durationMs || 0) / 1e3;
		i = t ? Math.min(100, (t - n) / t * 100) : 0, j("timer-mode").textContent = e.phase === "work" ? "Läuft in Study Hub" : "Pause in Study Hub", j("timer-toggle").textContent = "Öffnen", j("timer-reset").hidden = !0;
	} else {
		n = R.remaining, r = R.running;
		let e = N[R.mode];
		i = (e - R.remaining) / e * 100, j("timer-mode").textContent = R.running ? R.mode === "focus" ? "Fokus läuft" : "Pause läuft" : R.mode === "focus" ? "Bereit für 25 Min" : "Pause, 5 Min", j("timer-toggle").textContent = R.running ? "Pause" : "Start", j("timer-reset").hidden = !1;
	}
	j("timer-display").textContent = Hn(n), j("bar-timer").textContent = Hn(n), j("bar-timer").classList.toggle("running", r), j("focus-block").classList.toggle("running", r), j("timer-progress").style.setProperty("--value", Math.round(i) + "%"), j("timer-progress").setAttribute("aria-valuenow", String(Math.round(i)));
}
function Kn() {
	let e = j("stamp");
	if (!L) {
		e.textContent = "Keine Daten · v1.0.0", e.classList.remove("stale");
		return;
	}
	let t = Date.parse(L.generatedAt), n = (Date.now() - t) / 36e5 >= q().staleHours, r = Bn(new Date(t)) === Bn();
	e.textContent = (n ? "Veraltet · " : "Stand ") + (r ? Vn(L.generatedAt) : zn.format(new Date(t))), e.title = "Daten von " + new Date(t).toLocaleString("de-CH") + " · Widget v1.0.0", e.classList.toggle("stale", n);
}
var qn = 0;
function X() {
	cancelAnimationFrame(qn), qn = requestAnimationFrame(() => {
		let e = Math.ceil(document.querySelector(".sh").getBoundingClientRect().height);
		!I && window.parent !== window ? window.parent.postMessage({
			type: "studyhub:height",
			height: e
		}, window.location.origin) : I && Dn && e !== On && e && (On = e, F.window.setSize(new Vt(Cn, e)).catch((e) => console.warn("[StudyHub] resize failed", e)));
	});
}
function Z(e, t = !0) {
	z.expanded = e, document.querySelector(".sh").dataset.state = e ? "expanded" : "compact", j("panel").setAttribute("aria-hidden", String(!e)), j("bar").setAttribute("aria-expanded", String(e)), j("pin").setAttribute("aria-pressed", String(z.pinned)), t && H(Sn, z), Gn();
}
function Q(e, t = !1) {
	let n = j("status");
	n.textContent = e, n.classList.toggle("error", t), clearTimeout(En), En = setTimeout(() => {
		n.textContent = "", X();
	}, 5e3), X();
}
async function Jn(e = "") {
	let t = Tn + (e ? "#" + e : "");
	if (I) try {
		await p(f.OpenFile, { path: t });
		return;
	} catch (e) {
		console.warn("[StudyHub] open_file failed, trying window.open", e);
	}
	window.open(t, "_blank", "noopener,noreferrer");
}
function Yn() {
	H(xn, R);
}
function Xn() {
	if (R.running && Number.isFinite(R.endsAt)) {
		if (R.remaining = Math.max(0, Math.ceil((R.endsAt - Date.now()) / 1e3)), R.remaining === 0) {
			let e = R.mode, t = e === "focus" ? "break" : "focus";
			R = {
				mode: t,
				remaining: N[t],
				running: !1,
				endsAt: null
			}, Q(e === "focus" ? "Runde geschafft. Zeit für eine Pause." : "Pause vorbei.");
		}
		Yn();
	}
	Y(), !R.running && !J() && Zn();
}
function $() {
	B ||= setInterval(Xn, 1e3);
}
function Zn() {
	clearInterval(B), B = null;
}
function Qn() {
	J() ? Jn("/focus") : (R.running ? (R.running = !1, R.endsAt = null) : (R.remaining <= 0 && (R.remaining = N[R.mode]), R.running = !0, R.endsAt = Date.now() + R.remaining * 1e3, $()), Yn(), Y());
}
function $n() {
	R = {
		mode: "focus",
		remaining: N.focus,
		running: !1,
		endsAt: null
	}, Yn(), Y();
}
function er(e, t) {
	try {
		return Ln(e, t), j("paste-box").hidden = !0, X(), !0;
	} catch (e) {
		return Q(e instanceof SyntaxError ? "Das sind keine Study-Hub-Daten. In Study Hub auf «Daten kopieren» klicken." : e.message, !0), !1;
	}
}
document.addEventListener("paste", (e) => {
	let t = e.clipboardData?.getData("text/plain");
	t && (e.preventDefault(), z.expanded || Z(!0), er(t, "paste"));
}), j("paste").addEventListener("click", async () => {
	try {
		let e = await navigator.clipboard.readText();
		if (e && er(e, "clipboard")) return;
	} catch {}
	let e = j("paste-box");
	e.hidden = !1, e.value = "", e.focus(), X();
}), j("paste-box").addEventListener("blur", () => {
	j("paste-box").hidden = !0, X();
}), j("snapshot-file").addEventListener("change", async (e) => {
	let t = e.target.files?.[0];
	t && er(await t.text(), "file"), e.target.value = "";
}), j("file-label").addEventListener("keydown", (e) => {
	(e.key === "Enter" || e.key === " ") && (e.preventDefault(), j("snapshot-file").click());
}), j("bar").addEventListener("click", () => Z(!0)), j("close").addEventListener("click", () => {
	z.pinned = !1, Z(!1), j("bar").focus();
}), j("pin").addEventListener("click", () => {
	z.pinned = !z.pinned, j("pin").setAttribute("aria-pressed", String(z.pinned)), H(Sn, z);
}), j("open-app").addEventListener("click", () => Jn()), j("timer-toggle").addEventListener("click", Qn), j("timer-reset").addEventListener("click", $n), document.addEventListener("keydown", (e) => {
	e.key === "Escape" && z.expanded && !z.pinned && (e.preventDefault(), Z(!1), j("bar").focus());
});
function tr() {
	clearInterval(V), V = setInterval(() => {
		let e = An();
		e && e.generatedAt !== L?.generatedAt && (L = e), Gn(), J() && $();
	}, q().refreshMinutes * 6e4);
}
I || window.addEventListener("message", (e) => {
	if (e.origin !== window.location.origin) return;
	let t = e.data;
	if (t?.type === "studyhub:snapshot") try {
		L = In(t.snapshot), typeof t.expanded == "boolean" && (z.expanded = t.expanded), Z(z.expanded, !1), tr(), J() && $();
	} catch (e) {
		Q(e.message, !0);
	}
}), window.addEventListener("beforeunload", () => {
	clearInterval(V), Zn();
});
async function nr() {
	if (I) try {
		let e = (e) => {
			let t = e.getCurrentWidgetConfig?.() || {};
			try {
				let e = new URL(String(t["app-url"] || M));
				Tn = ["https:", "http:"].includes(e.protocol) ? e.href.replace(/\/$/, "") : M;
			} catch {
				Tn = M;
			}
		};
		e(await S.getAsync()), await S.onChange(e);
	} catch (e) {
		console.warn("[StudyHub] settings unavailable, using defaults", e);
	}
}
async function rr() {
	if (L = An(), Z(z.expanded, !1), (R.running || J()) && $(), tr(), I) try {
		await nr(), await F.init({ saveAndRestoreLastRect: !0 }), Dn = !0, On = 0, X(), await F.ready(), console.info("[StudyHub] widget ready", yn);
	} catch (e) {
		console.error("[StudyHub] widget start failed", e), Q("Widget konnte nicht starten: " + (e?.message || e), !0);
	}
}
rr();
