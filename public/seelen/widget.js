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
async function d(e, t) {
	await a("plugin:event|emit", {
		event: e,
		payload: t
	});
}
async function f(e, t, n) {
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
var p;
(function(e) {
	e.VirtualDesktopsChanged = "virtual-desktops::changed", e.GlobalFocusChanged = "global-focus-changed", e.GlobalMouseMove = "global-mouse-move", e.SystemMonitorsChanged = "system::monitors-changed", e.SystemLanguagesChanged = "system::languages-changed", e.SystemImeStateChanged = "system::ime-state-changed", e.SystemMonitorsBrightnessChanged = "system::monitors-brightness-changed", e.UserChanged = "user-changed", e.UserFolderChanged = "user::known-folder-changed", e.UserAppWindowsChanged = "user::windows-changed", e.UserAppWindowsPreviewsChanged = "user::windows-previews-changed", e.UserAppWindowsColorsChanged = "user::windows-colors-changed", e.MediaSessions = "media-sessions", e.MediaDevices = "media::devices", e.MediaInputs = "media-inputs", e.MediaOutputs = "media-outputs", e.MediaWaveform = "media::waveform", e.NetworkDefaultLocalIp = "network-default-local-ip", e.NetworkAdapters = "network-adapters", e.NetworkInternetConnection = "network-internet-connection", e.NetworkWlanScanned = "wlan-scanned", e.PowerStatus = "power-status", e.PowerMode = "power-mode", e.BatteriesStatus = "batteries-status", e.ColorsChanged = "colors-changed", e.SystemFontsChanged = "system::fonts-changed", e.WMSetReservation = "wm::set-reservation", e.WMForceRetiling = "wm::force-retiling", e.WMTreeChanged = "wm::tree-changed", e.StateSettingsChanged = "settings-changed", e.StateThemesChanged = "themes", e.StateIconPacksChanged = "icon-packs", e.StatePluginsChanged = "plugins-changed", e.StateWidgetsChanged = "widgets-changed", e.StateWallpapersChanged = "UserResources::wallpapers-changed", e.SystemTrayChanged = "system-tray::changed", e.StatePerformanceModeChanged = "state::performance-mode-changed", e.WidgetTriggered = "widget::triggered", e.RadiosChanged = "radio::changed", e.SystemDisksChanged = "system::disks-changed", e.SystemNetworkChanged = "system::network-changed", e.SystemMemoryChanged = "system::memory-changed", e.SystemCoresChanged = "system::cores-changed", e.BluetoothDevicesChanged = "bluetooth-devices-changed", e.StartMenuItemsChanged = "start-menu::items-changed", e.WegAddItem = "weg::add-item", e.WegItemsChanged = "weg::items-changed", e.TrashBinChanged = "trash-bin::changed", e.SeelenSessionChanged = "session::changed", e.SeelenBackupStatusChanged = "backup::status-changed", e.ClipboardDataChanged = "clipboard::data-changed", e.FocusAssistChanged = "focus-assist::changed", e.NotificationsModeChanged = "notifications::mode-changed", e.Notifications = "notifications", e.PluginEnabled = "plugin::enabled", e.ShortcutsPaused = "shortcuts::paused", e.WidgetDebugInfoChanged = "widget::debug-info-changed";
})(p ||= {});
// node_modules/@seelen-ui/lib/esm/src/handlers/commands.js
var m;
(function(e) {
	e.StateGetVirtualDesktops = "get_virtual_desktops", e.SwitchWorkspace = "switch_workspace", e.CreateWorkspace = "create_workspace", e.CreateWorkspaceRow = "create_workspace_row", e.DestroyWorkspace = "destroy_workspace", e.RenameWorkspace = "rename_workspace", e.MoveWindowToWorkspace = "move_window_to_workspace", e.WallpaperNext = "wallpaper_next", e.WallpaperPrev = "wallpaper_prev", e.WallpaperSaveThumbnail = "wallpaper_save_thumbnail", e.SetAsWallpaper = "set_as_wallpaper", e.LogFromWebview = "log_from_webview", e.OpenFile = "open_file", e.SelectFileOnExplorer = "select_file_on_explorer", e.Run = "run", e.SimulatePerm = "simulate_perm", e.IsDevMode = "is_dev_mode", e.IsAppxPackage = "is_appx_package", e.HasFixedRuntime = "has_fixed_runtime", e.GetFocusedApp = "get_focused_app", e.GetMousePosition = "get_mouse_position", e.GetKeyState = "get_key_state", e.GetUserEnvs = "get_user_envs", e.ShowStartMenu = "show_start_menu", e.GetIcon = "get_icon", e.ShowDesktop = "show_desktop", e.RequestToUserInputShortcut = "request_to_user_input_shortcut", e.CheckForUpdates = "check_for_updates", e.InstallLastAvailableUpdate = "install_last_available_update", e.SystemGetForegroundWindowColor = "get_foreground_window_color", e.SystemGetMonitors = "get_connected_monitors", e.SystemGetColors = "get_system_colors", e.SystemSetAccentColor = "set_system_accent_color", e.SystemGetLanguages = "get_system_languages", e.SystemSetKeyboardLayout = "set_system_keyboard_layout", e.SystemGetImeState = "get_ime_state", e.RegisterAppBar = "register_app_bar", e.UnregisterAppBar = "unregister_app_bar", e.StateGetDefaultSettings = "state_get_default_settings", e.StateGetDefaultMonitorSettings = "state_get_default_monitor_settings", e.StateGetDefaultWallpaperSettings = "state_get_default_wallpaper_settings", e.SetAutoStart = "set_auto_start", e.GetAutoStartStatus = "get_auto_start_status", e.RemoveResource = "remove_resource", e.StateGetThemes = "state_get_themes", e.StateGetWegItems = "state_get_weg_items", e.StateWriteWegItems = "state_write_weg_items", e.StateGetToolbarItems = "state_get_toolbar_items", e.StateWriteToolbarItems = "state_write_toolbar_items", e.StateGetSettings = "state_get_settings", e.StateWriteSettings = "state_write_settings", e.StateGetSettingsByApp = "state_get_settings_by_app", e.StateGetPlugins = "state_get_plugins", e.StateGetWidgets = "state_get_widgets", e.StateGetSystemShortcuts = "state_get_system_shortcuts", e.StateGetIconPacks = "state_get_icon_packs", e.StateGetWallpapers = "state_get_wallpapers", e.StateSetCustomIconPack = "state_add_icon_to_custom_icon_pack", e.StateDeleteCachedIcons = "state_delete_cached_icons", e.RegisterUserCustomAppIcon = "register_user_custom_app_icon", e.DeleteUserCustomAppIcon = "delete_user_custom_app_icon", e.StateRequestWallpaperAddition = "state_request_wallpaper_addition", e.StateGetPerformanceMode = "state_get_performance_mode", e.DebugGetWidgetsStatuses = "debug_get_widgets_statuses", e.DebugOpenDevTools = "debug_open_dev_tools", e.TriggerWidget = "trigger_widget", e.TriggerContextMenu = "trigger_context_menu", e.TriggerDialog = "trigger_dialog", e.SetCurrentWidgetStatus = "set_current_widget_status", e.GetSelfWindowId = "get_self_window_handle", e.SetSelfPosition = "set_self_position", e.SetSelfZOrder = "set_self_z_order", e.WriteFile = "write_data_file", e.ReadFile = "read_data_file", e.GetNativeShellWallpaper = "get_native_shell_wallpaper", e.SetNativeShellWallpaper = "set_native_shell_wallpaper", e.GetUser = "get_user", e.GetUserFolderContent = "get_user_folder_content", e.GetUserAppWindows = "get_user_app_windows", e.GetUserAppWindowsPreviews = "get_user_app_windows_previews", e.GetUserAppWindowsColors = "get_user_app_windows_colors", e.GetMediaDevices = "get_media_devices", e.GetMediaSessions = "get_media_sessions", e.MediaPrev = "media_prev", e.MediaTogglePlayPause = "media_toggle_play_pause", e.MediaNext = "media_next", e.MediaSeek = "media_seek", e.SetVolumeLevel = "set_volume_level", e.MediaToggleMute = "media_toggle_mute", e.MediaSetDefaultDevice = "media_set_default_device", e.GetMediaWaveform = "get_media_waveform", e.GetAllMonitorsBrightness = "get_all_monitors_brightness", e.SetMonitorBrightness = "set_monitor_brightness", e.GetPowerStatus = "get_power_status", e.GetPowerMode = "get_power_mode", e.GetBatteries = "get_batteries", e.LogOut = "log_out", e.Suspend = "suspend", e.Hibernate = "hibernate", e.Restart = "restart", e.Shutdown = "shutdown", e.Lock = "lock", e.WegCloseApp = "weg_close_app", e.WegKillApp = "weg_kill_app", e.WegToggleWindowState = "weg_toggle_window_state", e.WegPinItem = "weg_pin_item", e.WegImportPinnedTaskbarItems = "weg_import_pinned_taskbar_items", e.WmGetRenderTree = "wm_get_render_tree", e.SetAppWindowsPositions = "set_app_windows_positions", e.RequestFocus = "request_focus", e.WmSetStackActiveWindow = "wm_set_stack_active_window", e.WlanScan = "wlan_scan", e.WlanConnect = "wlan_connect", e.WlanDisconnect = "wlan_disconnect", e.WlanForget = "wlan_forget", e.GetNetworkDefaultLocalIp = "get_network_default_local_ip", e.GetNetworkAdapters = "get_network_adapters", e.GetNetworkInternetConnection = "get_network_internet_connection", e.GetSystemTrayIcons = "get_system_tray_icons", e.SendSystemTrayIconAction = "send_system_tray_icon_action", e.GetNotifications = "get_notifications", e.NotificationsClose = "notifications_close", e.NotificationsCloseAll = "notifications_close_all", e.ActivateNotification = "activate_notification", e.GetRadios = "get_radios", e.SetRadioState = "set_radios_state", e.GetSystemDisks = "get_system_disks", e.GetSystemNetwork = "get_system_network", e.GetSystemMemory = "get_system_memory", e.GetSystemCores = "get_system_cores", e.GetBluetoothDevices = "get_bluetooth_devices", e.StartBluetoothScanning = "start_bluetooth_scanning", e.StopBluetoothScanning = "stop_bluetooth_scanning", e.RequestPairBluetoothDevice = "request_pair_bluetooth_device", e.ConfirmBluetoothDevicePairing = "confirm_bluetooth_device_pairing", e.DisconnectBluetoothDevice = "disconnect_bluetooth_device", e.ConnectBluetoothDevice = "connect_bluetooth_device", e.ForgetBluetoothDevice = "forget_bluetooth_device", e.GetStartMenuItems = "get_start_menu_items", e.GetNativeStartMenu = "get_native_start_menu", e.GetTrashBinInfo = "get_trash_bin_info", e.TrashBinEmpty = "trash_bin_empty", e.GetSeelenSession = "get_seelen_session", e.SeelenLogin = "seelen_login", e.SeelenLogout = "seelen_logout", e.GetBackupStatus = "get_backup_status", e.ClipboardGetData = "clipboard_get_data", e.ClipboardDeleteEntry = "clipboard_delete_entry", e.ClipboardClearHistory = "clipboard_clear_history", e.ClipboardSetContent = "clipboard_set_content", e.ClipboardPaste = "clipboard_paste", e.ClipboardPinEntry = "clipboard_pin_entry", e.ClipboardUnpinEntry = "clipboard_unpin_entry", e.GetFonts = "get_fonts", e.GetFocusAssist = "get_focus_assist", e.SetFocusAssist = "set_focus_assist", e.GetNotificationsMode = "get_notifications_mode", e.SetNotificationsMode = "set_notifications_mode";
})(m ||= {});
// node_modules/@seelen-ui/lib/esm/src/handlers/mod.js
function h(...e) {
	let [t, n, r] = e;
	return a(t, n, r);
}
function ee(e, t, n) {
	return l(e, t, n);
}
// node_modules/@seelen-ui/lib/esm/src/utils/List.js
var te = class {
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
async function g(e, t, n) {
	return new e(await a(t, n));
}
function ne(e, t, n, r) {
	return l(n, (n) => {
		e(new t(n.payload));
	}, r);
}
var re = ie(globalThis, {});
function ie(e, t) {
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
var ae;
(function(e) {
	e.Release = "Release", e.Beta = "Beta", e.Nightly = "Nightly";
})(ae ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/SeelenWegMode.js
var oe;
(function(e) {
	e.FullWidth = "FullWidth", e.MinContent = "MinContent";
})(oe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/FancyToolbarSide.js
var se;
(function(e) {
	e.Top = "Top", e.Bottom = "Bottom";
})(se ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ResourceAttribute.js
var ce;
(function(e) {
	e.NotWorking = "NotWorking", e.StaffLiked = "StaffLiked", e.Promoted = "Promoted";
})(ce ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastTemplateType.js
var le;
(function(e) {
	e.ToastImageAndText01 = "ToastImageAndText01", e.ToastImageAndText02 = "ToastImageAndText02", e.ToastImageAndText03 = "ToastImageAndText03", e.ToastImageAndText04 = "ToastImageAndText04", e.ToastText01 = "ToastText01", e.ToastText02 = "ToastText02", e.ToastText03 = "ToastText03", e.ToastText04 = "ToastText04", e.ToastGeneric = "ToastGeneric", e.Unknown = "Unknown";
})(le ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/AppBarEdge.js
var ue;
(function(e) {
	e.Top = "Top", e.Left = "Left", e.Bottom = "Bottom", e.Right = "Right";
})(ue ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WegMiddleClickAction.js
var de;
(function(e) {
	e.CloseApp = "CloseApp", e.OpenNewInstance = "OpenNewInstance";
})(de ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ResourceStatus.js
var fe;
(function(e) {
	e.Draft = "Draft", e.Reviewing = "Reviewing", e.Rejected = "Rejected", e.Published = "Published", e.Deleted = "Deleted";
})(fe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/MatchingStrategy.js
var pe;
(function(e) {
	e.Equals = "Equals", e.StartsWith = "StartsWith", e.EndsWith = "EndsWith", e.Contains = "Contains", e.Regex = "Regex";
})(pe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastImageCropType.js
var me;
(function(e) {
	e.Circle = "Circle", e.Unknown = "Unknown";
})(me ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastActionAfterActivationBehavior.js
var he;
(function(e) {
	e.Default = "Default", e.PendingUpdate = "PendingUpdate", e.Unknown = "Unknown";
})(he ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WidgetInstanceMode.js
var ge;
(function(e) {
	e.Single = "Single", e.Multiple = "Multiple", e.ReplicaByMonitor = "ReplicaByMonitor";
})(ge ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/TwmNodeKind.js
var _e;
(function(e) {
	e.Leaf = "Leaf", e.Stack = "Stack", e.Vertical = "Vertical", e.Horizontal = "Horizontal";
})(_e ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/AppExtraFlag.js
var ve;
(function(e) {
	e.NoInteractive = "NoInteractive", e.WmFloat = "WmFloat", e.WmForce = "WmForce", e.WmUnmanage = "WmUnmanage", e.VdPinned = "VdPinned", e.Unknown = "Unknown";
})(ve ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/PlaybackSpeed.js
var ye;
(function(e) {
	e.xDot25 = "xDot25", e.xDot5 = "xDot5", e.xDot75 = "xDot75", e.x1 = "x1", e.x1Dot25 = "x1Dot25", e.x1Dot5 = "x1Dot5", e.x1Dot75 = "x1Dot75", e.x2 = "x2";
})(ye ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/MixBlendMode.js
var be;
(function(e) {
	e.normal = "normal", e.multiply = "multiply", e.screen = "screen", e.overlay = "overlay", e.darken = "darken", e.lighten = "lighten", e["color-dodge"] = "color-dodge", e["color-burn"] = "color-burn", e["hard-light"] = "hard-light", e["soft-light"] = "soft-light", e.difference = "difference", e.exclusion = "exclusion", e.hue = "hue", e.saturation = "saturation", e.color = "color", e.luminosity = "luminosity", e["plus-darker"] = "plus-darker", e["plus-lighter"] = "plus-lighter";
})(be ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ZOrder.js
var xe;
(function(e) {
	e.TopMost = "TopMost", e.NoTopMost = "NoTopMost", e.Top = "Top", e.Bottom = "Bottom";
})(xe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/Alignment.js
var _;
(function(e) {
	e.Start = "Start", e.Center = "Center", e.End = "End";
})(_ ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WidgetLoader.js
var Se;
(function(e) {
	e.Legacy = "Legacy", e.InternalReact = "InternalReact", e.Internal = "Internal", e.ThirdParty = "ThirdParty";
})(Se ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/CanvasSize.js
var Ce;
(function(e) {
	e.Small = "Small", e.Medium = "Medium", e.Large = "Large";
})(Ce ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/TwmReservation.js
var we;
(function(e) {
	e.Left = "Left", e.Right = "Right", e.Top = "Top", e.Bottom = "Bottom", e.Stack = "Stack", e.Float = "Float";
})(we ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WidgetPreset.js
var v;
(function(e) {
	e.None = "None", e.Desktop = "Desktop", e.Overlay = "Overlay", e.Popup = "Popup";
})(v ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WmDragBehavior.js
var Te;
(function(e) {
	e.Sort = "Sort", e.Swap = "Swap";
})(Te ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/HideMode.js
var Ee;
(function(e) {
	e.Never = "Never", e.Always = "Always", e.OnOverlap = "OnOverlap";
})(Ee ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WallpaperKind.js
var De;
(function(e) {
	e.Image = "Image", e.Video = "Video", e.Layered = "Layered", e.MediaPlayer = "MediaPlayer", e.Unsupported = "Unsupported";
})(De ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/OldWegItemSubtype.js
var Oe;
(function(e) {
	e.File = "File", e.Folder = "Folder", e.App = "App", e.UnknownV2_1_6 = "UnknownV2_1_6";
})(Oe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WegPinnedItemsVisibility.js
var ke;
(function(e) {
	e.Always = "Always", e.WhenPrimary = "WhenPrimary";
})(ke ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastDuration.js
var Ae;
(function(e) {
	e.Short = "Short", e.Long = "Long", e.Unknown = "Unknown";
})(Ae ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/NotificationsMode.js
var je;
(function(e) {
	e.All = "All", e.PriorityOnly = "PriorityOnly", e.AlarmsOnly = "AlarmsOnly";
})(je ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/FolderType.js
var Me;
(function(e) {
	e.Recent = "Recent", e.Desktop = "Desktop", e.Downloads = "Downloads", e.Documents = "Documents", e.Music = "Music", e.Pictures = "Pictures", e.Videos = "Videos";
})(Me ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/TwmStackPolicy.js
var Ne;
(function(e) {
	e.Manual = "Manual", e.AutoWhenOverflow = "AutoWhenOverflow", e.Auto = "Auto";
})(Ne ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/PowerMode.js
var Pe;
(function(e) {
	e.BatterySaver = "BatterySaver", e.BetterBattery = "BetterBattery", e.Balanced = "Balanced", e.HighPerformance = "HighPerformance", e.MaxPerformance = "MaxPerformance", e.GameMode = "GameMode", e.MixedReality = "MixedReality", e.Unknown = "Unknown";
})(Pe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastInputType.js
var Fe;
(function(e) {
	e.Text = "Text", e.Selection = "Selection", e.Unknown = "Unknown";
})(Fe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/MediaDeviceType.js
var Ie;
(function(e) {
	e.input = "input", e.output = "output";
})(Ie ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/RadioDeviceKind.js
var Le;
(function(e) {
	e.Other = "Other", e.WiFi = "WiFi", e.MobileBroadband = "MobileBroadband", e.Bluetooth = "Bluetooth", e.FM = "FM";
})(Le ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/Operand.js
var Re;
(function(e) {
	e["tiling-windows"] = "tiling-windows", e["is-reindexing"] = "is-reindexing";
})(Re ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastActionActivationType.js
var ze;
(function(e) {
	e.Foreground = "Foreground", e.Background = "Background", e.Protocol = "Protocol", e.System = "System", e.Unknown = "Unknown";
})(ze ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WidgetSelectSubtype.js
var Be;
(function(e) {
	e.List = "List", e.Inline = "Inline";
})(Be ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/SystrayIconAction.js
var Ve;
(function(e) {
	e.HoverEnter = "HoverEnter", e.HoverLeave = "HoverLeave", e.HoverMove = "HoverMove", e.LeftClick = "LeftClick", e.RightClick = "RightClick", e.MiddleClick = "MiddleClick", e.LeftDoubleClick = "LeftDoubleClick";
})(Ve ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ObjectPosition.js
var He;
(function(e) {
	e.top = "top", e.center = "center", e.bottom = "bottom", e.left = "left", e.right = "right";
})(He ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/StartOfWeek.js
var Ue;
(function(e) {
	e.Monday = "Monday", e.Sunday = "Sunday", e.Saturday = "Saturday";
})(Ue ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/TwmNodeLifetime.js
var We;
(function(e) {
	e.Temporal = "Temporal", e.Permanent = "Permanent";
})(We ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WmStackBarVisibility.js
var Ge;
(function(e) {
	e.Always = "Always", e.AsNeeded = "AsNeeded";
})(Ge ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastActionPlacement.js
var Ke;
(function(e) {
	e.ContextMenu = "ContextMenu", e.Unknown = "Unknown";
})(Ke ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastActionButtonStyle.js
var qe;
(function(e) {
	e.Sucess = "Sucess", e.Critical = "Critical", e.Unknown = "Unknown";
})(qe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WidgetStatus.js
var Je;
(function(e) {
	e.Pending = "Pending", e.Creating = "Creating", e.Mounting = "Mounting", e.Ready = "Ready", e.CrashedOnCreation = "CrashedOnCreation", e.Restarting = "Restarting";
})(Je ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/AdapterStatus.js
var Ye;
(function(e) {
	e.up = "up", e.down = "down";
})(Ye ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/PerformanceMode.js
var Xe;
(function(e) {
	e.Disabled = "Disabled", e.Minimal = "Minimal", e.Extreme = "Extreme";
})(Xe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/MultimonitorBehaviour.js
var Ze;
(function(e) {
	e.PerMonitor = "PerMonitor", e.Extend = "Extend";
})(Ze ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/SeelenWegSide.js
var Qe;
(function(e) {
	e.Left = "Left", e.Right = "Right", e.Top = "Top", e.Bottom = "Bottom";
})(Qe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/Comparator.js
var $e;
(function(e) {
	e.eq = "eq", e.ne = "ne", e.lt = "lt", e.le = "le", e.gt = "gt", e.ge = "ge";
})($e ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ResourceKind.js
var et;
(function(e) {
	e.Theme = "Theme", e.IconPack = "IconPack", e.Widget = "Widget", e.Plugin = "Plugin", e.Wallpaper = "Wallpaper", e.SoundPack = "SoundPack";
})(et ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WegTemporalItemsVisibility.js
var tt;
(function(e) {
	e.All = "All", e.OnMonitor = "OnMonitor";
})(tt ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/AppIdentifierType.js
var nt;
(function(e) {
	e.Exe = "Exe", e.Class = "Class", e.Title = "Title", e.Path = "Path";
})(nt ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ObjectFit.js
var rt;
(function(e) {
	e.fill = "fill", e.contain = "contain", e.cover = "cover";
})(rt ||= {}), new TextEncoder();
var it = {
	base32: new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"),
	base32hex: new TextEncoder().encode("0123456789ABCDEFGHIJKLMNOPQRSTUV"),
	base32crockford: new TextEncoder().encode("0123456789ABCDEFGHJKMNPQRSTVWXYZ")
}, at = {
	base32: (/* @__PURE__ */ new Uint8Array(128)).fill(32),
	base32hex: (/* @__PURE__ */ new Uint8Array(128)).fill(32),
	base32crockford: (/* @__PURE__ */ new Uint8Array(128)).fill(32)
};
it.base32.forEach((e, t) => at.base32[e] = t), it.base32hex.forEach((e, t) => at.base32hex[e] = t), it.base32crockford.forEach((e, t) => at.base32crockford[e] = t);
var ot = new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"), st = (/* @__PURE__ */ new Uint8Array(128)).fill(32);
ot.forEach((e, t) => st[e] = t), "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz".split("");
var ct = {
	base64: new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"),
	base64url: new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_")
}, lt = {
	base64: (/* @__PURE__ */ new Uint8Array(128)).fill(64),
	base64url: (/* @__PURE__ */ new Uint8Array(128)).fill(64)
};
ct.base64.forEach((e, t) => lt.base64[e] = t), ct.base64url.forEach((e, t) => lt.base64url[e] = t);
function ut(e, t, n, r, i) {
	for (let t = e.length - 2; t < e.length; ++t) if (e[t] === i) {
		for (let n = t + 1; n < e.length; ++n) if (e[n] !== i) throw TypeError(`Cannot decode input as base64: Invalid character (${String.fromCharCode(e[n])})`);
		e = e.subarray(0, t);
		break;
	}
	if ((e.length - n) % 4 == 1) throw RangeError(`Cannot decode input as base64: Length (${e.length - n}), excluding padding, must not have a remainder of 1 when divided by 4`);
	for (t += 3; t < e.length; t += 4) {
		let i = y(e[t - 3], r) << 18 | y(e[t - 2], r) << 12 | y(e[t - 1], r) << 6 | y(e[t], r);
		e[n++] = i >> 16, e[n++] = i >> 8 & 255, e[n++] = i & 255;
	}
	switch (t) {
		case e.length + 1: {
			let i = y(e[t - 3], r) << 18 | y(e[t - 2], r) << 12;
			e[n++] = i >> 16;
			break;
		}
		case e.length: {
			let i = y(e[t - 3], r) << 18 | y(e[t - 2], r) << 12 | y(e[t - 1], r) << 6;
			e[n++] = i >> 16, e[n++] = i >> 8 & 255;
			break;
		}
	}
	return n;
}
function y(e, t) {
	let n = t[e] ?? 64;
	if (n === 64) throw TypeError(`Cannot decode input as base64: Invalid character (${String.fromCharCode(e)})`);
	return n;
}
var dt = new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"), ft = (/* @__PURE__ */ new Uint8Array(128)).fill(64);
dt.forEach((e, t) => ft[e] = t);
// node_modules/@seelen-ui/lib/esm/deps/jsr.io/@std/encoding/1.0.11/base64url.js
var pt = 61, mt = new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"), ht = (/* @__PURE__ */ new Uint8Array(128)).fill(64);
mt.forEach((e, t) => ht[e] = t);
function gt(e) {
	let t = new TextEncoder().encode(e);
	return new Uint8Array(t.buffer.transfer(ut(t, 0, 0, ht, pt)));
}
// node_modules/@seelen-ui/lib/esm/deps/jsr.io/@std/encoding/1.0.11/_common16.js
var _t = new TextEncoder().encode("0123456789abcdef"), vt = (/* @__PURE__ */ new Uint8Array(128)).fill(16);
_t.forEach((e, t) => vt[e] = t), new TextEncoder().encode("ABCDEF").forEach((e, t) => vt[e] = t + 10);
// node_modules/@seelen-ui/lib/esm/deps/jsr.io/@std/encoding/1.0.11/hex.js
var yt = new TextEncoder().encode("0123456789abcdef"), bt = (/* @__PURE__ */ new Uint8Array(128)).fill(16);
yt.forEach((e, t) => bt[e] = t), new TextEncoder().encode("ABCDEF").forEach((e, t) => bt[e] = t + 10);
// node_modules/@seelen-ui/lib/esm/deps/jsr.io/@std/encoding/1.0.11/varint.js
var xt = /* @__PURE__ */ new ArrayBuffer(8);
new Uint32Array(xt), new BigUint64Array(xt);
// node_modules/@seelen-ui/lib/esm/src/utils/async.js
function St(e, t) {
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
var Ct = class {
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
		}, new wt(this._rawValue, () => {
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
}, wt = class {
	value;
	release;
	constructor(e, t) {
		this.value = e, this.release = t;
	}
}, Tt = { value: [] };
async function Et() {
	Tt.value = await h(m.SystemGetMonitors), ee(p.SystemMonitorsChanged, ({ payload: e }) => {
		Tt.value = e;
	});
}
function Dt(e, t) {
	return Tt.value.find((n) => n.rect.left <= e && e < n.rect.right && n.rect.top <= t && t < n.rect.bottom);
}
function Ot() {
	return Tt.value.find((e) => e.isPrimary);
}
function kt({ frame: { x: e, y: t, width: n, height: r }, originX: i, originY: a }) {
	i === _.Center ? e -= n / 2 : i === _.End && (e -= n), a === _.Center ? t -= r / 2 : a === _.End && (t -= r);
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
var b = new Ct(new class {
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
			this.originX === _.Center ? a.x -= o / 2 : this.originX === _.End && (a.x -= o), this.originY === _.Center ? a.y -= s / 2 : this.originY === _.End && (a.y -= s), this.fitOnScreen && (a = At(a));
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
}, Mt = class {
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
}, Nt = class {
	inner;
	constructor(e) {
		this.inner = e;
	}
	static getAsync() {
		return g(this, m.SystemGetColors);
	}
	static onChange(e) {
		return ne(e, this, p.ColorsChanged);
	}
	setAsCssVariables() {
		let e = new Mt("@deprecated/system-colors"), t = new Mt("@runtime/system-colors");
		for (let [n, r] of Object.entries(this.inner)) {
			let i = new Pt(r), { r: a, g: o, b: s } = r, c = n.replace("_", "-");
			e.addVariable(`--config-${c}-color`, i.toHexString()), e.addVariable(`--config-${c}-color-rgb`, `${a}, ${o}, ${s}`), c.startsWith("accent") && t.addVariable(`--system-${c}-color`, i.toHexString());
		}
		e.applyToDocument(), t.applyToDocument();
	}
}, Pt = class e {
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
}, Ft = class {
	inner;
	constructor(e) {
		this.inner = e, Object.assign(this, this.inner);
	}
	static default() {
		return g(this, m.StateGetDefaultSettings);
	}
	static getAsync() {
		return g(this, m.StateGetSettings);
	}
	static onChange(e) {
		return ne(e, this, p.StateSettingsChanged);
	}
	static loadCustom(e) {
		return g(this, m.StateGetSettings, { path: e });
	}
	getCurrentWidgetConfig() {
		let e = ln.getCurrent(), t = e.id, { monitorId: n, instanceId: r } = e.decoded, i = this.inner.byWidget[t], a = r ? i?.$instances?.[r] : void 0, o = n ? this.inner.monitorsV3[n]?.byWidget[t] : void 0;
		return {
			...e.getDefaultConfig(),
			...i || {},
			...a || {},
			...o || {}
		};
	}
	save() {
		return h(m.StateWriteSettings, { settings: this.inner });
	}
};
// node_modules/@seelen-ui/lib/esm/src/state/theme/theming.js
async function It() {
	let e = await Ft.getAsync(), t = await pn.getAsync();
	await pn.onChange((n) => {
		t = n, t.applyToDocument(e.activeThemes, e.byTheme);
	}), await Ft.onChange((n) => {
		e = n, t.applyToDocument(e.activeThemes, e.byTheme);
	}), Rt(), zt(), (await Nt.getAsync()).setAsCssVariables(), await Nt.onChange((e) => e.setAsCssVariables()), t.applyToDocument(e.activeThemes, e.byTheme);
}
var Lt = "\nhtml[data-animations-off] *,\nhtml[data-animations-off] *::before,\nhtml[data-animations-off] *::after {\n  animation-duration: 0.001ms !important;\n  animation-iteration-count: 1 !important;\n  animation-delay: 0s !important;\n\n  transition-duration: 0.001ms !important;\n  transition-delay: 0s !important;\n\n  scroll-behavior: auto !important;\n}";
function Rt() {
	let e = new Mt("@static/performance");
	e.addStyle(Lt), e.applyToDocument();
}
function zt() {
	Bt(), setInterval(Bt, 6e4);
}
function Bt() {
	let e = /* @__PURE__ */ new Date(), t = navigator.language, n = e.getHours(), r = e.getMinutes(), i = new Intl.DateTimeFormat(t, { weekday: "long" }).format(e), a = new Intl.DateTimeFormat(t, { month: "long" }).format(e), o = e.getDate(), s = e.getMonth() + 1, c = e.getFullYear(), l = new Mt("@runtime/date-variables");
	l.addVariable("--date-hour", String(n)), l.addVariable("--date-minute", String(r)), l.addVariable("--date-day-name", i), l.addVariable("--date-month-name", a), l.addVariable("--date-day", String(o)), l.addVariable("--date-month", String(s)), l.addVariable("--date-year", String(c)), l.applyToDocument();
}
// node_modules/@seelen-ui/lib/esm/src/state/widget/performance.js
async function Vt() {
	Ht(await h(m.StateGetPerformanceMode)), ee(p.StatePerformanceModeChanged, (e) => {
		Ht(e.payload);
	});
}
function Ht(e) {
	let t = document.documentElement;
	e === Xe.Extreme ? t.setAttribute("data-animations-off", "") : t.removeAttribute("data-animations-off");
}
// node_modules/@tauri-apps/api/dpi.js
var Ut = class {
	constructor(...e) {
		this.type = "Logical", e.length === 1 ? "Logical" in e[0] ? (this.width = e[0].Logical.width, this.height = e[0].Logical.height) : (this.width = e[0].width, this.height = e[0].height) : (this.width = e[0], this.height = e[1]);
	}
	toPhysical(e) {
		return new x(this.width * e, this.height * e);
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
}, x = class {
	constructor(...e) {
		this.type = "Physical", e.length === 1 ? "Physical" in e[0] ? (this.width = e[0].Physical.width, this.height = e[0].Physical.height) : (this.width = e[0].width, this.height = e[0].height) : (this.width = e[0], this.height = e[1]);
	}
	toLogical(e) {
		return new Ut(this.width / e, this.height / e);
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
}, S = class {
	constructor(e) {
		this.size = e;
	}
	toLogical(e) {
		return this.size instanceof Ut ? this.size : this.size.toLogical(e);
	}
	toPhysical(e) {
		return this.size instanceof x ? this.size : this.size.toPhysical(e);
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
}, Wt = class {
	constructor(...e) {
		this.type = "Logical", e.length === 1 ? "Logical" in e[0] ? (this.x = e[0].Logical.x, this.y = e[0].Logical.y) : (this.x = e[0].x, this.y = e[0].y) : (this.x = e[0], this.y = e[1]);
	}
	toPhysical(e) {
		return new C(this.x * e, this.y * e);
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
}, C = class {
	constructor(...e) {
		this.type = "Physical", e.length === 1 ? "Physical" in e[0] ? (this.x = e[0].Physical.x, this.y = e[0].Physical.y) : (this.x = e[0].x, this.y = e[0].y) : (this.x = e[0], this.y = e[1]);
	}
	toLogical(e) {
		return new Wt(this.x / e, this.y / e);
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
}, w = class {
	constructor(e) {
		this.position = e;
	}
	toLogical(e) {
		return this.position instanceof Wt ? this.position : this.position.toLogical(e);
	}
	toPhysical(e) {
		return this.position instanceof C ? this.position : this.position.toPhysical(e);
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
}, Gt = class e extends o {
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
function Kt(e) {
	return e == null ? null : typeof e == "string" ? e : e instanceof Gt ? e.rid : e;
}
// node_modules/@tauri-apps/api/window.js
var qt;
(function(e) {
	e[e.Critical = 1] = "Critical", e[e.Informational = 2] = "Informational";
})(qt ||= {});
var Jt = class {
	constructor(e) {
		this._preventDefault = !1, this.event = e.event, this.id = e.id;
	}
	preventDefault() {
		this._preventDefault = !0;
	}
	isPreventDefault() {
		return this._preventDefault;
	}
}, Yt;
(function(e) {
	e.None = "none", e.Normal = "normal", e.Indeterminate = "indeterminate", e.Paused = "paused", e.Error = "error";
})(Yt ||= {});
function Xt() {
	return new $t(window.__TAURI_INTERNALS__.metadata.currentWindow.label, { skip: !0 });
}
async function Zt() {
	return a("plugin:window|get_all_windows").then((e) => e.map((e) => new $t(e, { skip: !0 })));
}
var Qt = ["tauri://created", "tauri://error"], $t = class {
	constructor(e, t = {}) {
		this.label = e, this.listeners = Object.create(null), t?.skip || a("plugin:window|create", { options: {
			...t,
			parent: typeof t.parent == "string" ? t.parent : t.parent?.label,
			label: e
		} }).then(async () => this.emit("tauri://created")).catch(async (e) => this.emit("tauri://error", e));
	}
	static async getByLabel(e) {
		return (await Zt()).find((t) => t.label === e) ?? null;
	}
	static getCurrent() {
		return Xt();
	}
	static async getAll() {
		return Zt();
	}
	static async getFocusedWindow() {
		for (let e of await Zt()) if (await e.isFocused()) return e;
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
		if (Qt.includes(e)) for (let n of this.listeners[e] || []) n({
			event: e,
			id: -1,
			payload: t
		});
		else return d(e, t);
	}
	async emitTo(e, t, n) {
		if (Qt.includes(t)) for (let e of this.listeners[t] || []) e({
			event: t,
			id: -1,
			payload: n
		});
		else return f(e, t, n);
	}
	_handleTauriEvent(e, t) {
		return Qt.includes(e) ? (e in this.listeners ? this.listeners[e].push(t) : this.listeners[e] = [t], !0) : !1;
	}
	async scaleFactor() {
		return a("plugin:window|scale_factor", { label: this.label });
	}
	async innerPosition() {
		return a("plugin:window|inner_position", { label: this.label }).then((e) => new C(e));
	}
	async outerPosition() {
		return a("plugin:window|outer_position", { label: this.label }).then((e) => new C(e));
	}
	async innerSize() {
		return a("plugin:window|inner_size", { label: this.label }).then((e) => new x(e));
	}
	async outerSize() {
		return a("plugin:window|outer_size", { label: this.label }).then((e) => new x(e));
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
		return e && (t = e === qt.Critical ? { type: "Critical" } : { type: "Informational" }), a("plugin:window|request_user_attention", {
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
			value: e instanceof S ? e : new S(e)
		});
	}
	async setMinSize(e) {
		return a("plugin:window|set_min_size", {
			label: this.label,
			value: e instanceof S ? e : e ? new S(e) : null
		});
	}
	async setMaxSize(e) {
		return a("plugin:window|set_max_size", {
			label: this.label,
			value: e instanceof S ? e : e ? new S(e) : null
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
			value: e instanceof w ? e : new w(e)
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
			value: Kt(e)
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
			value: e instanceof w ? e : new w(e)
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
			value: e ? Kt(e) : void 0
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
			t.payload = new x(t.payload), e(t);
		});
	}
	async onMoved(e) {
		return this.listen(s.WINDOW_MOVED, (t) => {
			t.payload = new C(t.payload), e(t);
		});
	}
	async onCloseRequested(e) {
		return this.listen(s.WINDOW_CLOSE_REQUESTED, async (t) => {
			let n = new Jt(t);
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
					position: new C(t.payload.position)
				}
			});
		}), n = await this.listen(s.DRAG_OVER, (t) => {
			e({
				...t,
				payload: {
					type: "over",
					position: new C(t.payload.position)
				}
			});
		}), r = await this.listen(s.DRAG_DROP, (t) => {
			e({
				...t,
				payload: {
					type: "drop",
					paths: t.payload.paths,
					position: new C(t.payload.position)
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
			t.payload.size = new x(t.payload.size), e(t);
		});
	}
	async onThemeChanged(e) {
		return this.listen(s.WINDOW_THEME_CHANGED, e);
	}
}, en;
(function(e) {
	e.Disabled = "disabled", e.Throttle = "throttle", e.Suspend = "suspend";
})(en ||= {});
var tn;
(function(e) {
	e.Default = "default", e.FluentOverlay = "fluentOverlay";
})(tn ||= {});
var nn;
(function(e) {
	e.AppearanceBased = "appearanceBased", e.Light = "light", e.Dark = "dark", e.MediumLight = "mediumLight", e.UltraDark = "ultraDark", e.Titlebar = "titlebar", e.Selection = "selection", e.Menu = "menu", e.Popover = "popover", e.Sidebar = "sidebar", e.HeaderView = "headerView", e.Sheet = "sheet", e.WindowBackground = "windowBackground", e.HudWindow = "hudWindow", e.FullScreenUI = "fullScreenUI", e.Tooltip = "tooltip", e.ContentBackground = "contentBackground", e.UnderWindowBackground = "underWindowBackground", e.UnderPageBackground = "underPageBackground", e.LiquidGlassRegular = "liquidGlassRegular", e.LiquidGlassClear = "liquidGlassClear", e.Mica = "mica", e.Blur = "blur", e.Acrylic = "acrylic", e.Tabbed = "tabbed", e.TabbedDark = "tabbedDark", e.TabbedLight = "tabbedLight";
})(nn ||= {});
var rn;
(function(e) {
	e.FollowsWindowActiveState = "followsWindowActiveState", e.Active = "active", e.Inactive = "inactive";
})(rn ||= {});
// node_modules/@tauri-apps/api/webview.js
function an() {
	return new cn(Xt(), window.__TAURI_INTERNALS__.metadata.currentWebview.label, { skip: !0 });
}
async function on() {
	return a("plugin:webview|get_all_webviews").then((e) => e.map((e) => new cn(new $t(e.windowLabel, { skip: !0 }), e.label, { skip: !0 })));
}
var sn = ["tauri://created", "tauri://error"], cn = class {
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
		return (await on()).find((t) => t.label === e) ?? null;
	}
	static getCurrent() {
		return an();
	}
	static async getAll() {
		return on();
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
		if (sn.includes(e)) for (let n of this.listeners[e] || []) n({
			event: e,
			id: -1,
			payload: t
		});
		else return d(e, t);
	}
	async emitTo(e, t, n) {
		if (sn.includes(t)) for (let e of this.listeners[t] || []) e({
			event: t,
			id: -1,
			payload: n
		});
		else return f(e, t, n);
	}
	_handleTauriEvent(e, t) {
		return sn.includes(e) ? (e in this.listeners ? this.listeners[e].push(t) : this.listeners[e] = [t], !0) : !1;
	}
	async position() {
		return a("plugin:webview|webview_position", { label: this.label }).then((e) => new C(e));
	}
	async size() {
		return a("plugin:webview|webview_size", { label: this.label }).then((e) => new x(e));
	}
	async close() {
		return a("plugin:webview|webview_close", { label: this.label });
	}
	async setSize(e) {
		return a("plugin:webview|set_webview_size", {
			label: this.label,
			value: e instanceof S ? e : new S(e)
		});
	}
	async setPosition(e) {
		return a("plugin:webview|set_webview_position", {
			label: this.label,
			value: e instanceof w ? e : new w(e)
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
					position: new C(t.payload.position)
				}
			});
		}), n = await this.listen(s.DRAG_OVER, (t) => {
			e({
				...t,
				payload: {
					type: "over",
					position: new C(t.payload.position)
				}
			});
		}), r = await this.listen(s.DRAG_DROP, (t) => {
			e({
				...t,
				payload: {
					type: "drop",
					paths: t.payload.paths,
					position: new C(t.payload.position)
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
}, ln = class e {
	static getCurrent() {
		let t = re;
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
		this.def = e, this.webview = an(), this.window = Xt();
		let [t, n] = dn(), r = new URLSearchParams(n), i = Object.freeze(Object.fromEntries(r));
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
		for (let t of this.def.settings) Object.assign(e, fn(t));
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
		let e = !1, t = St(() => {
			this.hide();
		}, 100);
		ee(p.GlobalFocusChanged, ({ payload: n }) => {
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
		this.window.onMoved(St((t) => {
			let { x: n, y: r } = t.payload;
			e.setItem("x", n.toString()), e.setItem("y", r.toString()), console.info(`Widget position saved: ${n} ${r}`);
		}, 500)), t || this.window.onResized(St((t) => {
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
			switch (this.runtimeState.initialized = !0, this.runtimeState.hwnd = await h(m.GetSelfWindowId), this.destroyOnHide = e.closeOnHide ?? this.def.lazy, e.normalizeDevicePixelRatio && await this.normalizeDevicePixelRatio(), await Et(), await b.runExclusive(async (e) => {
				await e.init(this);
			}), e.autoSizeByContent && (this.autoSizer = new jt(this, e.autoSizeByContent, e.autoSizeFitOnScreen ?? !0)), (e.saveAndRestoreLastRect ?? this.def.preset === v.Desktop) && await this.persistPositionAndSize(), (e.hideOnFocusLoss ?? this.def.preset === v.Popup) && this.hideOnFocusLoss(), this.def.preset) {
				case v.None: break;
				case v.Desktop:
					this.applyDesktopPreset();
					break;
				case v.Overlay:
					this.applyOverlayPreset();
					break;
				case v.Popup: this.applyPopupPreset();
			}
			(e.useThemes ?? !0) && await It(), e.disableCssAnimations ?? !0 ? await Vt() : console.trace("Animations won't be disabled because widget configuration");
		}
	}
	async ready(e = {}) {
		let { show: t = !this.def.lazy } = e;
		if (!this.runtimeState.initialized) throw Error("Widget was not initialized before ready");
		this.runtimeState.ready ? console.warn("Widget is already ready") : (this.runtimeState.ready = !0, await this.autoSizer?.execute(), t && !await this.window.isVisible() && await this.show(), await h(m.SetCurrentWidgetStatus, { status: Je.Ready }));
	}
	onTrigger(e) {
		this.webview.listen(p.WidgetTriggered, ({ payload: t }) => {
			e(t);
		});
	}
	async __unsafe_setPosition(e, t) {
		await h(m.SetSelfPosition, { rect: {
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
		un.cancel(), await this.window.show();
	}
	async focus() {
		this.runtimeState.firstFocus && (await an().setFocus(), this.runtimeState.firstFocus = !1), await h(m.RequestFocus, { hwnd: this.runtimeState.hwnd }).catch(() => {});
	}
	hide() {
		this.window.hide(), this.destroyOnHide && un();
	}
}, un = St(() => {
	ln.self.window.close();
}, 3e4);
function dn() {
	let e = an().label, [t, n] = new TextDecoder().decode(gt(e)).split("?");
	if (!t) throw Error("Missing widget id on webview label");
	return [t, n];
}
function fn(e) {
	let t = {};
	if ("group" in e) for (let n of e.group.items) Object.assign(t, fn(n));
	else {
		let n = e;
		"key" in n && "defaultValue" in n && (t[n.key] = n.defaultValue);
	}
	return t;
}
// node_modules/@seelen-ui/lib/esm/src/state/theme/mod.js
var pn = class extends te {
	static getAsync() {
		return g(this, m.StateGetThemes);
	}
	static onChange(e) {
		return ne(e, this, p.StateThemesChanged);
	}
	applyToDocument(e, t) {
		let n = [];
		for (let t of this.asArray()) e.includes(t.id) && n.push(new mn(t));
		n.sort((t, n) => e.indexOf(t.id) - e.indexOf(n.id)), _n();
		for (let e of n) e.applyToDocument(t[e.id]);
	}
}, mn = class {
	constructor(e) {
		Object.assign(this, e);
	}
	forEachVariableDefinition(e) {
		gn(this.settings, e);
	}
	applyToDocument(e = {}) {
		let t = ln.self.id, n = "";
		this.forEachVariableDefinition((e) => {
			hn(e.name) && (n += `
        @property ${e.name} {
          syntax: "${e.syntax}";
          inherits: true;
          initial-value: ${e.initialValue}${"initialValueUnit" in e ? e.initialValueUnit : ""};
        }
      `);
		});
		let r = "theme-" + this.id.toLowerCase().replaceAll("@", "").replaceAll(/[^a-zA-Z0-9\-\_]/g, "_");
		n += `@layer ${r}-shared {\n${this.sharedStyles}\n}\n`;
		let i = Object.entries(e).filter(([e, t]) => hn(e)).map(([e, t]) => `${e}: ${t || ""};`).join("\n");
		n += `@layer ${r} {\n:root {${i}}\n${this.styles[t] ?? ""}\n}\n`, this.removeFromDocument();
		let a = document.createElement("style");
		a.id = this.id, a.textContent = n, a.setAttribute("data-source", "theme"), document.head.appendChild(a);
	}
	removeFromDocument() {
		document.getElementById(this.id)?.remove();
	}
};
function hn(e) {
	return /^--[\w\d-]*$/.test(e);
}
function gn(e, t) {
	for (let n of e) "group" in n ? gn(n.group.items, t) : t(n);
}
function _n() {
	let e = document.querySelectorAll("style[data-source=\"theme\"]");
	for (let t of e) t instanceof HTMLStyleElement && t.remove();
}
// node_modules/@seelen-ui/lib/esm/src/system_state/monitors.js
var vn = class extends te {
	static getAsync() {
		return g(this, m.SystemGetMonitors);
	}
	static onChange(e) {
		return ne(e, this, p.SystemMonitorsChanged);
	}
}, yn = [
	"hidden",
	"compact",
	"preview",
	"expanded"
], bn = [
	"compact",
	"preview",
	"expanded"
];
function xn(e) {
	let t = e?.pinned === !0, n = t && e?.state === "expanded" ? "expanded" : "compact";
	return {
		state: n,
		source: n === "expanded" ? "user" : null,
		pinned: t
	};
}
function Sn(e) {
	return {
		pinned: e.pinned,
		state: e.pinned && e.state === "expanded" ? "expanded" : "compact"
	};
}
function T(e, t, n = "user", r = {}) {
	let i = {
		...e,
		...r,
		state: t,
		source: t === "compact" || t === "hidden" ? null : n
	};
	return i.state === e.state && i.source === e.source && i.pinned === e.pinned ? e : i;
}
function Cn(e, t, n = {}) {
	let { state: r, source: i, pinned: a } = e;
	switch (t) {
		case "hover-open": return r === "compact" && n.hoverPeek !== !1 ? T(e, "preview", "hover") : e;
		case "hover-close": return r === "preview" && i !== "user" ? T(e, "compact") : e;
		case "pill": return r === "expanded" || r === "hidden" ? T(e, "compact") : T(e, "expanded", "user");
		case "open": return T(e, "expanded", "user");
		case "outside": return r === "expanded" && a ? e : r === "expanded" || r === "preview" ? T(e, "compact") : e;
		case "escape": return r === "expanded" || r === "preview" ? T(e, "compact") : r === "compact" ? T(e, "hidden", null, { pinned: !1 }) : e;
		case "hotkey": return r === "expanded" ? T(e, "compact") : T(e, "expanded", "user");
		case "hide": return T(e, "hidden", null, { pinned: !1 });
		case "reveal": return r === "hidden" ? T(e, "compact") : e;
		case "announce": return r === "compact" ? T(e, "preview", "announce") : e;
		case "announce-end": return r === "preview" && i === "announce" ? T(e, "compact") : e;
		case "watched": return r === "preview" && i === "announce" ? T(e, "preview", "hover") : e;
		case "pin": return a ? {
			...e,
			pinned: !1
		} : T(e, "expanded", "user", { pinned: !0 });
		case "step-up":
		case "step-down": {
			if (r === "hidden") return t === "step-down" ? T(e, "compact") : e;
			let n = bn.indexOf(r) + (t === "step-down" ? 1 : -1);
			return n < 0 || n >= bn.length ? e : T(e, bn[n], "user");
		}
		default: return e;
	}
}
function wn(e) {
	return yn.indexOf(e) - 1;
}
// src/placement.js
var Tn = [
	"top",
	"bottom",
	"left",
	"right",
	"free"
], En = Object.freeze({
	edge: "top",
	offset: .5,
	gap: 12,
	monitorId: null,
	anchorX: .5,
	anchorY: .12
}), Dn = (e, t, n) => Math.min(n, Math.max(t, e)), On = (e, t) => Number.isFinite(e) ? Dn(e, 0, 1) : t;
function kn(e) {
	let t = e && typeof e == "object" ? e : {}, n = Number(t.gap);
	return {
		edge: Tn.includes(t.edge) ? t.edge : En.edge,
		offset: On(Number(t.offset), En.offset),
		gap: Number.isFinite(n) ? Dn(Math.round(n), 0, 200) : En.gap,
		monitorId: typeof t.monitorId == "string" && t.monitorId ? t.monitorId : null,
		anchorX: On(Number(t.anchorX), En.anchorX),
		anchorY: On(Number(t.anchorY), En.anchorY)
	};
}
function An(e) {
	let t = e?.rect;
	return t && [
		t.left,
		t.top,
		t.right,
		t.bottom
	].every(Number.isFinite) && t.right > t.left && t.bottom > t.top;
}
function jn(e, t) {
	let n = (Array.isArray(e) ? e : []).filter(An);
	return n.find((e) => t && e.id === t) || n.find((e) => e.isPrimary) || n[0] || null;
}
function Mn(e, t) {
	let n = (Array.isArray(e) ? e : []).filter(An);
	return n.length < 2 ? null : n[(n.findIndex((e) => e.id === t) + 1) % n.length];
}
function Nn(e) {
	return e.edge === "free" ? e.anchorY > .55 ? "up" : "down" : {
		top: "down",
		bottom: "up",
		left: "right",
		right: "left"
	}[e.edge];
}
function Pn(e, t, n, r = n) {
	let i = kn(e), a = t.rect, o = Number.isFinite(t.scaleFactor) && t.scaleFactor > 0 ? t.scaleFactor : 1, s = a.right - a.left, c = a.bottom - a.top, l = Math.min(Math.round(n.width * o), s), u = Math.min(Math.round(n.height * o), c), d = i.gap * o, f, p;
	switch (i.edge) {
		case "top":
			f = a.left + i.offset * s - l / 2, p = a.top + d;
			break;
		case "bottom":
			f = a.left + i.offset * s - l / 2, p = a.bottom - d - 48 * o - u;
			break;
		case "left":
			f = a.left + d, p = a.top + i.offset * c - u / 2;
			break;
		case "right":
			f = a.right - d - l, p = a.top + i.offset * c - u / 2;
			break;
		default: {
			let e = Math.round(r.height * o), t = a.top + i.anchorY * c - e / 2;
			f = a.left + i.anchorX * s - l / 2, p = Nn(i) === "up" ? t + e - u : t;
		}
	}
	return f = Math.round(Dn(f, a.left, a.right - l)), p = Math.round(Dn(p, a.top, a.bottom - u)), {
		left: f,
		top: p,
		right: f + l,
		bottom: p + u
	};
}
function Fn(e, t, n) {
	return (Array.isArray(e) ? e : []).filter(An).find((e) => t >= e.rect.left && t < e.rect.right && n >= e.rect.top && n < e.rect.bottom) || null;
}
function In(e, t, n, r) {
	let i = n.x + r.width / 2, a = n.y + r.height / 2, o = Fn(t, i, a) || jn(t, e.monitorId);
	if (!o) return kn(e);
	let s = o.rect;
	return kn({
		...e,
		edge: "free",
		monitorId: o.id,
		anchorX: (i - s.left) / (s.right - s.left),
		anchorY: (a - s.top) / (s.bottom - s.top)
	});
}
function Ln(e, t) {
	return !!(e && t) && e.left === t.left && e.top === t.top && e.right === t.right && e.bottom === t.bottom;
}
// src/content.js
var E = {
	focus: 1500,
	break: 300
}, Rn = [
	"today",
	"deadlines",
	"checklist",
	"focus",
	"exam"
], zn = [
	"auto",
	"focus",
	"exam",
	"tasks"
], D = Object.freeze({
	sections: Object.freeze({
		today: !0,
		deadlines: !0,
		checklist: !0,
		focus: !0,
		exam: !0
	}),
	accent: "#3987f6",
	refreshMinutes: 1,
	staleHours: 24,
	hoverPeek: !0,
	autoPeek: !0,
	pillPin: "auto"
}), Bn = (e, t = 120) => typeof e == "string" ? e.slice(0, t) : "", O = (e) => Number.isFinite(e) ? e : null, Vn = (e) => typeof e == "string" && e.length <= 120 ? e : null;
function Hn(e) {
	return !e || typeof e != "object" ? null : {
		id: Vn(e.id),
		kind: e.kind === "exam" ? "exam" : "homework",
		title: Bn(e.title) || "Ohne Titel",
		date: /^\d{4}-\d{2}-\d{2}$/.test(e.date || "") ? e.date : null,
		days: O(e.days),
		overdue: e.overdue === !0
	};
}
function Un(e) {
	return !e || typeof e != "object" || !Vn(e.id) ? null : {
		id: e.id,
		text: Bn(e.text) || "Ohne Titel",
		checked: e.checked === !0,
		kind: e.kind === "homework" ? "homework" : "custom"
	};
}
function Wn(e) {
	let t = e && typeof e == "object" ? e : {}, n = {};
	for (let e of Rn) n[e] = typeof t.sections?.[e] == "boolean" ? t.sections[e] : D.sections[e];
	return {
		sections: n,
		accent: /^#[0-9a-f]{6}$/i.test(t.accent || "") ? t.accent : D.accent,
		refreshMinutes: [
			1,
			5,
			15
		].includes(t.refreshMinutes) ? t.refreshMinutes : D.refreshMinutes,
		staleHours: [
			6,
			12,
			24,
			48
		].includes(t.staleHours) ? t.staleHours : D.staleHours,
		hoverPeek: typeof t.hoverPeek == "boolean" ? t.hoverPeek : D.hoverPeek,
		autoPeek: typeof t.autoPeek == "boolean" ? t.autoPeek : D.autoPeek,
		pillPin: zn.includes(t.pillPin) ? t.pillPin : D.pillPin
	};
}
function Gn(e) {
	return !e || typeof e != "object" ? null : {
		phase: e.phase === "work" ? "work" : e.phase ? "break" : null,
		status: [
			"running",
			"paused",
			"workDone",
			"breakDone"
		].includes(e.status) ? e.status : "idle",
		endsAt: O(e.endsAt),
		remainingMs: O(e.remainingMs),
		durationMs: O(e.durationMs),
		minutesToday: Math.max(0, Math.round(O(e.minutesToday) || 0)),
		task: Bn(e.task) || null
	};
}
var Kn = "Das sind keine Study-Hub-Daten. In Study Hub auf «Daten kopieren» klicken.";
function qn(e) {
	let t = Date.parse(e?.generatedAt);
	if (!e || e.version !== 1 || !Number.isFinite(t) || !Array.isArray(e.deadlines) || !Number.isFinite(e.openHomeworkCount)) throw Error(Kn);
	let n = e.checklist && typeof e.checklist == "object" ? e.checklist : null, r = n ? {
		done: Math.max(0, Math.floor(O(n.done) || 0)),
		total: Math.max(0, Math.floor(O(n.total) || 0)),
		items: Array.isArray(n.items) ? n.items.slice(0, 8).map(Un).filter(Boolean) : null
	} : null;
	return {
		version: 1,
		generatedAt: new Date(t).toISOString(),
		startHere: Hn(e.startHere),
		nextExam: Hn(e.nextExam),
		openHomeworkCount: Math.max(0, Math.floor(e.openHomeworkCount)),
		deadlines: e.deadlines.slice(0, 3).map(Hn).filter(Boolean),
		today: Array.isArray(e.today) ? e.today.slice(0, 5).map(Hn).filter(Boolean) : null,
		checklist: r,
		focus: Gn(e.focus),
		display: Wn(e.display)
	};
}
function Jn(e = /* @__PURE__ */ new Date()) {
	let t = (e) => String(e).padStart(2, "0");
	return e.getFullYear() + "-" + t(e.getMonth() + 1) + "-" + t(e.getDate());
}
function k(e, t = /* @__PURE__ */ new Date()) {
	if (e?.date) {
		let [n, r, i] = e.date.split("-").map(Number), a = new Date(n, r - 1, i), o = new Date(t.getFullYear(), t.getMonth(), t.getDate());
		return Math.round((a - o) / 864e5);
	}
	return e?.days ?? null;
}
function Yn(e) {
	return e == null ? "ohne Datum" : e < -1 ? Math.abs(e) + " Tage überfällig" : e === -1 ? "seit gestern" : e === 0 ? "heute" : e === 1 ? "morgen" : "in " + e + " Tagen";
}
function Xn(e) {
	return e == null ? "" : e < 0 ? "!" : e === 0 ? "heute" : e + "T";
}
function Zn(e) {
	let t = Math.max(0, Math.floor(e));
	return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
}
function A(e, t = Date.now()) {
	let n = e?.focus;
	if (!n || n.status !== "running" || !n.endsAt) return null;
	let r = Math.ceil((n.endsAt - t) / 1e3);
	return r > 0 ? {
		...n,
		remaining: r
	} : null;
}
function Qn(e, t = /* @__PURE__ */ new Date()) {
	return e?.today ?? (e?.deadlines || []).filter((e) => e.kind === "homework" && (k(e, t) ?? 1) <= 0);
}
function $n(e, t = {}) {
	let n = e?.checklist?.items;
	return n ? n.map((e) => {
		let n = Object.hasOwn(t, e.id) ? t[e.id] : e.checked;
		return {
			...e,
			checked: n,
			pending: n !== e.checked
		};
	}) : null;
}
function er(e, t = {}) {
	return (e?.checklist?.items || []).filter((e) => Object.hasOwn(t, e.id) && t[e.id] !== e.checked).map((e) => ({
		id: e.id,
		checked: t[e.id]
	}));
}
function tr(e) {
	let t = e.map((e) => encodeURIComponent(e.id) + "~" + +!!e.checked).join(",");
	return "/?widget-check=" + encodeURIComponent(t);
}
function nr({ snapshot: e, timer: t, pin: n = "auto", now: r = /* @__PURE__ */ new Date() }) {
	let i = A(e, r.getTime());
	if (i || t?.running) {
		let n = i ? i.remaining : t.remaining, r = i ? i.phase !== "work" : t.mode === "break", a = i?.task || e?.focus?.task;
		return {
			tone: "live",
			text: r ? "Pause" : a || "Fokus",
			side: Zn(n),
			short: Zn(n)
		};
	}
	if (!e) return {
		tone: "muted",
		text: "Study Hub",
		side: "Strg+V",
		short: "SH"
	};
	let a = e.nextExam, o = a ? k(a, r) : null, s = Qn(e, r), c = s.filter((e) => (k(e, r) ?? 0) < 0), l = e.checklist, u = l && l.total ? l.total - l.done : s.length;
	if (n === "focus") {
		let e = t || {
			mode: "focus",
			remaining: E.focus
		};
		return {
			tone: "calm",
			text: e.mode === "break" ? "Pause bereit" : "Fokus bereit",
			side: Zn(e.remaining),
			short: Zn(e.remaining)
		};
	}
	return n === "exam" ? a && o !== null && o >= 0 ? {
		tone: o <= 3 ? "soon" : "calm",
		text: a.title,
		side: o === 0 ? "heute" : Yn(o),
		short: Xn(o)
	} : {
		tone: "done",
		text: "Keine Prüfung geplant",
		side: "",
		short: "–"
	} : n === "tasks" ? c.length ? {
		tone: "warn",
		text: e.openHomeworkCount + " offen",
		side: c.length + " überfällig",
		short: String(e.openHomeworkCount)
	} : {
		tone: u ? "calm" : "done",
		text: e.openHomeworkCount + " offen",
		side: l && l.total ? l.done + "/" + l.total + " heute" : "",
		short: String(e.openHomeworkCount)
	} : c.length ? {
		tone: "warn",
		text: c.length > 1 ? c.length + " überfällig" : c[0].title,
		side: c.length > 1 ? "" : "überfällig",
		short: "!" + c.length
	} : a && o !== null && o >= 0 && o <= 3 ? {
		tone: "soon",
		text: a.title,
		side: o === 0 ? "Prüfung heute" : "Prüfung " + Yn(o),
		short: Xn(o)
	} : s.length ? {
		tone: "soon",
		text: s.length > 1 ? s.length + " heute fällig" : s[0].title,
		side: s.length > 1 ? "" : "heute",
		short: String(s.length)
	} : u > 0 ? {
		tone: "calm",
		text: u === 1 ? "1 Punkt offen" : u + " Punkte offen",
		side: "heute",
		short: String(u)
	} : {
		tone: "idle",
		text: "Study Hub",
		side: "",
		short: "SH"
	};
}
// index.js
var rr = "3.0.0", j = (e) => document.getElementById(e), ir = "https://em-vs-study-hub.vercel.app", ar = "studyhub-seelen-snapshot-v1", or = "studyhub-seelen-timer-v1", sr = "studyhub-seelen-ui-state-v3", cr = "studyhub-seelen-announced-v1", lr = "studyhub-seelen-place-v1", ur = "studyhub-seelen-pending-v1", dr = 340, fr = 40, pr = 168, mr = 300, hr = 44, gr = 104, _r = 56, vr = 6, yr = 220, br = 450, xr = 160, Sr = 6e3, Cr = 4, M = null;
try {
	M = ln.self;
} catch {
	M = null;
}
var N = !!M, wr = ir, P = null, F = jr(), I = {}, Tr = null, Er = null, Dr = null, Or = !1, L = !1, kr = null;
function R(e, t) {
	try {
		let n = localStorage.getItem(e);
		return n ? JSON.parse(n) : t;
	} catch {
		return t;
	}
}
function z(e, t) {
	if (N || e === ar) try {
		localStorage.setItem(e, JSON.stringify(t));
	} catch (t) {
		console.warn("[StudyHub] could not save", e, t);
	}
}
function Ar() {
	try {
		let e = R(ar, null);
		return e ? qn(e) : null;
	} catch {
		return null;
	}
}
function jr() {
	let e = {
		mode: "focus",
		remaining: E.focus,
		running: !1,
		endsAt: null
	}, t = R(or, null);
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
			remaining: E[r],
			running: !1,
			endsAt: null
		};
	}
	let r = E[t.mode], i = Number.isFinite(t.remaining) ? Math.min(r, Math.max(0, Math.floor(t.remaining))) : r;
	return {
		mode: t.mode,
		remaining: i,
		running: !1,
		endsAt: null
	};
}
function Mr() {
	let e = R(ur, null);
	return !e || typeof e != "object" ? {} : Object.fromEntries(Object.entries(e).filter(([, e]) => typeof e == "boolean"));
}
function Nr() {
	let e = P?.checklist?.items || [], t = {};
	for (let [n, r] of Object.entries(I)) {
		let i = e.find((e) => e.id === n);
		i && i.checked !== r && (t[n] = r);
	}
	I = t, z(ur, I);
}
function Pr(e, t) {
	return P = qn(typeof e == "string" ? JSON.parse(e) : e), kr = null, z(ar, P), Nr(), hi(), Ei(), A(P) && $(), t && G("Daten übernommen (Stand " + Ir(P.generatedAt) + ")."), P;
}
var Fr = new Intl.DateTimeFormat("de-CH", {
	weekday: "short",
	day: "numeric",
	month: "short"
});
function Ir(e) {
	return new Date(e).toLocaleTimeString("de-CH", {
		hour: "2-digit",
		minute: "2-digit"
	});
}
function B() {
	return P?.display || Wn(null);
}
function Lr() {
	return P ? (Date.now() - Date.parse(P.generatedAt)) / 36e5 >= B().staleHours : !1;
}
function Rr() {
	try {
		return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	} catch {
		return !1;
	}
}
var V = xn(R(sr, null)), H = {
	hoverOpen: 0,
	hoverClose: 0,
	announce: 0,
	reveal: 0
}, zr = !1, Br = !1;
function U(e) {
	clearTimeout(H[e]), H[e] = 0;
}
function Vr() {
	for (let e of Object.keys(H)) U(e);
}
function W(e) {
	let t = Cn(V, e, { hoverPeek: B().hoverPeek });
	if (t === V) return !1;
	let n = t.state !== V.state;
	return V = t, n && Vr(), Hr(), z(sr, Sn(V)), n && Z(), !0;
}
function Hr() {
	let e = j("sh"), t = wn(V.state);
	e.dataset.state = V.state, e.dataset.source = V.source || "", e.classList.toggle("pinned", V.pinned), j("peek").inert = t < 1, j("panel").inert = t < 2, j("island").inert = t < 0, j("peek").setAttribute("aria-hidden", String(t < 1)), j("panel").setAttribute("aria-hidden", String(t < 2)), j("pill").setAttribute("aria-expanded", String(t > 0)), j("handle").tabIndex = t < 0 ? 0 : -1, j("pin").setAttribute("aria-pressed", String(V.pinned)), j("pin").querySelector("span").textContent = V.pinned ? "Angeheftet" : "Anheften";
	let n = document.activeElement;
	n && n !== document.body && (t < 1 && j("peek").contains(n) || t < 2 && j("panel").contains(n) || t < 0 && j("island").contains(n)) && j(t < 0 ? "handle" : "pill").focus({ preventScroll: !0 });
}
function G(e, t = !1) {
	e && Q(e, t), W("announce") && (H.announce = setTimeout(() => {
		Ur() || W("announce-end");
	}, Sr));
}
function Ur() {
	try {
		return j("island").matches(":hover");
	} catch {
		return !1;
	}
}
j("island").addEventListener("pointerenter", (e) => {
	e.pointerType === "touch" || Y.active || (U("hoverClose"), V.state === "preview" && V.source === "announce" ? (U("announce"), W("watched")) : V.state !== "compact" || zr || Br || !B().hoverPeek || (U("hoverOpen"), H.hoverOpen = setTimeout(() => {
		Ur() && !Y.active && W("hover-open");
	}, yr)));
}), j("island").addEventListener("pointerleave", () => {
	zr = !1, U("hoverOpen"), V.state === "preview" && V.source !== "user" && (U("hoverClose"), H.hoverClose = setTimeout(() => W("hover-close"), br));
}), document.documentElement.addEventListener("pointerenter", () => {
	V.state === "hidden" && (U("reveal"), H.reveal = setTimeout(() => {
		Br = !0, W("reveal");
	}, xr));
}), document.documentElement.addEventListener("pointerleave", () => {
	U("reveal"), Br = !1;
}), j("handle").addEventListener("click", () => W("reveal")), j("pill").addEventListener("click", () => {
	if (Y.suppressClick) return;
	let e = V.state === "expanded";
	W("pill"), e && (zr = !0);
}), j("peek").addEventListener("click", (e) => {
	V.state !== "preview" || e.target.closest("button, a, label, textarea, input") || W("open");
}), document.addEventListener("pointerdown", (e) => {
	!j("island").contains(e.target) && !j("handle").contains(e.target) && W("outside");
}), window.addEventListener("blur", () => {
	L || Y.active || (zr = !1, W("outside"));
}), window.addEventListener("focus", () => {
	setTimeout(() => {
		L = !1;
	}, 300);
});
var Wr = {
	f: () => Si(),
	o: () => vi(),
	p: () => Gr(),
	h: () => W("hide"),
	m: () => Yr()
};
document.addEventListener("keydown", (e) => {
	let t = e.target.closest?.("textarea, input");
	if (e.key === "Escape") {
		if (t && e.target.id === "paste-box") {
			Ti(), e.preventDefault();
			return;
		}
		W("escape") && e.preventDefault();
		return;
	}
	if (t || e.altKey || e.ctrlKey || e.metaKey) return;
	if (e.key === "ArrowDown" || e.key === "ArrowUp") {
		if (e.target !== j("pill")) return;
		e.preventDefault();
		let t = Nn(J()) === "up" ? "ArrowUp" : "ArrowDown";
		W(e.key === t ? "step-down" : "step-up");
		return;
	}
	let n = Wr[e.key.toLowerCase()];
	n && !e.repeat && V.state !== "hidden" && (e.preventDefault(), n());
});
function Gr() {
	W("pin"), Q(V.pinned ? "Angeheftet: bleibt offen, bis du es schliesst." : "Nicht mehr angeheftet.");
}
var K = {
	edge: "top",
	offset: .5,
	gap: 12
}, q = [], Kr = null;
function J() {
	return kn({
		...R(lr, {}) || {},
		...K,
		edge: Kr || K.edge
	});
}
function qr() {
	return jn(q, J().monitorId);
}
function Jr(e) {
	z(lr, {
		...R(lr, {}) || {},
		...e
	});
}
function Yr() {
	let e = Mn(q, qr()?.id);
	e && (Jr({ monitorId: e.id }), X = null, Z(), Q("Auf Bildschirm " + (q.indexOf(e) + 1) + " verschoben."));
}
function Xr() {
	let e = J(), t = j("sh");
	t.dataset.edge = e.edge, t.dataset.grow = Nn(e), j("move-screen").hidden = q.length < 2;
}
var Y = {
	start: null,
	active: !1,
	suppressClick: !1,
	settle: 0
};
j("pill").addEventListener("pointerdown", (e) => {
	e.button === 0 && N && J().edge === "free" && (Y.start = {
		x: e.screenX,
		y: e.screenY
	});
}), j("pill").addEventListener("pointermove", (e) => {
	Y.start && !Y.active && e.buttons & 1 && (Math.hypot(e.screenX - Y.start.x, e.screenY - Y.start.y) < Cr || (Y.start = null, Y.active = !0, Y.suppressClick = !0, Vr(), V.state !== "compact" && W("outside"), M.window.startDragging().catch((e) => {
		console.warn("[StudyHub] dragging not allowed", e), Q("Ziehen erlaubt diese Seelen-Version nicht. Position in den Seelen-Einstellungen wählen.", !0), Zr();
	})));
}), window.addEventListener("pointerup", () => {
	Y.start = null, setTimeout(() => {
		Y.suppressClick = !1;
	}, 0);
});
function Zr() {
	Y.active = !1, Y.start = null, setTimeout(() => {
		Y.suppressClick = !1;
	}, 250);
}
async function Qr() {
	try {
		let e = await M.window.outerPosition(), t = X ? {
			width: X.right - X.left,
			height: X.bottom - X.top
		} : {
			width: 0,
			height: 0
		}, n = In(J(), q, e, t);
		Jr({
			monitorId: n.monitorId,
			anchorX: n.anchorX,
			anchorY: n.anchorY
		});
	} catch (e) {
		console.warn("[StudyHub] could not read the new position", e);
	}
	Zr(), X = null, Xr(), Z();
}
var X = null, $r = null, ei = 0, ti = null;
function ni() {
	let e = j("pill"), t = e.cloneNode(!0);
	t.removeAttribute("id"), t.classList.add("probe"), e.parentElement.append(t);
	let n = t.scrollWidth;
	return t.remove(), Math.min(mr, Math.max(pr, Math.ceil(n / 8) * 8));
}
function ri(e) {
	return Math.ceil(e.scrollHeight);
}
function Z() {
	Xr();
	let e = wn(V.state), t = J().edge, n = t === "left" || t === "right", r = qr(), i = r ? (r.rect.bottom - r.rect.top) / (r.scaleFactor || 1) : window.screen?.availHeight || 900;
	document.documentElement.style.setProperty("--scroll-max", Math.max(160, Math.min(420, Math.round(i * .62) - 200)) + "px");
	let a = e >= 1 ? ri(j("peek")) : 0, o = e >= 2 ? ri(j("panel")) : 0;
	j("peek").style.height = a + "px", j("panel").style.height = o + "px";
	let s, c;
	if (e < 0) {
		let e = t === "free";
		s = e ? 14 : n ? vr : _r, c = e ? 14 : n ? _r : vr;
	} else e === 0 ? (s = n ? hr : ni(), c = n ? gr : fr) : (s = dr, c = fr + a + o);
	let l = j("sh");
	l.style.setProperty("--island-w", s + "px"), l.style.setProperty("--island-h", c + "px");
	let u = n ? hr : e === 0 ? s : ii;
	e === 0 && !n && (ii = s), ai({
		width: s + 16 + 2,
		height: c + 16 + 2
	}, {
		width: u + 16 + 2,
		height: (n ? gr : fr) + 16 + 2
	});
}
var ii = pr;
function ai(e, t) {
	let n = ++ei;
	clearTimeout(ti);
	let r = $r || e, i = {
		width: Math.max(r.width, e.width),
		height: Math.max(r.height, e.height)
	};
	$r = e, oi(i, t), (i.width !== e.width || i.height !== e.height) && (ti = setTimeout(() => {
		n === ei && oi(e, t);
	}, Rr() ? 0 : 380));
}
function oi(e, t) {
	if (!N) {
		window.parent !== window && window.parent.postMessage({
			type: "studyhub:size",
			width: e.width,
			height: e.height,
			edge: J().edge
		}, window.location.origin);
		return;
	}
	if (!Or || Y.active) return;
	let n = qr();
	if (!n) return;
	let r = Pn(J(), n, e, t);
	Ln(r, X) || (X = r, M.setPosition(r).catch((e) => console.warn("[StudyHub] move failed", e)));
}
function si() {
	document.documentElement.style.setProperty("--accent", B().accent);
}
function ci(e, t) {
	let n = document.createElement("li");
	n.className = "empty", n.textContent = t, e.append(n);
}
function li(e) {
	let t = k(e), n = document.createElement("li"), r = document.createElement("button");
	r.type = "button", r.className = "row", r.title = e.title + " · in Study Hub öffnen", r.addEventListener("click", () => vi(e.kind === "exam" ? "/exams" : "/homework"));
	let i = document.createElement("span");
	i.className = "row-dot" + (e.kind === "exam" ? " exam" : "") + (t !== null && t < 0 ? " overdue" : "");
	let a = document.createElement("span");
	a.className = "row-title", a.textContent = e.title;
	let o = document.createElement("span");
	return o.className = "row-due" + (t !== null && t < 0 ? " overdue" : ""), o.textContent = e.kind === "exam" ? "Prüfung " + Yn(t) : Yn(t), r.append(i, a, o), n.append(r), n;
}
function ui(e) {
	let t = document.createElement("li"), n = document.createElement("button");
	n.type = "button", n.className = "row check" + (e.checked ? " is-checked" : "") + (e.pending ? " is-pending" : ""), n.setAttribute("role", "checkbox"), n.setAttribute("aria-checked", String(e.checked)), n.addEventListener("click", () => di(e.id));
	let r = document.createElement("span");
	r.className = "box", r.setAttribute("aria-hidden", "true"), r.innerHTML = "<svg viewBox=\"0 0 24 24\"><path d=\"M5 12.5l4.5 4.5L19 7.5\" /></svg>";
	let i = document.createElement("span");
	if (i.className = "row-title", i.textContent = e.text, n.append(r, i), e.pending) {
		let e = document.createElement("span");
		e.className = "row-due", e.textContent = "neu", n.append(e);
	}
	return t.append(n), t;
}
function di(e) {
	let t = P?.checklist?.items?.find((t) => t.id === e);
	if (!t) return;
	let n = !(Object.hasOwn(I, e) ? I[e] : t.checked);
	n === t.checked ? delete I[e] : I[e] = n, z(ur, I), fi(), mi(), Z();
}
function fi() {
	let e = B(), t = j("today-list");
	t.replaceChildren();
	let n = $n(P, I);
	if (n && e.sections.checklist) {
		let e = n.filter((e) => e.checked).length;
		j("today-count").textContent = n.length ? e + " von " + n.length : "", n.length ? n.forEach((e) => t.append(ui(e))) : ci(t, "Heute steht nichts an.");
	} else {
		let e = Qn(P);
		j("today-count").textContent = e.length ? String(e.length) : "", e.length ? e.forEach((e) => t.append(li(e))) : ci(t, "Heute ist nichts fällig.");
	}
	let r = er(P, I);
	j("sync").hidden = !r.length, j("sync-text").textContent = r.length === 1 ? "1 Änderung noch nicht in Study Hub" : r.length + " Änderungen noch nicht in Study Hub";
}
function pi() {
	let e = B(), t = j("deadline-list");
	t.replaceChildren();
	let n = (P?.deadlines || []).filter((e) => (k(e) ?? 1) > 0);
	e.sections.exam || (n = n.filter((e) => e.kind !== "exam"));
	let r = P?.nextExam;
	e.sections.exam && r && !n.some((e) => e.kind === "exam" && e.title === r.title && e.date === r.date) && (n = [...n, {
		...r,
		kind: "exam"
	}]), j("open-count").textContent = P ? P.openHomeworkCount + " offen" : "", n.length ? n.slice(0, 4).forEach((e) => t.append(li(e))) : ci(t, "Keine weiteren Fristen.");
}
function mi() {
	let e = nr({
		snapshot: P,
		timer: F,
		pin: B().pillPin
	}), t = j("sh");
	t.dataset.tone = e.tone, t.classList.toggle("stale", Lr());
	let n = j("pill-text").textContent !== e.text;
	return j("pill-text").textContent = e.text, j("pill-side").textContent = e.side, j("pill-short").textContent = e.short, j("pill").title = e.side ? e.text + " · " + e.side : e.text, j("pill").setAttribute("aria-label", "Study Hub: " + j("pill").title), n && e.tone !== "live" && (j("pill").classList.remove("swap"), j("pill").offsetWidth, j("pill").classList.add("swap")), n;
}
function hi() {
	si();
	let e = B(), t = P?.startHere, n = t ? k(t) : null, r = n !== null && n < 0;
	j("next-label").textContent = t ? r ? "Überfällig" : t.kind === "exam" ? "Prüfung" : "Als Nächstes" : "Als Nächstes", j("next-label").classList.toggle("overdue", r), j("next-title").textContent = t ? t.title : P ? "Nichts Dringendes" : "Noch keine Daten", j("next-meta").textContent = t ? [t.date ? Fr.format(/* @__PURE__ */ new Date(t.date + "T00:00:00")) : null, Yn(n)].filter(Boolean).join(" · ") : P ? "Keine offenen Aufgaben und keine Prüfung in Sicht." : "In Study Hub «Daten kopieren», dann hier Strg+V.";
	let i = $n(P, I), a = P?.checklist, o = i ? i.filter((e) => e.checked).length : a?.done || 0, s = i ? i.length : a?.total || 0, c = s ? Math.round(o / s * 100) : 0;
	j("ring").hidden = !a || !s || !e.sections.checklist, j("ring-value").style.strokeDashoffset = String(94.25 * (1 - c / 100)), j("ring-text").textContent = s ? o + "/" + s : "", j("ring").setAttribute("aria-label", "Checkliste: " + o + " von " + s + " erledigt"), j("live").hidden = !e.sections.focus, j("timer-progress").hidden = !e.sections.focus;
	for (let t of Rn) {
		let n = document.querySelector(".panel [data-section=\"" + t + "\"]");
		n && (n.hidden = !e.sections[t] || !P);
	}
	!e.sections.today && e.sections.checklist && P && (document.querySelector(".panel [data-section=\"today\"]").hidden = !1), fi(), pi(), gi(), _i(), Z();
}
function gi() {
	let e = A(P), t, n, r, i = j("timer-toggle"), a = P?.focus?.minutesToday;
	if (e) {
		t = e.remaining, n = !0;
		let a = (e.durationMs || 0) / 1e3;
		r = a ? Math.min(100, (a - t) / a * 100) : 0, j("timer-mode").textContent = e.phase === "work" ? "Läuft in Study Hub" : "Pause in Study Hub", i.dataset.icon = "open", j("timer-toggle-label").textContent = "Timer in Study Hub öffnen", j("timer-reset").hidden = !0;
	} else {
		t = F.remaining, n = F.running;
		let e = E[F.mode];
		r = (e - F.remaining) / e * 100, j("timer-mode").textContent = F.running ? F.mode === "focus" ? "Fokus läuft" : "Pause läuft" : F.mode === "focus" ? F.remaining < e ? "Fokus pausiert" : a ? a + " Min heute" : "Bereit für 25 Min" : "Pause, 5 Min", i.dataset.icon = F.running ? "pause" : "play", j("timer-toggle-label").textContent = F.running ? "Timer pausieren" : F.remaining < e ? "Fortsetzen" : "Fokus starten", j("timer-reset").hidden = !F.running && F.remaining === e && F.mode === "focus";
	}
	i.title = j("timer-toggle-label").textContent + " (F)", j("focus-task").textContent = e?.task || P?.focus?.task || "", j("timer-display").textContent = Zn(t), j("live").classList.toggle("running", n), j("timer-progress").style.setProperty("--value", Math.round(r) + "%"), j("timer-progress").setAttribute("aria-valuenow", String(Math.round(r))), mi() && V.state === "compact" && Z();
}
function _i() {
	let e = j("stamp");
	if (!P) {
		e.textContent = "Keine Daten · v3.0.0", e.classList.remove("stale");
		return;
	}
	let t = Date.parse(P.generatedAt), n = Lr(), r = Jn(new Date(t)) === Jn();
	e.textContent = (n ? "Veraltet · " : "Stand ") + (r ? Ir(P.generatedAt) : Fr.format(new Date(t))), e.title = "Daten von " + new Date(t).toLocaleString("de-CH") + " · Widget v3.0.0", e.classList.toggle("stale", n);
}
function Q(e, t = !1) {
	let n = j("status");
	n.textContent = e, n.classList.toggle("error", t), clearTimeout(Dr), Dr = setTimeout(() => {
		n.textContent = "", Z();
	}, 5e3), Z();
}
async function vi(e = "") {
	let t = wr + (e ? "#" + e : "");
	if (N) try {
		await h(m.OpenFile, { path: t });
		return;
	} catch (e) {
		console.warn("[StudyHub] open_file failed, trying window.open", e);
	}
	window.open(t, "_blank", "noopener,noreferrer");
}
function yi() {
	z(or, F);
}
function bi() {
	if (F.running && Number.isFinite(F.endsAt)) {
		if (F.remaining = Math.max(0, Math.ceil((F.endsAt - Date.now()) / 1e3)), F.remaining === 0) {
			let e = F.mode, t = e === "focus" ? "break" : "focus";
			F = {
				mode: t,
				remaining: E[t],
				running: !1,
				endsAt: null
			}, yi(), gi();
			let n = e === "focus" ? "Runde geschafft. Zeit für eine Pause." : "Pause vorbei. Bereit für die nächste Runde.";
			B().autoPeek ? G(n) : Q(n);
		}
		yi();
	}
	let e = P?.focus;
	e?.status === "running" && e.endsAt && e.endsAt <= Date.now() && kr !== e.endsAt && (kr = e.endsAt, B().autoPeek && G(e.phase === "work" ? "Die Runde in Study Hub ist vorbei." : "Die Pause in Study Hub ist vorbei.")), gi(), !F.running && !A(P) && xi();
}
function $() {
	Tr ||= setInterval(bi, 1e3);
}
function xi() {
	clearInterval(Tr), Tr = null;
}
function Si() {
	A(P) ? vi("/focus") : (F.running ? (F.remaining = Math.max(0, Math.ceil((F.endsAt - Date.now()) / 1e3)), F.running = !1, F.endsAt = null) : (F.remaining <= 0 && (F.remaining = E[F.mode]), F.running = !0, F.endsAt = Date.now() + F.remaining * 1e3, $()), yi(), gi());
}
function Ci() {
	F = {
		mode: "focus",
		remaining: E.focus,
		running: !1,
		endsAt: null
	}, yi(), gi(), Z();
}
function wi(e, t) {
	try {
		return Pr(e, t), Ti(), !0;
	} catch (e) {
		return G(e instanceof SyntaxError ? Kn : e.message, !0), !1;
	}
}
function Ti() {
	j("paste-box").hidden || (j("paste-box").hidden = !0, j("paste").focus({ preventScroll: !0 }), Z());
}
document.addEventListener("paste", (e) => {
	let t = e.clipboardData?.getData("text/plain");
	t && (e.preventDefault(), wi(t, "paste"));
}), j("paste").addEventListener("click", async () => {
	try {
		let e = await navigator.clipboard.readText();
		if (e && wi(e, "clipboard")) return;
	} catch {}
	let e = j("paste-box");
	e.hidden = !1, e.value = "", e.focus(), Z();
}), j("paste-box").addEventListener("blur", () => {
	setTimeout(() => {
		document.activeElement !== j("paste-box") && (j("paste-box").hidden = !0, Z());
	}, 0);
}), j("file-label").addEventListener("click", () => {
	L = !0;
}), j("snapshot-file").addEventListener("change", async (e) => {
	L = !1;
	let t = e.target.files?.[0];
	t && wi(await t.text(), "file"), e.target.value = "";
}), j("file-label").addEventListener("keydown", (e) => {
	(e.key === "Enter" || e.key === " ") && (e.preventDefault(), e.stopPropagation(), L = !0, j("snapshot-file").click());
}), j("sync-apply").addEventListener("click", () => {
	let e = er(P, I);
	e.length && (vi(tr(e)), Q("Study Hub übernimmt die Häkchen. Danach dort «Daten kopieren» und hier Strg+V."));
}), j("open-app").addEventListener("click", () => vi()), j("timer-toggle").addEventListener("click", Si), j("timer-reset").addEventListener("click", Ci), j("pin").addEventListener("click", Gr), j("hide").addEventListener("click", () => W("hide")), j("move-screen").addEventListener("click", Yr);
function Ei() {
	clearInterval(Er), Er = setInterval(() => {
		let e = Ar();
		N && e && e.generatedAt !== P?.generatedAt && (P = e, Nr()), V.state === "preview" && V.source === "hover" && !Ur() && W("hover-close"), hi(), A(P) && $();
	}, B().refreshMinutes * 6e4);
}
function Di() {
	if (!P || !B().autoPeek) return;
	let e = Qn(P);
	if (!e.length) return;
	let t = Jn();
	if (R(cr, null) === t) return;
	z(cr, t);
	let n = e.filter((e) => (k(e) ?? 0) < 0).length;
	G(n ? n + " überfällig, " + (e.length - n) + " heute fällig." : e.length + " heute fällig.");
}
var Oi = {
	mini: "preview",
	full: "expanded"
};
N || window.addEventListener("message", (e) => {
	if (e.origin !== window.location.origin) return;
	let t = e.data;
	if (t?.type === "studyhub:snapshot") try {
		P = qn(t.snapshot), Tn.includes(t.edge) && (Kr = t.edge);
		let e = Oi[t.state] || t.state || (typeof t.expanded == "boolean" ? t.expanded ? "expanded" : "compact" : null);
		e && e !== V.state && (V = {
			...V,
			state: e,
			source: e === "compact" || e === "hidden" ? null : "user"
		}, Vr(), Hr()), hi(), Ei(), A(P) && $();
	} catch (e) {
		Q(e.message, !0);
	}
}), window.addEventListener("beforeunload", () => {
	clearInterval(Er), xi(), Vr();
});
function ki(e) {
	try {
		let t = new URL(String(e["app-url"] || ir));
		wr = ["https:", "http:"].includes(t.protocol) ? t.href.replace(/\/$/, "") : ir;
	} catch {
		wr = ir;
	}
	let t = Tn.includes(e.position) ? e.position : "top", n = Number(e["edge-offset"]), r = Number(e["edge-gap"]), i = t !== K.edge || n / 100 !== K.offset || r !== K.gap;
	K.edge = t, K.offset = Number.isFinite(n) ? n / 100 : .5, K.gap = Number.isFinite(r) ? r : 12, Fi(e["always-on-top"] === !0), i && Or && (X = null, Z());
}
async function Ai() {
	if (N) try {
		let e = (e) => ki(e.getCurrentWidgetConfig?.() || {});
		e(await Ft.getAsync()), await Ft.onChange(e);
	} catch (e) {
		console.warn("[StudyHub] settings unavailable, using defaults", e);
	}
}
async function ji() {
	try {
		q = (await vn.getAsync()).all(), await vn.onChange((e) => {
			q = e.all(), X = null, V.state !== "compact" && V.state !== "hidden" && W("outside"), Z();
		});
	} catch (e) {
		console.warn("[StudyHub] monitors unavailable", e), q = [];
	}
}
function Mi() {
	try {
		ee(p.GlobalFocusChanged, ({ payload: e }) => {
			let t = M?.runtimeState?.hwnd;
			!t || Y.active || L || Ur() || e?.hwnd !== t && e?.ownerHwnd !== t && W("outside");
		});
	} catch (e) {
		console.warn("[StudyHub] focus events unavailable", e);
	}
}
function Ni() {
	M.window.onMoved(() => {
		Y.active && (clearTimeout(Y.settle), Y.settle = setTimeout(Qr, 350));
	}).catch((e) => console.warn("[StudyHub] move events unavailable", e));
}
var Pi = null;
async function Fi(e) {
	if (N && Pi !== e) {
		Pi = e;
		try {
			await M.window.setAlwaysOnTop(e);
		} catch (t) {
			console.warn("[StudyHub] always on top not available", t), e && Q("«Immer im Vordergrund» erlaubt diese Seelen-Version nicht.", !0);
		}
	}
}
async function Ii() {
	if (P = Ar(), I = Mr(), Nr(), Hr(), hi(), (F.running || A(P)) && $(), Ei(), !N) document.documentElement.classList.add("preview");
	else try {
		await Ai(), await ji(), await M.init({ saveAndRestoreLastRect: !1 }), Or = !0, X = null, $r = null, Z(), Mi(), Ni(), M.onTrigger(() => W("hotkey")), await M.ready(), console.info("[StudyHub] widget ready", rr), Di();
	} catch (e) {
		console.error("[StudyHub] widget start failed", e), G("Widget konnte nicht starten: " + (e?.message || e), !0);
	}
}
Ii();
