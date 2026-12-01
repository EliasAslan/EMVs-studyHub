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
function g(e, t, n) {
	return l(e, t, n);
}
// node_modules/@seelen-ui/lib/esm/src/utils/List.js
var ee = class {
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
async function te(e, t, n) {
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
	Tt.value = await h(m.SystemGetMonitors), g(p.SystemMonitorsChanged, ({ payload: e }) => {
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
		return te(this, m.SystemGetColors);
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
		return te(this, m.StateGetDefaultSettings);
	}
	static getAsync() {
		return te(this, m.StateGetSettings);
	}
	static onChange(e) {
		return ne(e, this, p.StateSettingsChanged);
	}
	static loadCustom(e) {
		return te(this, m.StateGetSettings, { path: e });
	}
	getCurrentWidgetConfig() {
		let e = un.getCurrent(), t = e.id, { monitorId: n, instanceId: r } = e.decoded, i = this.inner.byWidget[t], a = r ? i?.$instances?.[r] : void 0, o = n ? this.inner.monitorsV3[n]?.byWidget[t] : void 0;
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
	let e = await Ft.getAsync(), t = await hn.getAsync();
	await hn.onChange((n) => {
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
	Ht(await h(m.StateGetPerformanceMode)), g(p.StatePerformanceModeChanged, (e) => {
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
}, Gt = class {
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
}, Kt = class e extends o {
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
function qt(e) {
	return e == null ? null : typeof e == "string" ? e : e instanceof Kt ? e.rid : e;
}
// node_modules/@tauri-apps/api/window.js
var Jt;
(function(e) {
	e[e.Critical = 1] = "Critical", e[e.Informational = 2] = "Informational";
})(Jt ||= {});
var Yt = class {
	constructor(e) {
		this._preventDefault = !1, this.event = e.event, this.id = e.id;
	}
	preventDefault() {
		this._preventDefault = !0;
	}
	isPreventDefault() {
		return this._preventDefault;
	}
}, Xt;
(function(e) {
	e.None = "none", e.Normal = "normal", e.Indeterminate = "indeterminate", e.Paused = "paused", e.Error = "error";
})(Xt ||= {});
function Zt() {
	return new en(window.__TAURI_INTERNALS__.metadata.currentWindow.label, { skip: !0 });
}
async function Qt() {
	return a("plugin:window|get_all_windows").then((e) => e.map((e) => new en(e, { skip: !0 })));
}
var $t = ["tauri://created", "tauri://error"], en = class {
	constructor(e, t = {}) {
		this.label = e, this.listeners = Object.create(null), t?.skip || a("plugin:window|create", { options: {
			...t,
			parent: typeof t.parent == "string" ? t.parent : t.parent?.label,
			label: e
		} }).then(async () => this.emit("tauri://created")).catch(async (e) => this.emit("tauri://error", e));
	}
	static async getByLabel(e) {
		return (await Qt()).find((t) => t.label === e) ?? null;
	}
	static getCurrent() {
		return Zt();
	}
	static async getAll() {
		return Qt();
	}
	static async getFocusedWindow() {
		for (let e of await Qt()) if (await e.isFocused()) return e;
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
		if ($t.includes(e)) for (let n of this.listeners[e] || []) n({
			event: e,
			id: -1,
			payload: t
		});
		else return d(e, t);
	}
	async emitTo(e, t, n) {
		if ($t.includes(t)) for (let e of this.listeners[t] || []) e({
			event: t,
			id: -1,
			payload: n
		});
		else return f(e, t, n);
	}
	_handleTauriEvent(e, t) {
		return $t.includes(e) ? (e in this.listeners ? this.listeners[e].push(t) : this.listeners[e] = [t], !0) : !1;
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
		return e && (t = e === Jt.Critical ? { type: "Critical" } : { type: "Informational" }), a("plugin:window|request_user_attention", {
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
			value: e instanceof Gt ? e : new Gt(e)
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
			value: qt(e)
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
			value: e instanceof Gt ? e : new Gt(e)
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
			value: e ? qt(e) : void 0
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
			let n = new Yt(t);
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
}, tn;
(function(e) {
	e.Disabled = "disabled", e.Throttle = "throttle", e.Suspend = "suspend";
})(tn ||= {});
var nn;
(function(e) {
	e.Default = "default", e.FluentOverlay = "fluentOverlay";
})(nn ||= {});
var rn;
(function(e) {
	e.AppearanceBased = "appearanceBased", e.Light = "light", e.Dark = "dark", e.MediumLight = "mediumLight", e.UltraDark = "ultraDark", e.Titlebar = "titlebar", e.Selection = "selection", e.Menu = "menu", e.Popover = "popover", e.Sidebar = "sidebar", e.HeaderView = "headerView", e.Sheet = "sheet", e.WindowBackground = "windowBackground", e.HudWindow = "hudWindow", e.FullScreenUI = "fullScreenUI", e.Tooltip = "tooltip", e.ContentBackground = "contentBackground", e.UnderWindowBackground = "underWindowBackground", e.UnderPageBackground = "underPageBackground", e.LiquidGlassRegular = "liquidGlassRegular", e.LiquidGlassClear = "liquidGlassClear", e.Mica = "mica", e.Blur = "blur", e.Acrylic = "acrylic", e.Tabbed = "tabbed", e.TabbedDark = "tabbedDark", e.TabbedLight = "tabbedLight";
})(rn ||= {});
var an;
(function(e) {
	e.FollowsWindowActiveState = "followsWindowActiveState", e.Active = "active", e.Inactive = "inactive";
})(an ||= {});
// node_modules/@tauri-apps/api/webview.js
function on() {
	return new ln(Zt(), window.__TAURI_INTERNALS__.metadata.currentWebview.label, { skip: !0 });
}
async function sn() {
	return a("plugin:webview|get_all_webviews").then((e) => e.map((e) => new ln(new en(e.windowLabel, { skip: !0 }), e.label, { skip: !0 })));
}
var cn = ["tauri://created", "tauri://error"], ln = class {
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
		return (await sn()).find((t) => t.label === e) ?? null;
	}
	static getCurrent() {
		return on();
	}
	static async getAll() {
		return sn();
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
		if (cn.includes(e)) for (let n of this.listeners[e] || []) n({
			event: e,
			id: -1,
			payload: t
		});
		else return d(e, t);
	}
	async emitTo(e, t, n) {
		if (cn.includes(t)) for (let e of this.listeners[t] || []) e({
			event: t,
			id: -1,
			payload: n
		});
		else return f(e, t, n);
	}
	_handleTauriEvent(e, t) {
		return cn.includes(e) ? (e in this.listeners ? this.listeners[e].push(t) : this.listeners[e] = [t], !0) : !1;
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
			value: e instanceof Gt ? e : new Gt(e)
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
}, un = class e {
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
		this.def = e, this.webview = on(), this.window = Zt();
		let [t, n] = pn(), r = new URLSearchParams(n), i = Object.freeze(Object.fromEntries(r));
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
		for (let t of this.def.settings) Object.assign(e, mn(t));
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
		g(p.GlobalFocusChanged, ({ payload: n }) => {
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
		dn.cancel(), await this.window.show();
	}
	async focus() {
		this.runtimeState.firstFocus && (await on().setFocus(), this.runtimeState.firstFocus = !1), await h(m.RequestFocus, { hwnd: this.runtimeState.hwnd }).catch(() => {});
	}
	hide() {
		this.window.hide(), this.destroyOnHide && dn();
	}
}, dn = St(() => {
	un.self.window.close();
}, 3e4), fn = "@seelen/settings";
function pn() {
	let e = on().label, [t, n] = new TextDecoder().decode(gt(e)).split("?");
	if (!t) throw Error("Missing widget id on webview label");
	return [t, n];
}
function mn(e) {
	let t = {};
	if ("group" in e) for (let n of e.group.items) Object.assign(t, mn(n));
	else {
		let n = e;
		"key" in n && "defaultValue" in n && (t[n.key] = n.defaultValue);
	}
	return t;
}
// node_modules/@seelen-ui/lib/esm/src/state/theme/mod.js
var hn = class extends ee {
	static getAsync() {
		return te(this, m.StateGetThemes);
	}
	static onChange(e) {
		return ne(e, this, p.StateThemesChanged);
	}
	applyToDocument(e, t) {
		let n = [];
		for (let t of this.asArray()) e.includes(t.id) && n.push(new gn(t));
		n.sort((t, n) => e.indexOf(t.id) - e.indexOf(n.id)), yn();
		for (let e of n) e.applyToDocument(t[e.id]);
	}
}, gn = class {
	constructor(e) {
		Object.assign(this, e);
	}
	forEachVariableDefinition(e) {
		vn(this.settings, e);
	}
	applyToDocument(e = {}) {
		let t = un.self.id, n = "";
		this.forEachVariableDefinition((e) => {
			_n(e.name) && (n += `
        @property ${e.name} {
          syntax: "${e.syntax}";
          inherits: true;
          initial-value: ${e.initialValue}${"initialValueUnit" in e ? e.initialValueUnit : ""};
        }
      `);
		});
		let r = "theme-" + this.id.toLowerCase().replaceAll("@", "").replaceAll(/[^a-zA-Z0-9\-\_]/g, "_");
		n += `@layer ${r}-shared {\n${this.sharedStyles}\n}\n`;
		let i = Object.entries(e).filter(([e, t]) => _n(e)).map(([e, t]) => `${e}: ${t || ""};`).join("\n");
		n += `@layer ${r} {\n:root {${i}}\n${this.styles[t] ?? ""}\n}\n`, this.removeFromDocument();
		let a = document.createElement("style");
		a.id = this.id, a.textContent = n, a.setAttribute("data-source", "theme"), document.head.appendChild(a);
	}
	removeFromDocument() {
		document.getElementById(this.id)?.remove();
	}
};
function _n(e) {
	return /^--[\w\d-]*$/.test(e);
}
function vn(e, t) {
	for (let n of e) "group" in n ? vn(n.group.items, t) : t(n);
}
function yn() {
	let e = document.querySelectorAll("style[data-source=\"theme\"]");
	for (let t of e) t instanceof HTMLStyleElement && t.remove();
}
// node_modules/@seelen-ui/lib/esm/src/system_state/monitors.js
var bn = class extends ee {
	static getAsync() {
		return te(this, m.SystemGetMonitors);
	}
	static onChange(e) {
		return ne(e, this, p.SystemMonitorsChanged);
	}
}, xn = [
	"docked",
	"compact",
	"preview",
	"expanded"
], Sn = [
	"compact",
	"preview",
	"expanded"
], Cn = /* @__PURE__ */ new Set([
	"hover-open",
	"hover-close",
	"wake",
	"idle"
]);
function wn(e) {
	let t = e?.pinned === !0, n = t && e?.state === "expanded" ? "expanded" : "compact";
	return {
		state: n,
		source: n === "expanded" ? "user" : null,
		pinned: t
	};
}
function Tn(e) {
	return {
		pinned: e.pinned,
		state: e.pinned && e.state === "expanded" ? "expanded" : "compact"
	};
}
function w(e, t, n = "user", r = {}) {
	let i = {
		...e,
		...r,
		state: t,
		source: t === "compact" || t === "docked" ? null : n
	};
	return i.state === e.state && i.source === e.source && i.pinned === e.pinned ? e : i;
}
function En(e, t, n = {}) {
	let { state: r, source: i, pinned: a } = e;
	switch (t) {
		case "hover-open": return r === "compact" && n.hoverPeek !== !1 ? w(e, "preview", "hover") : e;
		case "hover-close": return r === "preview" && i !== "user" ? w(e, "compact") : e;
		case "pill": return r === "expanded" || r === "docked" ? w(e, "compact") : w(e, "expanded", "user");
		case "open": return w(e, "expanded", "user");
		case "outside": return r === "expanded" && a ? e : r === "expanded" || r === "preview" ? w(e, "compact") : e;
		case "escape": return r === "expanded" || r === "preview" ? w(e, "compact") : r === "compact" ? w(e, "docked", null, { pinned: !1 }) : e;
		case "hotkey": return r === "expanded" ? w(e, "compact") : w(e, "expanded", "user");
		case "dock": return w(e, "docked", null, { pinned: !1 });
		case "idle": return r === "compact" && !a ? w(e, "docked") : e;
		case "wake": return r === "docked" ? w(e, "compact") : e;
		case "announce": return r === "compact" || r === "docked" ? w(e, "preview", "announce") : e;
		case "announce-end": return r === "preview" && i === "announce" ? w(e, "compact") : e;
		case "watched": return r === "preview" && i === "announce" ? w(e, "preview", "hover") : e;
		case "pin": return a ? {
			...e,
			pinned: !1
		} : w(e, "expanded", "user", { pinned: !0 });
		case "step-up":
		case "step-down": {
			if (r === "docked") return t === "step-down" ? w(e, "compact") : e;
			let n = Sn.indexOf(r) + (t === "step-down" ? 1 : -1);
			return n < 0 || n >= Sn.length ? e : w(e, Sn[n], "user");
		}
		default: return e;
	}
}
function Dn(e) {
	return xn.indexOf(e) - 1;
}
function On({ ui: e, delayMs: t, pointerInside: n, timerRunning: r, stayWhileTimer: i }) {
	return !(!Number.isFinite(t) || t <= 0 || e.state !== "compact" || e.pinned || n || r && i);
}
// src/placement.js
var kn = [
	"top",
	"bottom",
	"left",
	"right",
	"free"
], An = Object.freeze({
	edge: "top",
	offset: .5,
	gap: 12,
	monitorId: null,
	anchorX: .5,
	anchorY: .12
}), jn = (e, t, n) => Math.min(n, Math.max(t, e)), Mn = (e, t) => Number.isFinite(e) ? jn(e, 0, 1) : t;
function Nn(e) {
	let t = e && typeof e == "object" ? e : {}, n = Number(t.gap);
	return {
		edge: kn.includes(t.edge) ? t.edge : An.edge,
		offset: Mn(Number(t.offset), An.offset),
		gap: Number.isFinite(n) ? jn(Math.round(n), 0, 200) : An.gap,
		monitorId: typeof t.monitorId == "string" && t.monitorId ? t.monitorId : null,
		anchorX: Mn(Number(t.anchorX), An.anchorX),
		anchorY: Mn(Number(t.anchorY), An.anchorY)
	};
}
function Pn(e) {
	let t = e?.rect;
	return t && [
		t.left,
		t.top,
		t.right,
		t.bottom
	].every(Number.isFinite) && t.right > t.left && t.bottom > t.top;
}
function Fn(e, t) {
	let n = (Array.isArray(e) ? e : []).filter(Pn);
	return n.find((e) => t && e.id === t) || n.find((e) => e.isPrimary) || n[0] || null;
}
function In(e, t) {
	let n = (Array.isArray(e) ? e : []).filter(Pn);
	return n.length < 2 ? null : n[(n.findIndex((e) => e.id === t) + 1) % n.length];
}
function Ln(e) {
	return e.edge === "free" ? e.anchorY > .55 ? "up" : "down" : {
		top: "down",
		bottom: "up",
		left: "right",
		right: "left"
	}[e.edge];
}
function Rn(e, t, n, r = n) {
	let i = Nn(e), a = t.rect, o = Number.isFinite(t.scaleFactor) && t.scaleFactor > 0 ? t.scaleFactor : 1, s = a.right - a.left, c = a.bottom - a.top, l = Math.min(Math.round(n.width * o), s), u = Math.min(Math.round(n.height * o), c), d = i.gap * o, f, p;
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
			f = a.left + i.anchorX * s - l / 2, p = Ln(i) === "up" ? t + e - u : t;
		}
	}
	return f = Math.round(jn(f, a.left, a.right - l)), p = Math.round(jn(p, a.top, a.bottom - u)), {
		left: f,
		top: p,
		right: f + l,
		bottom: p + u
	};
}
function zn(e, t, n) {
	return (Array.isArray(e) ? e : []).filter(Pn).find((e) => t >= e.rect.left && t < e.rect.right && n >= e.rect.top && n < e.rect.bottom) || null;
}
function Bn(e, t, n, r) {
	let i = n.x + r.width / 2, a = n.y + r.height / 2, o = zn(t, i, a) || Fn(t, e.monitorId);
	if (!o) return Nn(e);
	let s = o.rect;
	return Nn({
		...e,
		edge: "free",
		monitorId: o.id,
		anchorX: (i - s.left) / (s.right - s.left),
		anchorY: (a - s.top) / (s.bottom - s.top)
	});
}
function Vn(e, t) {
	return !!(e && t) && e.left === t.left && e.top === t.top && e.right === t.right && e.bottom === t.bottom;
}
function Hn(e, t = "down") {
	switch (e) {
		case "top": return {
			top: 6,
			right: 16,
			bottom: 24,
			left: 16
		};
		case "bottom": return {
			top: 20,
			right: 16,
			bottom: 6,
			left: 16
		};
		case "left": return {
			top: 16,
			right: 24,
			bottom: 24,
			left: 6
		};
		case "right": return {
			top: 16,
			right: 6,
			bottom: 24,
			left: 24
		};
		default: return t === "up" ? {
			top: 20,
			right: 16,
			bottom: 24,
			left: 16
		} : {
			top: 16,
			right: 16,
			bottom: 24,
			left: 16
		};
	}
}
function Un(e, t, n = 0) {
	return !e || !t ? !1 : t.x >= e.left - n && t.x < e.right + n && t.y >= e.top - n && t.y < e.bottom + n;
}
// src/content.js
var Wn = {
	focus: 1500,
	break: 300
}, Gn = [
	"today",
	"deadlines",
	"checklist",
	"focus",
	"exam"
], Kn = [
	"auto",
	"focus",
	"exam",
	"tasks"
], T = Object.freeze({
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
}), qn = (e, t = 120) => typeof e == "string" ? e.slice(0, t) : "", E = (e) => Number.isFinite(e) ? e : null, Jn = (e) => typeof e == "string" && e.length <= 120 ? e : null;
function Yn(e) {
	return !e || typeof e != "object" ? null : {
		id: Jn(e.id),
		kind: e.kind === "exam" ? "exam" : "homework",
		title: qn(e.title) || "Ohne Titel",
		date: /^\d{4}-\d{2}-\d{2}$/.test(e.date || "") ? e.date : null,
		days: E(e.days),
		overdue: e.overdue === !0
	};
}
function Xn(e) {
	return !e || typeof e != "object" || !Jn(e.id) ? null : {
		id: e.id,
		text: qn(e.text) || "Ohne Titel",
		checked: e.checked === !0,
		kind: e.kind === "homework" ? "homework" : "custom"
	};
}
function Zn(e) {
	let t = e && typeof e == "object" ? e : {}, n = {};
	for (let e of Gn) n[e] = typeof t.sections?.[e] == "boolean" ? t.sections[e] : T.sections[e];
	return {
		sections: n,
		accent: /^#[0-9a-f]{6}$/i.test(t.accent || "") ? t.accent : T.accent,
		refreshMinutes: [
			1,
			5,
			15
		].includes(t.refreshMinutes) ? t.refreshMinutes : T.refreshMinutes,
		staleHours: [
			6,
			12,
			24,
			48
		].includes(t.staleHours) ? t.staleHours : T.staleHours,
		hoverPeek: typeof t.hoverPeek == "boolean" ? t.hoverPeek : T.hoverPeek,
		autoPeek: typeof t.autoPeek == "boolean" ? t.autoPeek : T.autoPeek,
		pillPin: Kn.includes(t.pillPin) ? t.pillPin : T.pillPin
	};
}
function Qn(e) {
	return !e || typeof e != "object" ? null : {
		phase: e.phase === "work" ? "work" : e.phase ? "break" : null,
		status: [
			"running",
			"paused",
			"workDone",
			"breakDone"
		].includes(e.status) ? e.status : "idle",
		endsAt: E(e.endsAt),
		remainingMs: E(e.remainingMs),
		durationMs: E(e.durationMs),
		minutesToday: Math.max(0, Math.round(E(e.minutesToday) || 0)),
		task: qn(e.task) || null,
		workMinutes: $n(e.workMinutes, 5, 120),
		breakMinutes: $n(e.breakMinutes, 1, 60)
	};
}
function $n(e, t, n) {
	return Number.isFinite(e) && e >= t && e <= n ? Math.round(e) : null;
}
function er(e) {
	let t = e?.focus;
	return {
		focus: (t?.workMinutes || Wn.focus / 60) * 60,
		break: (t?.breakMinutes || Wn.break / 60) * 60
	};
}
var tr = "Das sind keine Study-Hub-Daten. In Study Hub auf «Daten kopieren» klicken.";
function nr(e) {
	let t = Date.parse(e?.generatedAt);
	if (!e || e.version !== 1 || !Number.isFinite(t) || !Array.isArray(e.deadlines) || !Number.isFinite(e.openHomeworkCount)) throw Error(tr);
	let n = e.checklist && typeof e.checklist == "object" ? e.checklist : null, r = n ? {
		done: Math.max(0, Math.floor(E(n.done) || 0)),
		total: Math.max(0, Math.floor(E(n.total) || 0)),
		items: Array.isArray(n.items) ? n.items.slice(0, 8).map(Xn).filter(Boolean) : null
	} : null;
	return {
		version: 1,
		generatedAt: new Date(t).toISOString(),
		startHere: Yn(e.startHere),
		nextExam: Yn(e.nextExam),
		openHomeworkCount: Math.max(0, Math.floor(e.openHomeworkCount)),
		deadlines: e.deadlines.slice(0, 3).map(Yn).filter(Boolean),
		today: Array.isArray(e.today) ? e.today.slice(0, 5).map(Yn).filter(Boolean) : null,
		checklist: r,
		focus: Qn(e.focus),
		display: Zn(e.display)
	};
}
function rr(e = /* @__PURE__ */ new Date()) {
	let t = (e) => String(e).padStart(2, "0");
	return e.getFullYear() + "-" + t(e.getMonth() + 1) + "-" + t(e.getDate());
}
function D(e, t = /* @__PURE__ */ new Date()) {
	if (e?.date) {
		let [n, r, i] = e.date.split("-").map(Number), a = new Date(n, r - 1, i), o = new Date(t.getFullYear(), t.getMonth(), t.getDate());
		return Math.round((a - o) / 864e5);
	}
	return e?.days ?? null;
}
function ir(e) {
	return e == null ? "ohne Datum" : e < -1 ? Math.abs(e) + " Tage überfällig" : e === -1 ? "seit gestern" : e === 0 ? "heute" : e === 1 ? "morgen" : "in " + e + " Tagen";
}
function ar(e) {
	return e == null ? "" : e < 0 ? "!" : e === 0 ? "heute" : e + "T";
}
function or(e) {
	let t = Math.max(0, Math.floor(e));
	return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
}
function O(e, t = Date.now()) {
	let n = e?.focus;
	if (!n || n.status !== "running" || !n.endsAt) return null;
	let r = Math.ceil((n.endsAt - t) / 1e3);
	return r > 0 ? {
		...n,
		remaining: r
	} : null;
}
function sr(e, t = /* @__PURE__ */ new Date()) {
	return e?.today ?? (e?.deadlines || []).filter((e) => e.kind === "homework" && (D(e, t) ?? 1) <= 0);
}
function cr(e, t = {}) {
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
function lr(e, t = {}) {
	return (e?.checklist?.items || []).filter((e) => Object.hasOwn(t, e.id) && t[e.id] !== e.checked).map((e) => ({
		id: e.id,
		checked: t[e.id]
	}));
}
function ur(e) {
	let t = e.map((e) => encodeURIComponent(e.id) + "~" + +!!e.checked).join(",");
	return "/?widget-check=" + encodeURIComponent(t);
}
function dr({ snapshot: e, timer: t, pin: n = "auto", now: r = /* @__PURE__ */ new Date() }) {
	let i = O(e, r.getTime());
	if (i || t?.running) {
		let n = i ? i.remaining : t.remaining, r = i ? i.phase !== "work" : t.mode === "break", a = i?.task || e?.focus?.task;
		return {
			tone: "live",
			text: r ? "Pause" : a || "Fokus",
			side: or(n),
			short: or(n)
		};
	}
	if (!e) return {
		tone: "muted",
		text: "Study Hub",
		side: "Strg+V",
		short: "SH"
	};
	let a = e.nextExam, o = a ? D(a, r) : null, s = sr(e, r), c = s.filter((e) => (D(e, r) ?? 0) < 0), l = e.checklist, u = l && l.total ? l.total - l.done : s.length;
	if (n === "focus") {
		let n = t || {
			mode: "focus",
			remaining: er(e).focus
		};
		return {
			tone: "calm",
			text: n.mode === "break" ? "Pause bereit" : "Fokus bereit",
			side: or(n.remaining),
			short: or(n.remaining)
		};
	}
	return n === "exam" ? a && o !== null && o >= 0 ? {
		tone: o <= 3 ? "soon" : "calm",
		text: a.title,
		side: o === 0 ? "heute" : ir(o),
		short: ar(o)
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
		side: o === 0 ? "Prüfung heute" : "Prüfung " + ir(o),
		short: ar(o)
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
// src/link.js
var fr = "/widget-bridge.html";
function pr(e) {
	try {
		let t = new URL(String(e));
		return ["https:", "http:"].includes(t.protocol) ? {
			url: t.origin + fr,
			origin: t.origin
		} : null;
	} catch {
		return null;
	}
}
function mr(e, t) {
	switch (e) {
		case "ready": return t === "cloud" ? "Live" : "Live (Browser)";
		case "connecting": return "Verbinde …";
		case "needs-login":
		case "needs-consent": return "Verbinden …";
		case "offline": return "Offline";
		case "error": return "Verbindung gestört";
		default: return "";
	}
}
function hr(e, t = Date.now()) {
	let n = e?.focus;
	if (!n || ![
		"running",
		"paused",
		"workDone",
		"breakDone"
	].includes(n.status)) return null;
	let r = Number(n.durationMs) || 0, i;
	if (n.status === "running") {
		if (!n.endsAt) return null;
		i = Math.max(0, Math.ceil((n.endsAt - t) / 1e3));
	} else i = n.status === "paused" ? Math.max(0, Math.ceil((Number(n.remainingMs) || 0) / 1e3)) : 0;
	return {
		status: n.status,
		phase: n.phase,
		remaining: i,
		durationMs: r
	};
}
function gr(e) {
	return e ? e.status === "running" ? {
		action: "pause",
		icon: "pause",
		label: "Pausieren"
	} : e.status === "paused" ? {
		action: "resume",
		icon: "play",
		label: "Fortsetzen"
	} : e.status === "workDone" ? {
		action: "break",
		icon: "play",
		label: "Pause starten"
	} : {
		action: "next",
		icon: "play",
		label: "Nächste Runde"
	} : {
		action: "start",
		icon: "play",
		label: "Fokus starten"
	};
}
function _r(e) {
	if (!e) return "";
	let t = e.phase === "work" ? "Fokus" : "Pause";
	return e.status === "running" ? t + " läuft" : e.status === "paused" ? t + " pausiert" : e.status === "workDone" ? "Runde geschafft" : "Pause vorbei";
}
function vr({ appUrl: e, container: t, onMessage: n, onTimeout: r, timeoutMs: i = 15e3 }) {
	let a = pr(e);
	if (!a || typeof document > "u") return null;
	let o = document.createElement("iframe");
	o.className = "bridge-frame", o.title = "Verbindung zu Study Hub", o.src = a.url, o.setAttribute("aria-hidden", "true"), o.tabIndex = -1;
	let s = !1, c = setTimeout(() => {
		s || r?.();
	}, i), l = (e) => {
		e.source === o.contentWindow && e.origin === a.origin && e.data?.type === "studyhub:bridge" && (s = !0, clearTimeout(c), n(e.data));
	};
	window.addEventListener("message", l), o.addEventListener("load", () => u({ cmd: "hello" })), t.append(o);
	function u(e) {
		o.contentWindow?.postMessage({
			type: "studyhub:bridge-cmd",
			...e
		}, a.origin);
	}
	return {
		origin: a.origin,
		send: u,
		setVisible(e) {
			o.classList.toggle("visible", !!e), o.setAttribute("aria-hidden", e ? "false" : "true"), o.tabIndex = e ? 0 : -1, u({
				cmd: "show-ui",
				visible: !!e
			});
		},
		destroy() {
			clearTimeout(c), window.removeEventListener("message", l), o.remove();
		}
	};
}
// index.js
var yr = "3.2.0", k = (e) => document.getElementById(e), br = "https://em-vs-study-hub.vercel.app", xr = "studyhub-seelen-snapshot-v1", Sr = "studyhub-seelen-timer-v1", Cr = "studyhub-seelen-ui-state-v3", wr = "studyhub-seelen-announced-v1", Tr = "studyhub-seelen-place-v1", Er = "studyhub-seelen-pending-v1", Dr = 340, Or = 40, kr = 168, Ar = 300, jr = 44, Mr = 104, Nr = 36, Pr = 5, Fr = 220, Ir = 450, Lr = 150, Rr = 6e3, zr = 120, Br = 24, Vr = 4, A = null;
try {
	A = un.self;
} catch {
	A = null;
}
var j = !!A, M = {
	appUrl: br,
	edge: "top",
	offset: .5,
	gap: 12,
	monitorMode: "last",
	collapseMs: j ? 3e3 : 0,
	hoverPeek: !0,
	stayWhileTimer: !0,
	layer: "auto",
	dockOnMaximized: !1,
	shadow: "soft",
	motion: "system",
	liveLink: !0
}, N = {
	channel: null,
	state: "off",
	mode: null,
	email: null,
	sheet: !1
}, P = null, F = null, I = {}, Hr = null, Ur = null, Wr = null, Gr = !1, Kr = !1, qr = null, Jr = !1;
function L(e, t) {
	try {
		let n = localStorage.getItem(e);
		return n ? JSON.parse(n) : t;
	} catch {
		return t;
	}
}
function R(e, t) {
	if (j || e === xr) try {
		localStorage.setItem(e, JSON.stringify(t));
	} catch (t) {
		console.warn("[StudyHub] could not save", e, t);
	}
}
function Yr() {
	try {
		let e = L(xr, null);
		return e ? nr(e) : null;
	} catch {
		return null;
	}
}
function z() {
	return er(P);
}
function Xr() {
	let e = z(), t = {
		mode: "focus",
		remaining: e.focus,
		running: !1,
		endsAt: null
	}, n = L(Sr, null);
	if (!n || !["focus", "break"].includes(n.mode)) return t;
	let r = Number(n.endsAt);
	if (n.running === !0 && Number.isFinite(r)) {
		let t = Math.max(0, Math.ceil((r - Date.now()) / 1e3));
		if (t > 0) return {
			mode: n.mode,
			remaining: t,
			running: !0,
			endsAt: r
		};
		let i = n.mode === "focus" ? "break" : "focus";
		return {
			mode: i,
			remaining: e[i],
			running: !1,
			endsAt: null
		};
	}
	let i = e[n.mode], a = Number.isFinite(n.remaining) ? Math.min(i, Math.max(0, Math.floor(n.remaining))) : i;
	return {
		mode: n.mode,
		remaining: a,
		running: !1,
		endsAt: null
	};
}
function Zr() {
	let e = L(Er, null);
	return !e || typeof e != "object" ? {} : Object.fromEntries(Object.entries(e).filter(([, e]) => typeof e == "boolean"));
}
function Qr() {
	let e = P?.checklist?.items || [], t = {};
	for (let [n, r] of Object.entries(I)) {
		let i = e.find((e) => e.id === n);
		i && i.checked !== r && (t[n] = r);
	}
	I = t, R(Er, I);
}
function $r() {
	let e = z();
	!F.running && F.remaining === F.full && (F.remaining = e[F.mode]), F.full = e[F.mode];
}
function ei(e, t, { keepDisplay: n = !1 } = {}) {
	let r = typeof e == "string" ? JSON.parse(e) : e, i = P?.display;
	return P = nr(r), n && i && (P = {
		...P,
		display: i
	}), qr = null, R(xr, P), Qr(), $r(), sa(), ba(), (O(P) || ti()) && $(), t && yi("Daten übernommen (Stand " + ci(P.generatedAt) + ")."), P;
}
function ti() {
	return N.state === "ready" && !!N.channel;
}
function ni(e) {
	if (N.state = [
		"ready",
		"needs-login",
		"needs-consent",
		"error"
	].includes(e.status) ? e.status : "error", N.mode = e.mode || null, N.email = e.email || null, e.status === "ready" && e.snapshot) {
		try {
			ei(e.snapshot, null, { keepDisplay: !!e.keepDisplay });
		} catch (e) {
			console.warn("[StudyHub] bridge snapshot rejected", e);
		}
		N.sheet && ii(!1);
	}
	ai(), ca();
}
function ri() {
	N.channel?.destroy(), N.channel = null;
	let e = !j && new URLSearchParams(window.location.search).has("link");
	!M.liveLink || !j && !e ? (N.state = "off", ai()) : (N.state = "connecting", N.channel = vr({
		appUrl: M.appUrl,
		container: k("bridge-slot"),
		onMessage: ni,
		onTimeout: () => {
			N.state = navigator.onLine === !1 ? "offline" : "error", ai();
		}
	}), N.channel || (N.state = "off"), ai());
}
function ii(e) {
	N.sheet = !!e && !!N.channel, k("bridge-sheet").hidden = !N.sheet, N.channel?.setVisible(N.sheet), N.sheet && W("open"), Z();
}
function ai() {
	let e = k("link-state"), t = mr(N.state, N.mode);
	e.hidden = !t, e.textContent = t, e.dataset.state = N.state, e.title = N.state === "ready" ? N.mode === "cloud" ? "Live mit Study Hub verbunden" + (N.email ? " (" + N.email + ")" : "") + ". Klick: Verbindung" : "Live mit Study Hub in diesem Browser verbunden" : N.state === "needs-login" || N.state === "needs-consent" ? "Einmal anmelden, dann kommen Daten und Timer live" : "Study Hub ist nicht erreichbar. Die letzten Daten bleiben sichtbar.";
}
function oi(e) {
	N.channel?.send({
		cmd: "timer",
		action: e
	});
}
var si = new Intl.DateTimeFormat("de-CH", {
	weekday: "short",
	day: "numeric",
	month: "short"
});
function ci(e) {
	return new Date(e).toLocaleTimeString("de-CH", {
		hour: "2-digit",
		minute: "2-digit"
	});
}
function B() {
	return P?.display || Zn(null);
}
function li() {
	return P ? (Date.now() - Date.parse(P.generatedAt)) / 36e5 >= B().staleHours : !1;
}
var ui = (() => {
	try {
		return window.matchMedia("(prefers-reduced-motion: reduce)");
	} catch {
		return null;
	}
})();
function di() {
	return M.motion === "reduced" || Jr ? !0 : M.motion !== "full" && !!ui?.matches;
}
function fi() {
	let e = document.documentElement;
	e.dataset.motion = di() ? "reduced" : "full", e.dataset.shadow = M.shadow, e.style.setProperty("--accent", B().accent);
}
ui?.addEventListener?.("change", fi);
var V = wn(L(Cr, null)), pi = 0, H = {
	hoverOpen: 0,
	hoverClose: 0,
	announce: 0,
	wake: 0,
	idle: 0,
	dwell: 0
}, mi = !1, hi = !1;
function U(e) {
	clearTimeout(H[e]), H[e] = 0;
}
function gi() {
	for (let e of Object.keys(H)) U(e);
}
function W(e) {
	let t = En(V, e, { hoverPeek: M.hoverPeek });
	if (t === V) return !1;
	let n = t.state !== V.state;
	return V = t, n && (gi(), pi = Date.now()), vi(), R(Cr, Tn(V)), n && (Z(), V.state === "compact" && K()), !0;
}
function _i(e, t) {
	if (!Cn.has(e)) return W(e);
	let n = zr - (Date.now() - pi);
	return n > 0 ? (U("dwell"), H.dwell = setTimeout(() => {
		t() && _i(e, t);
	}, n), !1) : W(e);
}
function vi() {
	let e = k("sh"), t = Dn(V.state);
	e.dataset.state = V.state, e.dataset.source = V.source || "", e.classList.toggle("pinned", V.pinned), k("peek").inert = t < 1, k("panel").inert = t < 2, k("island").inert = t < 0, k("peek").setAttribute("aria-hidden", String(t < 1)), k("panel").setAttribute("aria-hidden", String(t < 2)), k("pill").setAttribute("aria-expanded", String(t > 0)), k("handle").tabIndex = t < 0 ? 0 : -1, k("pin").setAttribute("aria-pressed", String(V.pinned)), k("pin").querySelector("span").textContent = V.pinned ? "Angeheftet" : "Anheften";
	let n = document.activeElement;
	n && n !== document.body && (t < 1 && k("peek").contains(n) || t < 2 && k("panel").contains(n) || t < 0 && k("island").contains(n)) && k(t < 0 ? "handle" : "pill").focus({ preventScroll: !0 });
}
function yi(e, t = !1) {
	e && Q(e, t), W("announce") && (H.announce = setTimeout(() => {
		G() || W("announce-end");
	}, Rr));
}
var bi = null, xi = !1;
function Si() {
	try {
		return k("island").matches(":hover") || k("sh").matches(":hover");
	} catch {
		return !1;
	}
}
function G() {
	return Si() ? !0 : !!(bi && Date.now() - bi.t < 1500 && xi);
}
function Ci() {
	V.state === "compact" && K();
}
function K() {
	U("idle"), M.collapseMs > 0 && V.state === "compact" && (H.idle = setTimeout(wi, M.collapseMs));
}
function wi() {
	let e = !!(F?.running || O(P));
	On({
		ui: V,
		delayMs: M.collapseMs,
		pointerInside: G() || Y.active,
		timerRunning: e,
		stayWhileTimer: M.stayWhileTimer
	}) ? _i("idle", () => V.state === "compact" && !G()) : V.state === "compact" && K();
}
function Ti() {
	V.state !== "compact" || mi || hi || !M.hoverPeek || Y.active || (H.hoverOpen ||= setTimeout(() => {
		H.hoverOpen = 0, G() && !Y.active && _i("hover-open", () => G() && !mi && !hi);
	}, Fr));
}
function Ei() {
	mi = !1, hi = !1, U("hoverOpen"), U("wake"), V.state === "preview" && V.source !== "user" && (U("hoverClose"), H.hoverClose = setTimeout(() => _i("hover-close", () => !G()), Ir)), Ci();
}
function Di() {
	V.state !== "docked" || H.wake || (H.wake = setTimeout(() => {
		H.wake = 0, hi = !0, _i("wake", () => V.state === "docked");
	}, Lr));
}
k("island").addEventListener("pointerenter", (e) => {
	e.pointerType === "touch" || Y.active || (U("hoverClose"), V.state === "preview" && V.source === "announce" ? (U("announce"), W("watched")) : (Ci(), Ti()));
}), k("island").addEventListener("pointerleave", () => {
	Si() || Ei();
}), document.documentElement.addEventListener("pointerenter", () => {
	V.state === "docked" && Di();
}), document.documentElement.addEventListener("pointerleave", () => {
	Ei();
}), document.addEventListener("pointermove", () => Ci(), { passive: !0 }), k("handle").addEventListener("click", () => {
	hi = !0, W("wake");
}), k("pill").addEventListener("click", () => {
	if (Y.suppressClick) return;
	let e = V.state === "expanded";
	W("pill"), e ? mi = !0 : ki();
}), k("peek").addEventListener("click", (e) => {
	V.state !== "preview" || e.target.closest("button, a, label, textarea, input") || (W("open"), ki());
}), k("island").addEventListener("pointerdown", () => Ci()), document.addEventListener("pointerdown", (e) => {
	!k("island").contains(e.target) && !k("handle").contains(e.target) && W("outside");
}), window.addEventListener("blur", () => {
	Kr || Y.active || (mi = !1, W("outside"));
}), window.addEventListener("focus", () => {
	setTimeout(() => {
		Kr = !1;
	}, 300);
});
var Oi = !1;
function ki() {
	j && A.focus().then(() => {
		Oi = !0;
	}, (e) => {
		Oi || console.warn("[StudyHub] keyboard focus refused", e);
	});
}
var Ai = {
	f: () => ga(),
	o: () => ua(),
	p: () => ji(),
	h: () => W("dock"),
	m: () => Fi()
};
document.addEventListener("keydown", (e) => {
	Ci();
	let t = e.target.closest?.("textarea, input");
	if (e.key === "Escape") {
		if (t && e.target.id === "paste-box") {
			ya(), e.preventDefault();
			return;
		}
		W("escape") && e.preventDefault();
		return;
	}
	if (t || e.altKey || e.ctrlKey || e.metaKey) return;
	if (e.key === "ArrowDown" || e.key === "ArrowUp") {
		if (e.target !== k("pill") && e.target !== k("handle")) return;
		e.preventDefault();
		let t = Ln(J()) === "up" ? "ArrowUp" : "ArrowDown";
		W(e.key === t ? "step-down" : "step-up");
		return;
	}
	let n = Ai[e.key.toLowerCase()];
	n && !e.repeat && V.state !== "docked" && (e.preventDefault(), n());
});
function ji() {
	W("pin"), Q(V.pinned ? "Angeheftet: bleibt offen, bis du es schliesst." : "Nicht mehr angeheftet.");
}
var q = [], Mi = null;
function J() {
	let e = L(Tr, {}) || {}, t = M.monitorMode === "primary" ? null : e.monitorId;
	return Nn({
		...e,
		monitorId: t,
		edge: Mi || M.edge,
		offset: M.offset,
		gap: M.gap
	});
}
function Ni() {
	return Fn(q, J().monitorId);
}
function Pi(e) {
	R(Tr, {
		...L(Tr, {}) || {},
		...e
	});
}
function Fi() {
	let e = In(q, Ni()?.id);
	e && (Pi({ monitorId: e.id }), M.monitorMode === "primary" && Q("In Seelen ist «Hauptbildschirm» gewählt. Dort auf «Zuletzt gewählt» stellen.", !0), X = null, Z(), Q("Auf Bildschirm " + (q.indexOf(e) + 1) + " verschoben."));
}
function Ii() {
	let e = J(), t = k("sh"), n = Ln(e);
	t.dataset.edge = e.edge, t.dataset.grow = n;
	let r = Hn(e.edge, n);
	t.style.padding = `${r.top}px ${r.right}px ${r.bottom}px ${r.left}px`, k("move-screen").hidden = q.length < 2, k("seelen-settings").hidden = !j;
}
var Y = {
	start: null,
	active: !1,
	suppressClick: !1,
	settle: 0
};
k("pill").addEventListener("pointerdown", (e) => {
	e.button === 0 && j && J().edge === "free" && (Y.start = {
		x: e.screenX,
		y: e.screenY
	});
}), k("pill").addEventListener("pointermove", (e) => {
	Y.start && !Y.active && e.buttons & 1 && (Math.hypot(e.screenX - Y.start.x, e.screenY - Y.start.y) < Vr || (Y.start = null, Y.active = !0, Y.suppressClick = !0, gi(), V.state !== "compact" && W("outside"), A.window.startDragging().catch((e) => {
		console.warn("[StudyHub] dragging not allowed", e), Q("Ziehen erlaubt diese Seelen-Version nicht. Position in den Seelen-Einstellungen wählen.", !0), Li();
	})));
}), window.addEventListener("pointerup", () => {
	Y.start = null, setTimeout(() => {
		Y.suppressClick = !1;
	}, 0);
});
function Li() {
	Y.active = !1, Y.start = null, setTimeout(() => {
		Y.suppressClick = !1;
	}, 250), K();
}
async function Ri() {
	try {
		let e = await A.window.outerPosition(), t = X ? {
			width: X.right - X.left,
			height: X.bottom - X.top
		} : {
			width: 0,
			height: 0
		}, n = Bn(J(), q, e, t);
		Pi({
			monitorId: n.monitorId,
			anchorX: n.anchorX,
			anchorY: n.anchorY
		});
	} catch (e) {
		console.warn("[StudyHub] could not read the new position", e);
	}
	Li(), X = null, Z();
}
var X = null, zi = null, Bi = 0, Vi = null, Hi = kr;
function Ui() {
	let e = k("pill"), t = e.cloneNode(!0);
	t.removeAttribute("id"), t.classList.add("probe"), e.parentElement.append(t);
	let n = Math.ceil(t.getBoundingClientRect().width) + 4;
	return t.remove(), Math.min(Ar, Math.max(kr, Math.ceil(n / 8) * 8));
}
function Wi(e) {
	return Math.ceil(e.scrollHeight);
}
function Z() {
	Ii();
	let e = Dn(V.state), t = J(), n = t.edge === "left" || t.edge === "right", r = Ni(), i = r ? (r.rect.bottom - r.rect.top) / (r.scaleFactor || 1) : window.screen?.availHeight || 900;
	document.documentElement.style.setProperty("--scroll-max", Math.max(160, Math.min(420, Math.round(i * .62) - 200)) + "px");
	let a = e >= 1 ? Wi(k("peek")) : 0, o = e >= 2 ? Wi(k("panel")) : 0;
	k("peek").style.height = a + "px", k("panel").style.height = o + "px";
	let s, c;
	e < 0 ? (s = n ? Pr : Nr, c = n ? Nr : Pr) : e === 0 ? (s = n ? jr : Ui(), c = n ? Mr : Or) : (s = Dr, c = Or + a + o);
	let l = k("sh");
	l.style.setProperty("--island-w", s + "px"), l.style.setProperty("--island-h", c + "px"), e === 0 && !n && (Hi = s);
	let u = Hn(t.edge, Ln(t)), d = u.left + u.right, f = u.top + u.bottom;
	Gi({
		width: s + d,
		height: c + f
	}, {
		width: (n ? jr : Hi) + d,
		height: (n ? Mr : Or) + f
	});
}
function Gi(e, t) {
	let n = ++Bi;
	clearTimeout(Vi);
	let r = zi || e, i = {
		width: Math.max(r.width, e.width),
		height: Math.max(r.height, e.height)
	};
	zi = e, Ki(i, t), (i.width !== e.width || i.height !== e.height) && (Vi = setTimeout(() => {
		n === Bi && Ki(e, t);
	}, di() ? 0 : 380));
}
function Ki(e, t) {
	if (!j) {
		window.parent !== window && window.parent.postMessage({
			type: "studyhub:size",
			width: e.width,
			height: e.height,
			edge: J().edge
		}, window.location.origin);
		return;
	}
	if (!Gr || Y.active) return;
	let n = Ni();
	if (!n) return;
	let r = Rn(J(), n, e, t);
	Vn(r, X) || (X = r, A.setPosition(r).catch((e) => console.warn("[StudyHub] move failed", e)));
}
var qi = !1, Ji = null;
async function Yi() {
	if (!j) return;
	let e = M.layer === "top" || M.layer === "auto" && !qi;
	if (Ji !== e) {
		Ji = e;
		try {
			await A.window.setAlwaysOnTop(e);
		} catch (t) {
			console.warn("[StudyHub] layer change refused", t), e && Q("Diese Seelen-Version lässt das Widget nicht über andere Fenster.", !0);
		}
	}
}
function Xi() {
	try {
		g(p.GlobalFocusChanged, ({ payload: e }) => {
			let t = A?.runtimeState?.hwnd;
			if (t && (e?.hwnd === t || e?.ownerHwnd === t)) return;
			let n = Ni(), r = !e?.monitor || !n || e.monitor === n.id, i = qi;
			qi = r && e?.isFullscreened === !0, qi && !i && W("dock"), Yi(), M.dockOnMaximized && r && e?.isMaximized && V.state === "compact" && W("idle"), t && !Y.active && !Kr && !G() && W("outside");
		});
	} catch (e) {
		console.warn("[StudyHub] focus events unavailable", e);
	}
}
var Zi = 0;
function Qi() {
	try {
		g(p.GlobalMouseMove, ({ payload: e }) => {
			Array.isArray(e) && (bi = {
				x: e[0],
				y: e[1],
				t: Date.now()
			}, Zi ||= requestAnimationFrame(() => {
				Zi = 0, $i();
			}));
		});
	} catch (e) {
		console.warn("[StudyHub] global mouse unavailable", e);
	}
}
function $i() {
	if (!X || !bi) return;
	let e = Ni()?.scaleFactor || 1, t = xi;
	xi = Un(X, bi, 0), V.state === "docked" ? Un(X, bi, Br * e) ? Di() : U("wake") : xi ? (Ci(), U("hoverClose"), t || Ti()) : t && Ei();
}
function ea(e, t) {
	let n = document.createElement("li");
	n.className = "empty", n.textContent = t, e.append(n);
}
function ta(e) {
	let t = D(e), n = document.createElement("li"), r = document.createElement("button");
	r.type = "button", r.className = "row", r.title = e.title + " · in Study Hub öffnen", r.addEventListener("click", () => ua(e.kind === "exam" ? "/exams" : "/homework"));
	let i = document.createElement("span");
	i.className = "row-dot" + (e.kind === "exam" ? " exam" : "") + (t !== null && t < 0 ? " overdue" : "");
	let a = document.createElement("span");
	a.className = "row-title", a.textContent = e.title;
	let o = document.createElement("span");
	return o.className = "row-due" + (t !== null && t < 0 ? " overdue" : ""), o.textContent = e.kind === "exam" ? "Prüfung " + ir(t) : ir(t), r.append(i, a, o), n.append(r), n;
}
function na(e) {
	let t = document.createElement("li"), n = document.createElement("button");
	n.type = "button", n.className = "row check" + (e.checked ? " is-checked" : "") + (e.pending ? " is-pending" : ""), n.setAttribute("role", "checkbox"), n.setAttribute("aria-checked", String(e.checked)), n.addEventListener("click", () => ra(e.id));
	let r = document.createElement("span");
	r.className = "box", r.setAttribute("aria-hidden", "true"), r.innerHTML = "<svg viewBox=\"0 0 24 24\"><path d=\"M5 12.5l4.5 4.5L19 7.5\" /></svg>";
	let i = document.createElement("span");
	if (i.className = "row-title", i.textContent = e.text, n.append(r, i), e.pending) {
		let e = document.createElement("span");
		e.className = "row-due", e.textContent = "neu", n.append(e);
	}
	return t.append(n), t;
}
function ra(e) {
	let t = P?.checklist?.items?.find((t) => t.id === e);
	if (!t) return;
	let n = !(Object.hasOwn(I, e) ? I[e] : t.checked);
	n === t.checked ? delete I[e] : I[e] = n, R(Er, I), ti() && N.channel.send({
		cmd: "check",
		id: e,
		kind: t.kind,
		checked: n
	}), ia(), oa(), Z();
}
function ia() {
	let e = B(), t = k("today-list");
	t.replaceChildren();
	let n = cr(P, I);
	if (n && e.sections.checklist) {
		let e = n.filter((e) => e.checked).length;
		k("today-count").textContent = n.length ? e + " von " + n.length : "", n.length ? n.forEach((e) => t.append(na(e))) : ea(t, "Heute steht nichts an.");
	} else {
		let e = sr(P);
		k("today-count").textContent = e.length ? String(e.length) : "", e.length ? e.forEach((e) => t.append(ta(e))) : ea(t, "Heute ist nichts fällig.");
	}
	let r = lr(P, I);
	k("sync").hidden = !r.length, k("sync-text").textContent = r.length === 1 ? "1 Änderung noch nicht in Study Hub" : r.length + " Änderungen noch nicht in Study Hub";
}
function aa() {
	let e = B(), t = k("deadline-list");
	t.replaceChildren();
	let n = (P?.deadlines || []).filter((e) => (D(e) ?? 1) > 0);
	e.sections.exam || (n = n.filter((e) => e.kind !== "exam"));
	let r = P?.nextExam;
	e.sections.exam && r && !n.some((e) => e.kind === "exam" && e.title === r.title && e.date === r.date) && (n = [...n, {
		...r,
		kind: "exam"
	}]), k("open-count").textContent = P ? P.openHomeworkCount + " offen" : "", n.length ? n.slice(0, 4).forEach((e) => t.append(ta(e))) : ea(t, "Keine weiteren Fristen.");
}
function oa() {
	let e = dr({
		snapshot: P,
		timer: F,
		pin: B().pillPin
	}), t = k("sh");
	t.dataset.tone = e.tone, t.classList.toggle("stale", li());
	let n = k("pill-text").textContent !== e.text;
	return k("pill-text").textContent = e.text, k("pill-side").textContent = e.side, k("pill-short").textContent = e.short, k("pill").title = e.side ? e.text + " · " + e.side : e.text, k("pill").setAttribute("aria-label", "Study Hub: " + k("pill").title), k("handle").setAttribute("aria-label", "Study Hub einblenden: " + k("pill").title), n && e.tone !== "live" && (k("pill").classList.remove("swap"), k("pill").offsetWidth, k("pill").classList.add("swap")), n;
}
function sa() {
	fi();
	let e = B(), t = P?.startHere, n = t ? D(t) : null, r = n !== null && n < 0;
	k("next-label").textContent = t ? r ? "Überfällig" : t.kind === "exam" ? "Prüfung" : "Als Nächstes" : "Als Nächstes", k("next-label").classList.toggle("overdue", r), k("next-title").textContent = t ? t.title : P ? "Nichts Dringendes" : "Noch keine Daten", k("next-meta").textContent = t ? [t.date ? si.format(/* @__PURE__ */ new Date(t.date + "T00:00:00")) : null, ir(n)].filter(Boolean).join(" · ") : P ? "Keine offenen Aufgaben und keine Prüfung in Sicht." : "In Study Hub «Daten kopieren», dann hier Strg+V.";
	let i = cr(P, I), a = P?.checklist, o = i ? i.filter((e) => e.checked).length : a?.done || 0, s = i ? i.length : a?.total || 0, c = s ? Math.round(o / s * 100) : 0;
	k("ring").hidden = !a || !s || !e.sections.checklist, k("ring-value").style.strokeDashoffset = String(94.25 * (1 - c / 100)), k("ring-text").textContent = s ? o + "/" + s : "", k("ring").setAttribute("aria-label", "Checkliste: " + o + " von " + s + " erledigt"), k("live").hidden = !e.sections.focus, k("timer-progress").hidden = !e.sections.focus;
	for (let t of Gn) {
		let n = document.querySelector(".panel [data-section=\"" + t + "\"]");
		n && (n.hidden = !e.sections[t] || !P);
	}
	!e.sections.today && e.sections.checklist && P && (document.querySelector(".panel [data-section=\"today\"]").hidden = !1), ia(), aa(), ca(), la(), Z();
}
function ca() {
	if (ti()) {
		fa();
		return;
	}
	let e = O(P), t = z(), n, r, i, a = k("timer-toggle"), o = P?.focus?.minutesToday;
	if (e) {
		n = e.remaining, r = !0;
		let t = (e.durationMs || 0) / 1e3;
		i = t ? Math.min(100, (t - n) / t * 100) : 0, k("timer-mode").textContent = e.phase === "work" ? "Läuft in Study Hub" : "Pause in Study Hub", a.dataset.icon = "open", k("timer-toggle-label").textContent = "Timer in Study Hub öffnen", k("timer-reset").hidden = !0;
	} else {
		n = F.remaining, r = F.running;
		let e = t[F.mode];
		i = (e - F.remaining) / e * 100, k("timer-mode").textContent = F.running ? F.mode === "focus" ? "Fokus läuft" : "Pause läuft" : F.mode === "focus" ? F.remaining < e ? "Fokus pausiert" : o ? o + " Min heute" : "Bereit für " + Math.round(e / 60) + " Min" : "Pause, " + Math.round(e / 60) + " Min", a.dataset.icon = F.running ? "pause" : "play", k("timer-toggle-label").textContent = F.running ? "Timer pausieren" : F.remaining < e ? "Fortsetzen" : "Fokus starten", k("timer-reset").hidden = !F.running && F.remaining === e && F.mode === "focus";
	}
	a.title = k("timer-toggle-label").textContent + " (F)", k("focus-task").textContent = e?.task || P?.focus?.task || "", k("timer-display").textContent = or(n), k("live").classList.toggle("running", r), k("timer-progress").style.setProperty("--value", Math.round(i) + "%"), k("timer-progress").setAttribute("aria-valuenow", String(Math.round(i))), k("sh").style.setProperty("--progress", r ? Math.round(i) + "%" : "0%"), oa() && V.state === "compact" && Z();
}
function la() {
	let e = k("stamp");
	if (!P) {
		e.textContent = "Keine Daten · v3.2.0", e.classList.remove("stale");
		return;
	}
	let t = Date.parse(P.generatedAt), n = li(), r = rr(new Date(t)) === rr();
	e.textContent = (n ? "Veraltet · " : "Stand ") + (r ? ci(P.generatedAt) : si.format(new Date(t))), e.title = "Daten von " + new Date(t).toLocaleString("de-CH") + " · Widget v3.2.0", e.classList.toggle("stale", n);
}
function Q(e, t = !1) {
	let n = k("status");
	n.textContent = e, n.classList.toggle("error", t), clearTimeout(Wr), Wr = setTimeout(() => {
		n.textContent = "", Z();
	}, 5e3), Z();
}
async function ua(e = "") {
	let t = M.appUrl + (e ? "#" + e : "");
	if (j) try {
		await h(m.OpenFile, { path: t });
		return;
	} catch (e) {
		console.warn("[StudyHub] open_file failed, trying window.open", e);
	}
	window.open(t, "_blank", "noopener,noreferrer");
}
async function da() {
	try {
		await h(m.TriggerWidget, { payload: { id: fn } }), Q("Seelen-Einstellungen: Widgets › Study Hub.");
	} catch (e) {
		console.warn("[StudyHub] could not open Seelen settings", e), Q("Seelen-Einstellungen bitte selbst öffnen: Widgets › Study Hub.", !0);
	}
}
function fa() {
	let e = hr(P), t = z(), n = k("timer-toggle"), r = gr(e), i = P?.focus?.minutesToday, a, o = 0;
	if (e) {
		a = e.status === "running" || e.status === "paused" ? e.remaining : 0;
		let t = (e.durationMs || 0) / 1e3;
		o = t ? Math.min(100, (t - a) / t * 100) : 100, k("timer-mode").textContent = _r(e);
	} else a = t.focus, k("timer-mode").textContent = i ? i + " Min heute" : "Bereit für " + Math.round(t.focus / 60) + " Min";
	n.dataset.icon = r.icon, k("timer-toggle-label").textContent = r.label, n.title = r.label + " (F)", k("timer-reset").hidden = !e, k("timer-reset").title = "Timer beenden", k("focus-task").textContent = P?.focus?.task || "", k("timer-display").textContent = or(a), k("live").classList.toggle("running", e?.status === "running"), k("timer-progress").style.setProperty("--value", Math.round(o) + "%"), k("timer-progress").setAttribute("aria-valuenow", String(Math.round(o))), k("sh").style.setProperty("--progress", e?.status === "running" ? Math.round(o) + "%" : "0%"), oa() && V.state === "compact" && Z();
}
function pa() {
	R(Sr, {
		mode: F.mode,
		remaining: F.remaining,
		running: F.running,
		endsAt: F.endsAt
	});
}
function ma() {
	if (F.running && Number.isFinite(F.endsAt)) {
		if (F.remaining = Math.max(0, Math.ceil((F.endsAt - Date.now()) / 1e3)), F.remaining === 0) {
			let e = F.mode, t = e === "focus" ? "break" : "focus";
			F = {
				mode: t,
				remaining: z()[t],
				full: z()[t],
				running: !1,
				endsAt: null
			}, pa(), ca();
			let n = e === "focus" ? "Runde geschafft. Zeit für eine Pause." : "Pause vorbei. Bereit für die nächste Runde.";
			B().autoPeek ? yi(n) : Q(n);
		}
		pa();
	}
	let e = P?.focus;
	e?.status === "running" && e.endsAt && e.endsAt <= Date.now() && qr !== e.endsAt && (qr = e.endsAt, B().autoPeek && yi(e.phase === "work" ? "Die Runde in Study Hub ist vorbei." : "Die Pause in Study Hub ist vorbei.")), ca(), F.running || O(P) || ti() || ha();
}
function $() {
	Hr ||= setInterval(ma, 1e3);
}
function ha() {
	clearInterval(Hr), Hr = null;
}
function ga() {
	ti() ? (oi(gr(hr(P)).action), $()) : O(P) ? ua("/focus") : (F.running ? (F.remaining = Math.max(0, Math.ceil((F.endsAt - Date.now()) / 1e3)), F.running = !1, F.endsAt = null) : (F.remaining <= 0 && (F.remaining = z()[F.mode]), F.running = !0, F.endsAt = Date.now() + F.remaining * 1e3, $()), pa(), ca());
}
function _a() {
	if (ti()) {
		oi("stop");
		return;
	}
	let e = z();
	F = {
		mode: "focus",
		remaining: e.focus,
		full: e.focus,
		running: !1,
		endsAt: null
	}, pa(), ca(), Z();
}
function va(e, t) {
	try {
		return ei(e, t), ya(), !0;
	} catch (e) {
		return yi(e instanceof SyntaxError ? tr : e.message, !0), !1;
	}
}
function ya() {
	k("paste-box").hidden || (k("paste-box").hidden = !0, k("paste").focus({ preventScroll: !0 }), Z());
}
document.addEventListener("paste", (e) => {
	let t = e.clipboardData?.getData("text/plain");
	t && (e.preventDefault(), va(t, "paste"));
}), k("paste").addEventListener("click", async () => {
	try {
		let e = await navigator.clipboard.readText();
		if (e && va(e, "clipboard")) return;
	} catch {}
	let e = k("paste-box");
	e.hidden = !1, e.value = "", e.focus(), Z();
}), k("paste-box").addEventListener("blur", () => {
	setTimeout(() => {
		document.activeElement !== k("paste-box") && (k("paste-box").hidden = !0, Z());
	}, 0);
}), k("file-label").addEventListener("click", () => {
	Kr = !0;
}), k("snapshot-file").addEventListener("change", async (e) => {
	Kr = !1;
	let t = e.target.files?.[0];
	t && va(await t.text(), "file"), e.target.value = "";
}), k("file-label").addEventListener("keydown", (e) => {
	(e.key === "Enter" || e.key === " ") && (e.preventDefault(), e.stopPropagation(), Kr = !0, k("snapshot-file").click());
}), k("sync-apply").addEventListener("click", () => {
	let e = lr(P, I);
	e.length && (ua(ur(e)), Q("Study Hub übernimmt die Häkchen. Danach dort «Daten kopieren» und hier Strg+V."));
}), k("open-app").addEventListener("click", () => ua()), k("timer-toggle").addEventListener("click", ga), k("timer-reset").addEventListener("click", _a), k("link-state").addEventListener("click", () => {
	N.state === "error" || N.state === "offline" ? ri() : ii(!N.sheet);
}), k("bridge-close").addEventListener("click", () => ii(!1)), k("pin").addEventListener("click", ji), k("dock").addEventListener("click", () => W("dock")), k("move-screen").addEventListener("click", Fi), k("seelen-settings").addEventListener("click", da);
function ba() {
	clearInterval(Ur), Ur = setInterval(() => {
		let e = Yr();
		j && e && e.generatedAt !== P?.generatedAt && (P = e, Qr()), V.state === "preview" && V.source === "hover" && !G() && W("hover-close"), sa(), O(P) && $();
	}, B().refreshMinutes * 6e4);
}
function xa() {
	if (!P || !B().autoPeek) return;
	let e = sr(P);
	if (!e.length) return;
	let t = rr();
	if (L(wr, null) === t) return;
	R(wr, t);
	let n = e.filter((e) => (D(e) ?? 0) < 0).length;
	yi(n ? n + " überfällig, " + (e.length - n) + " heute fällig." : e.length + " heute fällig.");
}
var Sa = {
	mini: "preview",
	full: "expanded",
	hidden: "docked"
}, Ca = [
	"docked",
	"compact",
	"preview",
	"expanded"
];
j || window.addEventListener("message", (e) => {
	if (e.origin !== window.location.origin) return;
	let t = e.data;
	if (t?.type === "studyhub:snapshot") try {
		P = nr(t.snapshot), $r(), kn.includes(t.edge) && (Mi = t.edge), t.look && typeof t.look == "object" && ([
			"soft",
			"strong",
			"none"
		].includes(t.look.shadow) && (M.shadow = t.look.shadow), typeof t.look.hoverPeek == "boolean" && (M.hoverPeek = t.look.hoverPeek), Number.isFinite(t.look.collapseMs) && t.look.collapseMs >= 0 && (M.collapseMs = t.look.collapseMs), fi());
		let e = Sa[t.state] || t.state || (typeof t.expanded == "boolean" ? t.expanded ? "expanded" : "compact" : null);
		Ca.includes(e) && e !== V.state && (V = {
			...V,
			state: e,
			source: e === "compact" || e === "docked" ? null : "user"
		}, gi(), pi = Date.now(), vi()), sa(), ba(), V.state === "compact" && K(), O(P) && $();
	} catch (e) {
		Q(e.message, !0);
	}
}), window.addEventListener("beforeunload", () => {
	clearInterval(Ur), ha(), gi();
});
var wa = {
	3: 3e3,
	5: 5e3,
	10: 1e4,
	30: 3e4,
	never: 0
};
function Ta(e) {
	try {
		let t = new URL(String(e["app-url"] || br));
		M.appUrl = ["https:", "http:"].includes(t.protocol) ? t.href.replace(/\/$/, "") : br;
	} catch {
		M.appUrl = br;
	}
	let t = (e, t, n) => t.includes(e) ? e : n, n = Number(e["edge-offset"]), r = Number(e["edge-gap"]), i = JSON.stringify([
		M.edge,
		M.offset,
		M.gap,
		M.monitorMode
	]);
	M.edge = t(e.position, kn, "top"), M.offset = Number.isFinite(n) ? Math.min(100, Math.max(0, n)) / 100 : .5, M.gap = Number.isFinite(r) ? r : 12, M.monitorMode = t(e.monitor, ["last", "primary"], "last"), M.collapseMs = wa[String(e["collapse-after"])] ?? 3e3, M.hoverPeek = e["hover-preview"] !== !1, M.stayWhileTimer = e["stay-while-timer"] !== !1, M.layer = t(e.layer, [
		"auto",
		"top",
		"desktop"
	], e["always-on-top"] === !0 ? "top" : "auto"), M.dockOnMaximized = e["dock-on-maximized"] === !0, M.shadow = t(e.shadow, [
		"soft",
		"strong",
		"none"
	], "soft"), M.motion = t(e.motion, [
		"system",
		"full",
		"reduced"
	], "system");
	let a = JSON.stringify([M.liveLink, M.appUrl]);
	M.liveLink = e["live-link"] !== !1, fi(), Gr && a !== JSON.stringify([M.liveLink, M.appUrl]) && ri(), Yi(), V.state === "compact" && K(), i !== JSON.stringify([
		M.edge,
		M.offset,
		M.gap,
		M.monitorMode
	]) && Gr && (X = null, Z());
}
async function Ea() {
	if (j) try {
		let e = (e) => Ta(e.getCurrentWidgetConfig?.() || {});
		e(await Ft.getAsync()), await Ft.onChange(e);
	} catch (e) {
		console.warn("[StudyHub] settings unavailable, using defaults", e);
	}
}
async function Da() {
	try {
		q = (await bn.getAsync()).all(), await bn.onChange((e) => {
			q = e.all(), X = null, V.state !== "compact" && V.state !== "docked" && W("outside"), Z();
		});
	} catch (e) {
		console.warn("[StudyHub] monitors unavailable", e), q = [];
	}
}
function Oa() {
	try {
		g(p.StatePerformanceModeChanged, ({ payload: e }) => {
			Jr = e === "Extreme", fi();
		});
	} catch (e) {
		console.warn("[StudyHub] performance events unavailable", e);
	}
}
function ka() {
	A.window.onMoved(() => {
		Y.active && (clearTimeout(Y.settle), Y.settle = setTimeout(Ri, 350));
	}).catch((e) => console.warn("[StudyHub] move events unavailable", e));
}
async function Aa() {
	if (P = Yr(), F = Xr(), F.full = z()[F.mode], I = Zr(), Qr(), vi(), sa(), (F.running || O(P)) && $(), ba(), !j) document.documentElement.classList.add("preview"), new URLSearchParams(window.location.search).has("link") && (M.appUrl = window.location.origin, ri());
	else try {
		await Ea(), await Da(), await A.init({ saveAndRestoreLastRect: !1 }), Gr = !0, X = null, zi = null, Z(), Xi(), Qi(), Oa(), ka(), Yi(), ri(), A.onTrigger(() => {
			W("hotkey"), V.state === "expanded" && ki();
		}), await A.ready(), console.info("[StudyHub] widget ready", yr), K(), xa();
	} catch (e) {
		console.error("[StudyHub] widget start failed", e), yi("Widget konnte nicht starten: " + (e?.message || e), !0);
	}
}
Aa();
