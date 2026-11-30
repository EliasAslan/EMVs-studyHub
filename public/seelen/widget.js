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
async function ne(e, t, n) {
	return new e(await a(t, n));
}
function re(e, t, n, r) {
	return l(n, (n) => {
		e(new t(n.payload));
	}, r);
}
var ie = ae(globalThis, {});
function ae(e, t) {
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
var oe;
(function(e) {
	e.Release = "Release", e.Beta = "Beta", e.Nightly = "Nightly";
})(oe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/SeelenWegMode.js
var se;
(function(e) {
	e.FullWidth = "FullWidth", e.MinContent = "MinContent";
})(se ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/FancyToolbarSide.js
var ce;
(function(e) {
	e.Top = "Top", e.Bottom = "Bottom";
})(ce ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ResourceAttribute.js
var le;
(function(e) {
	e.NotWorking = "NotWorking", e.StaffLiked = "StaffLiked", e.Promoted = "Promoted";
})(le ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastTemplateType.js
var ue;
(function(e) {
	e.ToastImageAndText01 = "ToastImageAndText01", e.ToastImageAndText02 = "ToastImageAndText02", e.ToastImageAndText03 = "ToastImageAndText03", e.ToastImageAndText04 = "ToastImageAndText04", e.ToastText01 = "ToastText01", e.ToastText02 = "ToastText02", e.ToastText03 = "ToastText03", e.ToastText04 = "ToastText04", e.ToastGeneric = "ToastGeneric", e.Unknown = "Unknown";
})(ue ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/AppBarEdge.js
var de;
(function(e) {
	e.Top = "Top", e.Left = "Left", e.Bottom = "Bottom", e.Right = "Right";
})(de ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WegMiddleClickAction.js
var fe;
(function(e) {
	e.CloseApp = "CloseApp", e.OpenNewInstance = "OpenNewInstance";
})(fe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ResourceStatus.js
var pe;
(function(e) {
	e.Draft = "Draft", e.Reviewing = "Reviewing", e.Rejected = "Rejected", e.Published = "Published", e.Deleted = "Deleted";
})(pe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/MatchingStrategy.js
var me;
(function(e) {
	e.Equals = "Equals", e.StartsWith = "StartsWith", e.EndsWith = "EndsWith", e.Contains = "Contains", e.Regex = "Regex";
})(me ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastImageCropType.js
var he;
(function(e) {
	e.Circle = "Circle", e.Unknown = "Unknown";
})(he ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastActionAfterActivationBehavior.js
var ge;
(function(e) {
	e.Default = "Default", e.PendingUpdate = "PendingUpdate", e.Unknown = "Unknown";
})(ge ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WidgetInstanceMode.js
var _e;
(function(e) {
	e.Single = "Single", e.Multiple = "Multiple", e.ReplicaByMonitor = "ReplicaByMonitor";
})(_e ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/TwmNodeKind.js
var ve;
(function(e) {
	e.Leaf = "Leaf", e.Stack = "Stack", e.Vertical = "Vertical", e.Horizontal = "Horizontal";
})(ve ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/AppExtraFlag.js
var ye;
(function(e) {
	e.NoInteractive = "NoInteractive", e.WmFloat = "WmFloat", e.WmForce = "WmForce", e.WmUnmanage = "WmUnmanage", e.VdPinned = "VdPinned", e.Unknown = "Unknown";
})(ye ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/PlaybackSpeed.js
var be;
(function(e) {
	e.xDot25 = "xDot25", e.xDot5 = "xDot5", e.xDot75 = "xDot75", e.x1 = "x1", e.x1Dot25 = "x1Dot25", e.x1Dot5 = "x1Dot5", e.x1Dot75 = "x1Dot75", e.x2 = "x2";
})(be ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/MixBlendMode.js
var xe;
(function(e) {
	e.normal = "normal", e.multiply = "multiply", e.screen = "screen", e.overlay = "overlay", e.darken = "darken", e.lighten = "lighten", e["color-dodge"] = "color-dodge", e["color-burn"] = "color-burn", e["hard-light"] = "hard-light", e["soft-light"] = "soft-light", e.difference = "difference", e.exclusion = "exclusion", e.hue = "hue", e.saturation = "saturation", e.color = "color", e.luminosity = "luminosity", e["plus-darker"] = "plus-darker", e["plus-lighter"] = "plus-lighter";
})(xe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ZOrder.js
var Se;
(function(e) {
	e.TopMost = "TopMost", e.NoTopMost = "NoTopMost", e.Top = "Top", e.Bottom = "Bottom";
})(Se ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/Alignment.js
var g;
(function(e) {
	e.Start = "Start", e.Center = "Center", e.End = "End";
})(g ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WidgetLoader.js
var Ce;
(function(e) {
	e.Legacy = "Legacy", e.InternalReact = "InternalReact", e.Internal = "Internal", e.ThirdParty = "ThirdParty";
})(Ce ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/CanvasSize.js
var we;
(function(e) {
	e.Small = "Small", e.Medium = "Medium", e.Large = "Large";
})(we ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/TwmReservation.js
var Te;
(function(e) {
	e.Left = "Left", e.Right = "Right", e.Top = "Top", e.Bottom = "Bottom", e.Stack = "Stack", e.Float = "Float";
})(Te ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WidgetPreset.js
var _;
(function(e) {
	e.None = "None", e.Desktop = "Desktop", e.Overlay = "Overlay", e.Popup = "Popup";
})(_ ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WmDragBehavior.js
var Ee;
(function(e) {
	e.Sort = "Sort", e.Swap = "Swap";
})(Ee ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/HideMode.js
var De;
(function(e) {
	e.Never = "Never", e.Always = "Always", e.OnOverlap = "OnOverlap";
})(De ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WallpaperKind.js
var Oe;
(function(e) {
	e.Image = "Image", e.Video = "Video", e.Layered = "Layered", e.MediaPlayer = "MediaPlayer", e.Unsupported = "Unsupported";
})(Oe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/OldWegItemSubtype.js
var ke;
(function(e) {
	e.File = "File", e.Folder = "Folder", e.App = "App", e.UnknownV2_1_6 = "UnknownV2_1_6";
})(ke ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WegPinnedItemsVisibility.js
var Ae;
(function(e) {
	e.Always = "Always", e.WhenPrimary = "WhenPrimary";
})(Ae ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastDuration.js
var je;
(function(e) {
	e.Short = "Short", e.Long = "Long", e.Unknown = "Unknown";
})(je ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/NotificationsMode.js
var Me;
(function(e) {
	e.All = "All", e.PriorityOnly = "PriorityOnly", e.AlarmsOnly = "AlarmsOnly";
})(Me ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/FolderType.js
var Ne;
(function(e) {
	e.Recent = "Recent", e.Desktop = "Desktop", e.Downloads = "Downloads", e.Documents = "Documents", e.Music = "Music", e.Pictures = "Pictures", e.Videos = "Videos";
})(Ne ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/TwmStackPolicy.js
var Pe;
(function(e) {
	e.Manual = "Manual", e.AutoWhenOverflow = "AutoWhenOverflow", e.Auto = "Auto";
})(Pe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/PowerMode.js
var Fe;
(function(e) {
	e.BatterySaver = "BatterySaver", e.BetterBattery = "BetterBattery", e.Balanced = "Balanced", e.HighPerformance = "HighPerformance", e.MaxPerformance = "MaxPerformance", e.GameMode = "GameMode", e.MixedReality = "MixedReality", e.Unknown = "Unknown";
})(Fe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastInputType.js
var Ie;
(function(e) {
	e.Text = "Text", e.Selection = "Selection", e.Unknown = "Unknown";
})(Ie ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/MediaDeviceType.js
var Le;
(function(e) {
	e.input = "input", e.output = "output";
})(Le ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/RadioDeviceKind.js
var Re;
(function(e) {
	e.Other = "Other", e.WiFi = "WiFi", e.MobileBroadband = "MobileBroadband", e.Bluetooth = "Bluetooth", e.FM = "FM";
})(Re ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/Operand.js
var ze;
(function(e) {
	e["tiling-windows"] = "tiling-windows", e["is-reindexing"] = "is-reindexing";
})(ze ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastActionActivationType.js
var Be;
(function(e) {
	e.Foreground = "Foreground", e.Background = "Background", e.Protocol = "Protocol", e.System = "System", e.Unknown = "Unknown";
})(Be ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WidgetSelectSubtype.js
var Ve;
(function(e) {
	e.List = "List", e.Inline = "Inline";
})(Ve ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/SystrayIconAction.js
var He;
(function(e) {
	e.HoverEnter = "HoverEnter", e.HoverLeave = "HoverLeave", e.HoverMove = "HoverMove", e.LeftClick = "LeftClick", e.RightClick = "RightClick", e.MiddleClick = "MiddleClick", e.LeftDoubleClick = "LeftDoubleClick";
})(He ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ObjectPosition.js
var Ue;
(function(e) {
	e.top = "top", e.center = "center", e.bottom = "bottom", e.left = "left", e.right = "right";
})(Ue ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/StartOfWeek.js
var We;
(function(e) {
	e.Monday = "Monday", e.Sunday = "Sunday", e.Saturday = "Saturday";
})(We ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/TwmNodeLifetime.js
var Ge;
(function(e) {
	e.Temporal = "Temporal", e.Permanent = "Permanent";
})(Ge ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WmStackBarVisibility.js
var Ke;
(function(e) {
	e.Always = "Always", e.AsNeeded = "AsNeeded";
})(Ke ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastActionPlacement.js
var qe;
(function(e) {
	e.ContextMenu = "ContextMenu", e.Unknown = "Unknown";
})(qe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ToastActionButtonStyle.js
var Je;
(function(e) {
	e.Sucess = "Sucess", e.Critical = "Critical", e.Unknown = "Unknown";
})(Je ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WidgetStatus.js
var Ye;
(function(e) {
	e.Pending = "Pending", e.Creating = "Creating", e.Mounting = "Mounting", e.Ready = "Ready", e.CrashedOnCreation = "CrashedOnCreation", e.Restarting = "Restarting";
})(Ye ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/AdapterStatus.js
var Xe;
(function(e) {
	e.up = "up", e.down = "down";
})(Xe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/PerformanceMode.js
var Ze;
(function(e) {
	e.Disabled = "Disabled", e.Minimal = "Minimal", e.Extreme = "Extreme";
})(Ze ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/MultimonitorBehaviour.js
var Qe;
(function(e) {
	e.PerMonitor = "PerMonitor", e.Extend = "Extend";
})(Qe ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/SeelenWegSide.js
var $e;
(function(e) {
	e.Left = "Left", e.Right = "Right", e.Top = "Top", e.Bottom = "Bottom";
})($e ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/Comparator.js
var et;
(function(e) {
	e.eq = "eq", e.ne = "ne", e.lt = "lt", e.le = "le", e.gt = "gt", e.ge = "ge";
})(et ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ResourceKind.js
var tt;
(function(e) {
	e.Theme = "Theme", e.IconPack = "IconPack", e.Widget = "Widget", e.Plugin = "Plugin", e.Wallpaper = "Wallpaper", e.SoundPack = "SoundPack";
})(tt ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/WegTemporalItemsVisibility.js
var nt;
(function(e) {
	e.All = "All", e.OnMonitor = "OnMonitor";
})(nt ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/AppIdentifierType.js
var rt;
(function(e) {
	e.Exe = "Exe", e.Class = "Class", e.Title = "Title", e.Path = "Path";
})(rt ||= {});
// node_modules/@seelen-ui/lib/esm/gen/types/ObjectFit.js
var it;
(function(e) {
	e.fill = "fill", e.contain = "contain", e.cover = "cover";
})(it ||= {}), new TextEncoder();
var at = {
	base32: new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"),
	base32hex: new TextEncoder().encode("0123456789ABCDEFGHIJKLMNOPQRSTUV"),
	base32crockford: new TextEncoder().encode("0123456789ABCDEFGHJKMNPQRSTVWXYZ")
}, ot = {
	base32: (/* @__PURE__ */ new Uint8Array(128)).fill(32),
	base32hex: (/* @__PURE__ */ new Uint8Array(128)).fill(32),
	base32crockford: (/* @__PURE__ */ new Uint8Array(128)).fill(32)
};
at.base32.forEach((e, t) => ot.base32[e] = t), at.base32hex.forEach((e, t) => ot.base32hex[e] = t), at.base32crockford.forEach((e, t) => ot.base32crockford[e] = t);
var st = new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"), ct = (/* @__PURE__ */ new Uint8Array(128)).fill(32);
st.forEach((e, t) => ct[e] = t), "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz".split("");
var lt = {
	base64: new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"),
	base64url: new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_")
}, ut = {
	base64: (/* @__PURE__ */ new Uint8Array(128)).fill(64),
	base64url: (/* @__PURE__ */ new Uint8Array(128)).fill(64)
};
lt.base64.forEach((e, t) => ut.base64[e] = t), lt.base64url.forEach((e, t) => ut.base64url[e] = t);
function dt(e, t, n, r, i) {
	for (let t = e.length - 2; t < e.length; ++t) if (e[t] === i) {
		for (let n = t + 1; n < e.length; ++n) if (e[n] !== i) throw TypeError(`Cannot decode input as base64: Invalid character (${String.fromCharCode(e[n])})`);
		e = e.subarray(0, t);
		break;
	}
	if ((e.length - n) % 4 == 1) throw RangeError(`Cannot decode input as base64: Length (${e.length - n}), excluding padding, must not have a remainder of 1 when divided by 4`);
	for (t += 3; t < e.length; t += 4) {
		let i = v(e[t - 3], r) << 18 | v(e[t - 2], r) << 12 | v(e[t - 1], r) << 6 | v(e[t], r);
		e[n++] = i >> 16, e[n++] = i >> 8 & 255, e[n++] = i & 255;
	}
	switch (t) {
		case e.length + 1: {
			let i = v(e[t - 3], r) << 18 | v(e[t - 2], r) << 12;
			e[n++] = i >> 16;
			break;
		}
		case e.length: {
			let i = v(e[t - 3], r) << 18 | v(e[t - 2], r) << 12 | v(e[t - 1], r) << 6;
			e[n++] = i >> 16, e[n++] = i >> 8 & 255;
			break;
		}
	}
	return n;
}
function v(e, t) {
	let n = t[e] ?? 64;
	if (n === 64) throw TypeError(`Cannot decode input as base64: Invalid character (${String.fromCharCode(e)})`);
	return n;
}
var ft = new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"), pt = (/* @__PURE__ */ new Uint8Array(128)).fill(64);
ft.forEach((e, t) => pt[e] = t);
// node_modules/@seelen-ui/lib/esm/deps/jsr.io/@std/encoding/1.0.11/base64url.js
var mt = 61, ht = new TextEncoder().encode("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"), gt = (/* @__PURE__ */ new Uint8Array(128)).fill(64);
ht.forEach((e, t) => gt[e] = t);
function _t(e) {
	let t = new TextEncoder().encode(e);
	return new Uint8Array(t.buffer.transfer(dt(t, 0, 0, gt, mt)));
}
// node_modules/@seelen-ui/lib/esm/deps/jsr.io/@std/encoding/1.0.11/_common16.js
var vt = new TextEncoder().encode("0123456789abcdef"), yt = (/* @__PURE__ */ new Uint8Array(128)).fill(16);
vt.forEach((e, t) => yt[e] = t), new TextEncoder().encode("ABCDEF").forEach((e, t) => yt[e] = t + 10);
// node_modules/@seelen-ui/lib/esm/deps/jsr.io/@std/encoding/1.0.11/hex.js
var bt = new TextEncoder().encode("0123456789abcdef"), xt = (/* @__PURE__ */ new Uint8Array(128)).fill(16);
bt.forEach((e, t) => xt[e] = t), new TextEncoder().encode("ABCDEF").forEach((e, t) => xt[e] = t + 10);
// node_modules/@seelen-ui/lib/esm/deps/jsr.io/@std/encoding/1.0.11/varint.js
var St = /* @__PURE__ */ new ArrayBuffer(8);
new Uint32Array(St), new BigUint64Array(St);
// node_modules/@seelen-ui/lib/esm/src/utils/async.js
function Ct(e, t) {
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
}, Et = { value: [] };
async function Dt() {
	Et.value = await h(m.SystemGetMonitors), ee(p.SystemMonitorsChanged, ({ payload: e }) => {
		Et.value = e;
	});
}
function Ot(e, t) {
	return Et.value.find((n) => n.rect.left <= e && e < n.rect.right && n.rect.top <= t && t < n.rect.bottom);
}
function kt() {
	return Et.value.find((e) => e.isPrimary);
}
function At({ frame: { x: e, y: t, width: n, height: r }, originX: i, originY: a }) {
	i === g.Center ? e -= n / 2 : i === g.End && (e -= n), a === g.Center ? t -= r / 2 : a === g.End && (t -= r);
	let o = jt({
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
function jt({ x: e, y: t, width: n, height: r }) {
	let i = Ot(Math.round(e), Math.round(t)) || kt();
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
var y = new wt(new class {
	x = 0;
	y = 0;
	width = 0;
	height = 0;
	async init(e) {
		let { width: t, height: n } = await e.window.outerSize(), { x: r, y: i } = await e.window.outerPosition();
		this.width = t, this.height = n, this.x = r, this.y = i, e.window.onResized((e) => {
			y.runExclusive((t) => {
				t.width = e.payload.width, t.height = e.payload.height;
			});
		}), e.window.onMoved((e) => {
			y.runExclusive((t) => {
				t.x = e.payload.x, t.y = e.payload.y;
			});
		});
	}
}()), Mt = class {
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
			y.runExclusive(() => {
				this.originX = e, this.originY = t;
			});
		});
		let e = new ResizeObserver(this.execute);
		return e.observe(this.element, { box: "border-box" }), () => {
			e.disconnect();
		};
	}
	async execute() {
		let e = await y.acquire(), { x: t, y: n, width: r, height: i } = e.value, a = {
			x: t,
			y: n,
			width: Math.ceil(this.element.scrollWidth * globalThis.window.devicePixelRatio),
			height: Math.ceil(this.element.scrollHeight * globalThis.window.devicePixelRatio)
		}, o = a.width - r, s = a.height - i;
		if (o === 0 && s === 0) e.release();
		else {
			this.originX === g.Center ? a.x -= o / 2 : this.originX === g.End && (a.x -= o), this.originY === g.Center ? a.y -= s / 2 : this.originY === g.End && (a.y -= s), this.fitOnScreen && (a = jt(a));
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
}, Nt = class {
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
}, Pt = class {
	inner;
	constructor(e) {
		this.inner = e;
	}
	static getAsync() {
		return ne(this, m.SystemGetColors);
	}
	static onChange(e) {
		return re(e, this, p.ColorsChanged);
	}
	setAsCssVariables() {
		let e = new Nt("@deprecated/system-colors"), t = new Nt("@runtime/system-colors");
		for (let [n, r] of Object.entries(this.inner)) {
			let i = new Ft(r), { r: a, g: o, b: s } = r, c = n.replace("_", "-");
			e.addVariable(`--config-${c}-color`, i.toHexString()), e.addVariable(`--config-${c}-color-rgb`, `${a}, ${o}, ${s}`), c.startsWith("accent") && t.addVariable(`--system-${c}-color`, i.toHexString());
		}
		e.applyToDocument(), t.applyToDocument();
	}
}, Ft = class e {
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
}, It = class {
	inner;
	constructor(e) {
		this.inner = e, Object.assign(this, this.inner);
	}
	static default() {
		return ne(this, m.StateGetDefaultSettings);
	}
	static getAsync() {
		return ne(this, m.StateGetSettings);
	}
	static onChange(e) {
		return re(e, this, p.StateSettingsChanged);
	}
	static loadCustom(e) {
		return ne(this, m.StateGetSettings, { path: e });
	}
	getCurrentWidgetConfig() {
		let e = dn.getCurrent(), t = e.id, { monitorId: n, instanceId: r } = e.decoded, i = this.inner.byWidget[t], a = r ? i?.$instances?.[r] : void 0, o = n ? this.inner.monitorsV3[n]?.byWidget[t] : void 0;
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
async function Lt() {
	let e = await It.getAsync(), t = await gn.getAsync();
	await gn.onChange((n) => {
		t = n, t.applyToDocument(e.activeThemes, e.byTheme);
	}), await It.onChange((n) => {
		e = n, t.applyToDocument(e.activeThemes, e.byTheme);
	}), zt(), Bt(), (await Pt.getAsync()).setAsCssVariables(), await Pt.onChange((e) => e.setAsCssVariables()), t.applyToDocument(e.activeThemes, e.byTheme);
}
var Rt = "\nhtml[data-animations-off] *,\nhtml[data-animations-off] *::before,\nhtml[data-animations-off] *::after {\n  animation-duration: 0.001ms !important;\n  animation-iteration-count: 1 !important;\n  animation-delay: 0s !important;\n\n  transition-duration: 0.001ms !important;\n  transition-delay: 0s !important;\n\n  scroll-behavior: auto !important;\n}";
function zt() {
	let e = new Nt("@static/performance");
	e.addStyle(Rt), e.applyToDocument();
}
function Bt() {
	Vt(), setInterval(Vt, 6e4);
}
function Vt() {
	let e = /* @__PURE__ */ new Date(), t = navigator.language, n = e.getHours(), r = e.getMinutes(), i = new Intl.DateTimeFormat(t, { weekday: "long" }).format(e), a = new Intl.DateTimeFormat(t, { month: "long" }).format(e), o = e.getDate(), s = e.getMonth() + 1, c = e.getFullYear(), l = new Nt("@runtime/date-variables");
	l.addVariable("--date-hour", String(n)), l.addVariable("--date-minute", String(r)), l.addVariable("--date-day-name", i), l.addVariable("--date-month-name", a), l.addVariable("--date-day", String(o)), l.addVariable("--date-month", String(s)), l.addVariable("--date-year", String(c)), l.applyToDocument();
}
// node_modules/@seelen-ui/lib/esm/src/state/widget/performance.js
async function Ht() {
	Ut(await h(m.StateGetPerformanceMode)), ee(p.StatePerformanceModeChanged, (e) => {
		Ut(e.payload);
	});
}
function Ut(e) {
	let t = document.documentElement;
	e === Ze.Extreme ? t.setAttribute("data-animations-off", "") : t.removeAttribute("data-animations-off");
}
// node_modules/@tauri-apps/api/dpi.js
var Wt = class {
	constructor(...e) {
		this.type = "Logical", e.length === 1 ? "Logical" in e[0] ? (this.width = e[0].Logical.width, this.height = e[0].Logical.height) : (this.width = e[0].width, this.height = e[0].height) : (this.width = e[0], this.height = e[1]);
	}
	toPhysical(e) {
		return new b(this.width * e, this.height * e);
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
}, b = class {
	constructor(...e) {
		this.type = "Physical", e.length === 1 ? "Physical" in e[0] ? (this.width = e[0].Physical.width, this.height = e[0].Physical.height) : (this.width = e[0].width, this.height = e[0].height) : (this.width = e[0], this.height = e[1]);
	}
	toLogical(e) {
		return new Wt(this.width / e, this.height / e);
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
	constructor(e) {
		this.size = e;
	}
	toLogical(e) {
		return this.size instanceof Wt ? this.size : this.size.toLogical(e);
	}
	toPhysical(e) {
		return this.size instanceof b ? this.size : this.size.toPhysical(e);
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
}, Gt = class {
	constructor(...e) {
		this.type = "Logical", e.length === 1 ? "Logical" in e[0] ? (this.x = e[0].Logical.x, this.y = e[0].Logical.y) : (this.x = e[0].x, this.y = e[0].y) : (this.x = e[0], this.y = e[1]);
	}
	toPhysical(e) {
		return new S(this.x * e, this.y * e);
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
}, S = class {
	constructor(...e) {
		this.type = "Physical", e.length === 1 ? "Physical" in e[0] ? (this.x = e[0].Physical.x, this.y = e[0].Physical.y) : (this.x = e[0].x, this.y = e[0].y) : (this.x = e[0], this.y = e[1]);
	}
	toLogical(e) {
		return new Gt(this.x / e, this.y / e);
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
}, Kt = class {
	constructor(e) {
		this.position = e;
	}
	toLogical(e) {
		return this.position instanceof Gt ? this.position : this.position.toLogical(e);
	}
	toPhysical(e) {
		return this.position instanceof S ? this.position : this.position.toPhysical(e);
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
}, qt = class e extends o {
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
function Jt(e) {
	return e == null ? null : typeof e == "string" ? e : e instanceof qt ? e.rid : e;
}
// node_modules/@tauri-apps/api/window.js
var Yt;
(function(e) {
	e[e.Critical = 1] = "Critical", e[e.Informational = 2] = "Informational";
})(Yt ||= {});
var Xt = class {
	constructor(e) {
		this._preventDefault = !1, this.event = e.event, this.id = e.id;
	}
	preventDefault() {
		this._preventDefault = !0;
	}
	isPreventDefault() {
		return this._preventDefault;
	}
}, Zt;
(function(e) {
	e.None = "none", e.Normal = "normal", e.Indeterminate = "indeterminate", e.Paused = "paused", e.Error = "error";
})(Zt ||= {});
function Qt() {
	return new tn(window.__TAURI_INTERNALS__.metadata.currentWindow.label, { skip: !0 });
}
async function $t() {
	return a("plugin:window|get_all_windows").then((e) => e.map((e) => new tn(e, { skip: !0 })));
}
var en = ["tauri://created", "tauri://error"], tn = class {
	constructor(e, t = {}) {
		this.label = e, this.listeners = Object.create(null), t?.skip || a("plugin:window|create", { options: {
			...t,
			parent: typeof t.parent == "string" ? t.parent : t.parent?.label,
			label: e
		} }).then(async () => this.emit("tauri://created")).catch(async (e) => this.emit("tauri://error", e));
	}
	static async getByLabel(e) {
		return (await $t()).find((t) => t.label === e) ?? null;
	}
	static getCurrent() {
		return Qt();
	}
	static async getAll() {
		return $t();
	}
	static async getFocusedWindow() {
		for (let e of await $t()) if (await e.isFocused()) return e;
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
		if (en.includes(e)) for (let n of this.listeners[e] || []) n({
			event: e,
			id: -1,
			payload: t
		});
		else return d(e, t);
	}
	async emitTo(e, t, n) {
		if (en.includes(t)) for (let e of this.listeners[t] || []) e({
			event: t,
			id: -1,
			payload: n
		});
		else return f(e, t, n);
	}
	_handleTauriEvent(e, t) {
		return en.includes(e) ? (e in this.listeners ? this.listeners[e].push(t) : this.listeners[e] = [t], !0) : !1;
	}
	async scaleFactor() {
		return a("plugin:window|scale_factor", { label: this.label });
	}
	async innerPosition() {
		return a("plugin:window|inner_position", { label: this.label }).then((e) => new S(e));
	}
	async outerPosition() {
		return a("plugin:window|outer_position", { label: this.label }).then((e) => new S(e));
	}
	async innerSize() {
		return a("plugin:window|inner_size", { label: this.label }).then((e) => new b(e));
	}
	async outerSize() {
		return a("plugin:window|outer_size", { label: this.label }).then((e) => new b(e));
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
		return e && (t = e === Yt.Critical ? { type: "Critical" } : { type: "Informational" }), a("plugin:window|request_user_attention", {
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
			value: e instanceof x ? e : new x(e)
		});
	}
	async setMinSize(e) {
		return a("plugin:window|set_min_size", {
			label: this.label,
			value: e instanceof x ? e : e ? new x(e) : null
		});
	}
	async setMaxSize(e) {
		return a("plugin:window|set_max_size", {
			label: this.label,
			value: e instanceof x ? e : e ? new x(e) : null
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
			value: e instanceof Kt ? e : new Kt(e)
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
			value: Jt(e)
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
			value: e instanceof Kt ? e : new Kt(e)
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
			value: e ? Jt(e) : void 0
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
			t.payload = new b(t.payload), e(t);
		});
	}
	async onMoved(e) {
		return this.listen(s.WINDOW_MOVED, (t) => {
			t.payload = new S(t.payload), e(t);
		});
	}
	async onCloseRequested(e) {
		return this.listen(s.WINDOW_CLOSE_REQUESTED, async (t) => {
			let n = new Xt(t);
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
					position: new S(t.payload.position)
				}
			});
		}), n = await this.listen(s.DRAG_OVER, (t) => {
			e({
				...t,
				payload: {
					type: "over",
					position: new S(t.payload.position)
				}
			});
		}), r = await this.listen(s.DRAG_DROP, (t) => {
			e({
				...t,
				payload: {
					type: "drop",
					paths: t.payload.paths,
					position: new S(t.payload.position)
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
			t.payload.size = new b(t.payload.size), e(t);
		});
	}
	async onThemeChanged(e) {
		return this.listen(s.WINDOW_THEME_CHANGED, e);
	}
}, nn;
(function(e) {
	e.Disabled = "disabled", e.Throttle = "throttle", e.Suspend = "suspend";
})(nn ||= {});
var rn;
(function(e) {
	e.Default = "default", e.FluentOverlay = "fluentOverlay";
})(rn ||= {});
var an;
(function(e) {
	e.AppearanceBased = "appearanceBased", e.Light = "light", e.Dark = "dark", e.MediumLight = "mediumLight", e.UltraDark = "ultraDark", e.Titlebar = "titlebar", e.Selection = "selection", e.Menu = "menu", e.Popover = "popover", e.Sidebar = "sidebar", e.HeaderView = "headerView", e.Sheet = "sheet", e.WindowBackground = "windowBackground", e.HudWindow = "hudWindow", e.FullScreenUI = "fullScreenUI", e.Tooltip = "tooltip", e.ContentBackground = "contentBackground", e.UnderWindowBackground = "underWindowBackground", e.UnderPageBackground = "underPageBackground", e.LiquidGlassRegular = "liquidGlassRegular", e.LiquidGlassClear = "liquidGlassClear", e.Mica = "mica", e.Blur = "blur", e.Acrylic = "acrylic", e.Tabbed = "tabbed", e.TabbedDark = "tabbedDark", e.TabbedLight = "tabbedLight";
})(an ||= {});
var on;
(function(e) {
	e.FollowsWindowActiveState = "followsWindowActiveState", e.Active = "active", e.Inactive = "inactive";
})(on ||= {});
// node_modules/@tauri-apps/api/webview.js
function sn() {
	return new un(Qt(), window.__TAURI_INTERNALS__.metadata.currentWebview.label, { skip: !0 });
}
async function cn() {
	return a("plugin:webview|get_all_webviews").then((e) => e.map((e) => new un(new tn(e.windowLabel, { skip: !0 }), e.label, { skip: !0 })));
}
var ln = ["tauri://created", "tauri://error"], un = class {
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
		return (await cn()).find((t) => t.label === e) ?? null;
	}
	static getCurrent() {
		return sn();
	}
	static async getAll() {
		return cn();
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
		if (ln.includes(e)) for (let n of this.listeners[e] || []) n({
			event: e,
			id: -1,
			payload: t
		});
		else return d(e, t);
	}
	async emitTo(e, t, n) {
		if (ln.includes(t)) for (let e of this.listeners[t] || []) e({
			event: t,
			id: -1,
			payload: n
		});
		else return f(e, t, n);
	}
	_handleTauriEvent(e, t) {
		return ln.includes(e) ? (e in this.listeners ? this.listeners[e].push(t) : this.listeners[e] = [t], !0) : !1;
	}
	async position() {
		return a("plugin:webview|webview_position", { label: this.label }).then((e) => new S(e));
	}
	async size() {
		return a("plugin:webview|webview_size", { label: this.label }).then((e) => new b(e));
	}
	async close() {
		return a("plugin:webview|webview_close", { label: this.label });
	}
	async setSize(e) {
		return a("plugin:webview|set_webview_size", {
			label: this.label,
			value: e instanceof x ? e : new x(e)
		});
	}
	async setPosition(e) {
		return a("plugin:webview|set_webview_position", {
			label: this.label,
			value: e instanceof Kt ? e : new Kt(e)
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
					position: new S(t.payload.position)
				}
			});
		}), n = await this.listen(s.DRAG_OVER, (t) => {
			e({
				...t,
				payload: {
					type: "over",
					position: new S(t.payload.position)
				}
			});
		}), r = await this.listen(s.DRAG_DROP, (t) => {
			e({
				...t,
				payload: {
					type: "drop",
					paths: t.payload.paths,
					position: new S(t.payload.position)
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
}, dn = class e {
	static getCurrent() {
		let t = ie;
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
		this.def = e, this.webview = sn(), this.window = Qt();
		let [t, n] = mn(), r = new URLSearchParams(n), i = Object.freeze(Object.fromEntries(r));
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
		for (let t of this.def.settings) Object.assign(e, hn(t));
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
		let e = !1, t = Ct(() => {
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
			let e = jt(await y.runExclusive((e) => ({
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
		this.window.onMoved(Ct((t) => {
			let { x: n, y: r } = t.payload;
			e.setItem("x", n.toString()), e.setItem("y", r.toString()), console.info(`Widget position saved: ${n} ${r}`);
		}, 500)), t || this.window.onResized(Ct((t) => {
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
			switch (this.runtimeState.initialized = !0, this.runtimeState.hwnd = await h(m.GetSelfWindowId), this.destroyOnHide = e.closeOnHide ?? this.def.lazy, e.normalizeDevicePixelRatio && await this.normalizeDevicePixelRatio(), await Dt(), await y.runExclusive(async (e) => {
				await e.init(this);
			}), e.autoSizeByContent && (this.autoSizer = new Mt(this, e.autoSizeByContent, e.autoSizeFitOnScreen ?? !0)), (e.saveAndRestoreLastRect ?? this.def.preset === _.Desktop) && await this.persistPositionAndSize(), (e.hideOnFocusLoss ?? this.def.preset === _.Popup) && this.hideOnFocusLoss(), this.def.preset) {
				case _.None: break;
				case _.Desktop:
					this.applyDesktopPreset();
					break;
				case _.Overlay:
					this.applyOverlayPreset();
					break;
				case _.Popup: this.applyPopupPreset();
			}
			(e.useThemes ?? !0) && await Lt(), e.disableCssAnimations ?? !0 ? await Ht() : console.trace("Animations won't be disabled because widget configuration");
		}
	}
	async ready(e = {}) {
		let { show: t = !this.def.lazy } = e;
		if (!this.runtimeState.initialized) throw Error("Widget was not initialized before ready");
		this.runtimeState.ready ? console.warn("Widget is already ready") : (this.runtimeState.ready = !0, await this.autoSizer?.execute(), t && !await this.window.isVisible() && await this.show(), await h(m.SetCurrentWidgetStatus, { status: Ye.Ready }));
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
		await y.runExclusive(async (a) => {
			let o = At({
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
		await y.runExclusive(async (t) => {
			await this.__unsafe_setPosition(e, t);
		});
	}
	async show() {
		fn.cancel(), await this.window.show();
	}
	async focus() {
		this.runtimeState.firstFocus && (await sn().setFocus(), this.runtimeState.firstFocus = !1), await h(m.RequestFocus, { hwnd: this.runtimeState.hwnd }).catch(() => {});
	}
	hide() {
		this.window.hide(), this.destroyOnHide && fn();
	}
}, fn = Ct(() => {
	dn.self.window.close();
}, 3e4), pn = "@seelen/settings";
function mn() {
	let e = sn().label, [t, n] = new TextDecoder().decode(_t(e)).split("?");
	if (!t) throw Error("Missing widget id on webview label");
	return [t, n];
}
function hn(e) {
	let t = {};
	if ("group" in e) for (let n of e.group.items) Object.assign(t, hn(n));
	else {
		let n = e;
		"key" in n && "defaultValue" in n && (t[n.key] = n.defaultValue);
	}
	return t;
}
// node_modules/@seelen-ui/lib/esm/src/state/theme/mod.js
var gn = class extends te {
	static getAsync() {
		return ne(this, m.StateGetThemes);
	}
	static onChange(e) {
		return re(e, this, p.StateThemesChanged);
	}
	applyToDocument(e, t) {
		let n = [];
		for (let t of this.asArray()) e.includes(t.id) && n.push(new _n(t));
		n.sort((t, n) => e.indexOf(t.id) - e.indexOf(n.id)), bn();
		for (let e of n) e.applyToDocument(t[e.id]);
	}
}, _n = class {
	constructor(e) {
		Object.assign(this, e);
	}
	forEachVariableDefinition(e) {
		yn(this.settings, e);
	}
	applyToDocument(e = {}) {
		let t = dn.self.id, n = "";
		this.forEachVariableDefinition((e) => {
			vn(e.name) && (n += `
        @property ${e.name} {
          syntax: "${e.syntax}";
          inherits: true;
          initial-value: ${e.initialValue}${"initialValueUnit" in e ? e.initialValueUnit : ""};
        }
      `);
		});
		let r = "theme-" + this.id.toLowerCase().replaceAll("@", "").replaceAll(/[^a-zA-Z0-9\-\_]/g, "_");
		n += `@layer ${r}-shared {\n${this.sharedStyles}\n}\n`;
		let i = Object.entries(e).filter(([e, t]) => vn(e)).map(([e, t]) => `${e}: ${t || ""};`).join("\n");
		n += `@layer ${r} {\n:root {${i}}\n${this.styles[t] ?? ""}\n}\n`, this.removeFromDocument();
		let a = document.createElement("style");
		a.id = this.id, a.textContent = n, a.setAttribute("data-source", "theme"), document.head.appendChild(a);
	}
	removeFromDocument() {
		document.getElementById(this.id)?.remove();
	}
};
function vn(e) {
	return /^--[\w\d-]*$/.test(e);
}
function yn(e, t) {
	for (let n of e) "group" in n ? yn(n.group.items, t) : t(n);
}
function bn() {
	let e = document.querySelectorAll("style[data-source=\"theme\"]");
	for (let t of e) t instanceof HTMLStyleElement && t.remove();
}
// node_modules/@seelen-ui/lib/esm/src/system_state/monitors.js
var xn = class extends te {
	static getAsync() {
		return ne(this, m.SystemGetMonitors);
	}
	static onChange(e) {
		return re(e, this, p.SystemMonitorsChanged);
	}
}, Sn = [
	"docked",
	"compact",
	"preview",
	"expanded"
], Cn = [
	"compact",
	"preview",
	"expanded"
], wn = /* @__PURE__ */ new Set([
	"hover-open",
	"hover-close",
	"wake",
	"idle"
]);
function Tn(e) {
	let t = e?.pinned === !0, n = t && e?.state === "expanded" ? "expanded" : "compact";
	return {
		state: n,
		source: n === "expanded" ? "user" : null,
		pinned: t
	};
}
function En(e) {
	return {
		pinned: e.pinned,
		state: e.pinned && e.state === "expanded" ? "expanded" : "compact"
	};
}
function C(e, t, n = "user", r = {}) {
	let i = {
		...e,
		...r,
		state: t,
		source: t === "compact" || t === "docked" ? null : n
	};
	return i.state === e.state && i.source === e.source && i.pinned === e.pinned ? e : i;
}
function Dn(e, t, n = {}) {
	let { state: r, source: i, pinned: a } = e;
	switch (t) {
		case "hover-open": return r === "compact" && n.hoverPeek !== !1 ? C(e, "preview", "hover") : e;
		case "hover-close": return r === "preview" && i !== "user" ? C(e, "compact") : e;
		case "pill": return r === "expanded" || r === "docked" ? C(e, "compact") : C(e, "expanded", "user");
		case "open": return C(e, "expanded", "user");
		case "outside": return r === "expanded" && a ? e : r === "expanded" || r === "preview" ? C(e, "compact") : e;
		case "escape": return r === "expanded" || r === "preview" ? C(e, "compact") : r === "compact" ? C(e, "docked", null, { pinned: !1 }) : e;
		case "hotkey": return r === "expanded" ? C(e, "compact") : C(e, "expanded", "user");
		case "dock": return C(e, "docked", null, { pinned: !1 });
		case "idle": return r === "compact" && !a ? C(e, "docked") : e;
		case "wake": return r === "docked" ? C(e, "compact") : e;
		case "announce": return r === "compact" || r === "docked" ? C(e, "preview", "announce") : e;
		case "announce-end": return r === "preview" && i === "announce" ? C(e, "compact") : e;
		case "watched": return r === "preview" && i === "announce" ? C(e, "preview", "hover") : e;
		case "pin": return a ? {
			...e,
			pinned: !1
		} : C(e, "expanded", "user", { pinned: !0 });
		case "step-up":
		case "step-down": {
			if (r === "docked") return t === "step-down" ? C(e, "compact") : e;
			let n = Cn.indexOf(r) + (t === "step-down" ? 1 : -1);
			return n < 0 || n >= Cn.length ? e : C(e, Cn[n], "user");
		}
		default: return e;
	}
}
function On(e) {
	return Sn.indexOf(e) - 1;
}
function kn({ ui: e, delayMs: t, pointerInside: n, timerRunning: r, stayWhileTimer: i }) {
	return !(!Number.isFinite(t) || t <= 0 || e.state !== "compact" || e.pinned || n || r && i);
}
// src/placement.js
var An = [
	"top",
	"bottom",
	"left",
	"right",
	"free"
], jn = Object.freeze({
	edge: "top",
	offset: .5,
	gap: 12,
	monitorId: null,
	anchorX: .5,
	anchorY: .12
}), Mn = (e, t, n) => Math.min(n, Math.max(t, e)), Nn = (e, t) => Number.isFinite(e) ? Mn(e, 0, 1) : t;
function Pn(e) {
	let t = e && typeof e == "object" ? e : {}, n = Number(t.gap);
	return {
		edge: An.includes(t.edge) ? t.edge : jn.edge,
		offset: Nn(Number(t.offset), jn.offset),
		gap: Number.isFinite(n) ? Mn(Math.round(n), 0, 200) : jn.gap,
		monitorId: typeof t.monitorId == "string" && t.monitorId ? t.monitorId : null,
		anchorX: Nn(Number(t.anchorX), jn.anchorX),
		anchorY: Nn(Number(t.anchorY), jn.anchorY)
	};
}
function Fn(e) {
	let t = e?.rect;
	return t && [
		t.left,
		t.top,
		t.right,
		t.bottom
	].every(Number.isFinite) && t.right > t.left && t.bottom > t.top;
}
function In(e, t) {
	let n = (Array.isArray(e) ? e : []).filter(Fn);
	return n.find((e) => t && e.id === t) || n.find((e) => e.isPrimary) || n[0] || null;
}
function Ln(e, t) {
	let n = (Array.isArray(e) ? e : []).filter(Fn);
	return n.length < 2 ? null : n[(n.findIndex((e) => e.id === t) + 1) % n.length];
}
function Rn(e) {
	return e.edge === "free" ? e.anchorY > .55 ? "up" : "down" : {
		top: "down",
		bottom: "up",
		left: "right",
		right: "left"
	}[e.edge];
}
function zn(e, t, n, r = n) {
	let i = Pn(e), a = t.rect, o = Number.isFinite(t.scaleFactor) && t.scaleFactor > 0 ? t.scaleFactor : 1, s = a.right - a.left, c = a.bottom - a.top, l = Math.min(Math.round(n.width * o), s), u = Math.min(Math.round(n.height * o), c), d = i.gap * o, f, p;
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
			f = a.left + i.anchorX * s - l / 2, p = Rn(i) === "up" ? t + e - u : t;
		}
	}
	return f = Math.round(Mn(f, a.left, a.right - l)), p = Math.round(Mn(p, a.top, a.bottom - u)), {
		left: f,
		top: p,
		right: f + l,
		bottom: p + u
	};
}
function Bn(e, t, n) {
	return (Array.isArray(e) ? e : []).filter(Fn).find((e) => t >= e.rect.left && t < e.rect.right && n >= e.rect.top && n < e.rect.bottom) || null;
}
function Vn(e, t, n, r) {
	let i = n.x + r.width / 2, a = n.y + r.height / 2, o = Bn(t, i, a) || In(t, e.monitorId);
	if (!o) return Pn(e);
	let s = o.rect;
	return Pn({
		...e,
		edge: "free",
		monitorId: o.id,
		anchorX: (i - s.left) / (s.right - s.left),
		anchorY: (a - s.top) / (s.bottom - s.top)
	});
}
function Hn(e, t) {
	return !!(e && t) && e.left === t.left && e.top === t.top && e.right === t.right && e.bottom === t.bottom;
}
function Un(e, t = "down") {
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
function Wn(e, t, n = 0) {
	return !e || !t ? !1 : t.x >= e.left - n && t.x < e.right + n && t.y >= e.top - n && t.y < e.bottom + n;
}
// src/content.js
var Gn = {
	focus: 1500,
	break: 300
}, Kn = [
	"today",
	"deadlines",
	"checklist",
	"focus",
	"exam"
], qn = [
	"auto",
	"focus",
	"exam",
	"tasks"
], w = Object.freeze({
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
}), Jn = (e, t = 120) => typeof e == "string" ? e.slice(0, t) : "", T = (e) => Number.isFinite(e) ? e : null, Yn = (e) => typeof e == "string" && e.length <= 120 ? e : null;
function Xn(e) {
	return !e || typeof e != "object" ? null : {
		id: Yn(e.id),
		kind: e.kind === "exam" ? "exam" : "homework",
		title: Jn(e.title) || "Ohne Titel",
		date: /^\d{4}-\d{2}-\d{2}$/.test(e.date || "") ? e.date : null,
		days: T(e.days),
		overdue: e.overdue === !0
	};
}
function Zn(e) {
	return !e || typeof e != "object" || !Yn(e.id) ? null : {
		id: e.id,
		text: Jn(e.text) || "Ohne Titel",
		checked: e.checked === !0,
		kind: e.kind === "homework" ? "homework" : "custom"
	};
}
function Qn(e) {
	let t = e && typeof e == "object" ? e : {}, n = {};
	for (let e of Kn) n[e] = typeof t.sections?.[e] == "boolean" ? t.sections[e] : w.sections[e];
	return {
		sections: n,
		accent: /^#[0-9a-f]{6}$/i.test(t.accent || "") ? t.accent : w.accent,
		refreshMinutes: [
			1,
			5,
			15
		].includes(t.refreshMinutes) ? t.refreshMinutes : w.refreshMinutes,
		staleHours: [
			6,
			12,
			24,
			48
		].includes(t.staleHours) ? t.staleHours : w.staleHours,
		hoverPeek: typeof t.hoverPeek == "boolean" ? t.hoverPeek : w.hoverPeek,
		autoPeek: typeof t.autoPeek == "boolean" ? t.autoPeek : w.autoPeek,
		pillPin: qn.includes(t.pillPin) ? t.pillPin : w.pillPin
	};
}
function $n(e) {
	return !e || typeof e != "object" ? null : {
		phase: e.phase === "work" ? "work" : e.phase ? "break" : null,
		status: [
			"running",
			"paused",
			"workDone",
			"breakDone"
		].includes(e.status) ? e.status : "idle",
		endsAt: T(e.endsAt),
		remainingMs: T(e.remainingMs),
		durationMs: T(e.durationMs),
		minutesToday: Math.max(0, Math.round(T(e.minutesToday) || 0)),
		task: Jn(e.task) || null,
		workMinutes: er(e.workMinutes, 5, 120),
		breakMinutes: er(e.breakMinutes, 1, 60)
	};
}
function er(e, t, n) {
	return Number.isFinite(e) && e >= t && e <= n ? Math.round(e) : null;
}
function tr(e) {
	let t = e?.focus;
	return {
		focus: (t?.workMinutes || Gn.focus / 60) * 60,
		break: (t?.breakMinutes || Gn.break / 60) * 60
	};
}
var nr = "Das sind keine Study-Hub-Daten. In Study Hub auf «Daten kopieren» klicken.";
function rr(e) {
	let t = Date.parse(e?.generatedAt);
	if (!e || e.version !== 1 || !Number.isFinite(t) || !Array.isArray(e.deadlines) || !Number.isFinite(e.openHomeworkCount)) throw Error(nr);
	let n = e.checklist && typeof e.checklist == "object" ? e.checklist : null, r = n ? {
		done: Math.max(0, Math.floor(T(n.done) || 0)),
		total: Math.max(0, Math.floor(T(n.total) || 0)),
		items: Array.isArray(n.items) ? n.items.slice(0, 8).map(Zn).filter(Boolean) : null
	} : null;
	return {
		version: 1,
		generatedAt: new Date(t).toISOString(),
		startHere: Xn(e.startHere),
		nextExam: Xn(e.nextExam),
		openHomeworkCount: Math.max(0, Math.floor(e.openHomeworkCount)),
		deadlines: e.deadlines.slice(0, 3).map(Xn).filter(Boolean),
		today: Array.isArray(e.today) ? e.today.slice(0, 5).map(Xn).filter(Boolean) : null,
		checklist: r,
		focus: $n(e.focus),
		display: Qn(e.display)
	};
}
function ir(e = /* @__PURE__ */ new Date()) {
	let t = (e) => String(e).padStart(2, "0");
	return e.getFullYear() + "-" + t(e.getMonth() + 1) + "-" + t(e.getDate());
}
function E(e, t = /* @__PURE__ */ new Date()) {
	if (e?.date) {
		let [n, r, i] = e.date.split("-").map(Number), a = new Date(n, r - 1, i), o = new Date(t.getFullYear(), t.getMonth(), t.getDate());
		return Math.round((a - o) / 864e5);
	}
	return e?.days ?? null;
}
function ar(e) {
	return e == null ? "ohne Datum" : e < -1 ? Math.abs(e) + " Tage überfällig" : e === -1 ? "seit gestern" : e === 0 ? "heute" : e === 1 ? "morgen" : "in " + e + " Tagen";
}
function or(e) {
	return e == null ? "" : e < 0 ? "!" : e === 0 ? "heute" : e + "T";
}
function sr(e) {
	let t = Math.max(0, Math.floor(e));
	return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
}
function D(e, t = Date.now()) {
	let n = e?.focus;
	if (!n || n.status !== "running" || !n.endsAt) return null;
	let r = Math.ceil((n.endsAt - t) / 1e3);
	return r > 0 ? {
		...n,
		remaining: r
	} : null;
}
function cr(e, t = /* @__PURE__ */ new Date()) {
	return e?.today ?? (e?.deadlines || []).filter((e) => e.kind === "homework" && (E(e, t) ?? 1) <= 0);
}
function lr(e, t = {}) {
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
function ur(e, t = {}) {
	return (e?.checklist?.items || []).filter((e) => Object.hasOwn(t, e.id) && t[e.id] !== e.checked).map((e) => ({
		id: e.id,
		checked: t[e.id]
	}));
}
function dr(e) {
	let t = e.map((e) => encodeURIComponent(e.id) + "~" + +!!e.checked).join(",");
	return "/?widget-check=" + encodeURIComponent(t);
}
function fr({ snapshot: e, timer: t, pin: n = "auto", now: r = /* @__PURE__ */ new Date() }) {
	let i = D(e, r.getTime());
	if (i || t?.running) {
		let n = i ? i.remaining : t.remaining, r = i ? i.phase !== "work" : t.mode === "break", a = i?.task || e?.focus?.task;
		return {
			tone: "live",
			text: r ? "Pause" : a || "Fokus",
			side: sr(n),
			short: sr(n)
		};
	}
	if (!e) return {
		tone: "muted",
		text: "Study Hub",
		side: "Strg+V",
		short: "SH"
	};
	let a = e.nextExam, o = a ? E(a, r) : null, s = cr(e, r), c = s.filter((e) => (E(e, r) ?? 0) < 0), l = e.checklist, u = l && l.total ? l.total - l.done : s.length;
	if (n === "focus") {
		let n = t || {
			mode: "focus",
			remaining: tr(e).focus
		};
		return {
			tone: "calm",
			text: n.mode === "break" ? "Pause bereit" : "Fokus bereit",
			side: sr(n.remaining),
			short: sr(n.remaining)
		};
	}
	return n === "exam" ? a && o !== null && o >= 0 ? {
		tone: o <= 3 ? "soon" : "calm",
		text: a.title,
		side: o === 0 ? "heute" : ar(o),
		short: or(o)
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
		side: o === 0 ? "Prüfung heute" : "Prüfung " + ar(o),
		short: or(o)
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
var pr = "3.1.0", O = (e) => document.getElementById(e), mr = "https://em-vs-study-hub.vercel.app", hr = "studyhub-seelen-snapshot-v1", gr = "studyhub-seelen-timer-v1", _r = "studyhub-seelen-ui-state-v3", vr = "studyhub-seelen-announced-v1", yr = "studyhub-seelen-place-v1", br = "studyhub-seelen-pending-v1", xr = 340, Sr = 40, Cr = 168, wr = 300, Tr = 44, Er = 104, Dr = 36, Or = 5, kr = 220, Ar = 450, jr = 150, Mr = 6e3, Nr = 120, Pr = 24, Fr = 4, k = null;
try {
	k = dn.self;
} catch {
	k = null;
}
var A = !!k, j = {
	appUrl: mr,
	edge: "top",
	offset: .5,
	gap: 12,
	monitorMode: "last",
	collapseMs: A ? 3e3 : 0,
	hoverPeek: !0,
	stayWhileTimer: !0,
	layer: "auto",
	dockOnMaximized: !1,
	shadow: "soft",
	motion: "system"
}, M = null, N = null, P = {}, Ir = null, Lr = null, Rr = null, zr = !1, F = !1, Br = null, Vr = !1;
function I(e, t) {
	try {
		let n = localStorage.getItem(e);
		return n ? JSON.parse(n) : t;
	} catch {
		return t;
	}
}
function L(e, t) {
	if (A || e === hr) try {
		localStorage.setItem(e, JSON.stringify(t));
	} catch (t) {
		console.warn("[StudyHub] could not save", e, t);
	}
}
function Hr() {
	try {
		let e = I(hr, null);
		return e ? rr(e) : null;
	} catch {
		return null;
	}
}
function R() {
	return tr(M);
}
function Ur() {
	let e = R(), t = {
		mode: "focus",
		remaining: e.focus,
		running: !1,
		endsAt: null
	}, n = I(gr, null);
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
function Wr() {
	let e = I(br, null);
	return !e || typeof e != "object" ? {} : Object.fromEntries(Object.entries(e).filter(([, e]) => typeof e == "boolean"));
}
function Gr() {
	let e = M?.checklist?.items || [], t = {};
	for (let [n, r] of Object.entries(P)) {
		let i = e.find((e) => e.id === n);
		i && i.checked !== r && (t[n] = r);
	}
	P = t, L(br, P);
}
function Kr() {
	let e = R();
	!N.running && N.remaining === N.full && (N.remaining = e[N.mode]), N.full = e[N.mode];
}
function qr(e, t) {
	return M = rr(typeof e == "string" ? JSON.parse(e) : e), Br = null, L(hr, M), Gr(), Kr(), Ki(), aa(), D(M) && $i(), t && W("Daten übernommen (Stand " + Yr(M.generatedAt) + ")."), M;
}
var Jr = new Intl.DateTimeFormat("de-CH", {
	weekday: "short",
	day: "numeric",
	month: "short"
});
function Yr(e) {
	return new Date(e).toLocaleTimeString("de-CH", {
		hour: "2-digit",
		minute: "2-digit"
	});
}
function z() {
	return M?.display || Qn(null);
}
function Xr() {
	return M ? (Date.now() - Date.parse(M.generatedAt)) / 36e5 >= z().staleHours : !1;
}
var Zr = (() => {
	try {
		return window.matchMedia("(prefers-reduced-motion: reduce)");
	} catch {
		return null;
	}
})();
function Qr() {
	return j.motion === "reduced" || Vr ? !0 : j.motion !== "full" && !!Zr?.matches;
}
function $r() {
	let e = document.documentElement;
	e.dataset.motion = Qr() ? "reduced" : "full", e.dataset.shadow = j.shadow, e.style.setProperty("--accent", z().accent);
}
Zr?.addEventListener?.("change", $r);
var B = Tn(I(_r, null)), ei = 0, V = {
	hoverOpen: 0,
	hoverClose: 0,
	announce: 0,
	wake: 0,
	idle: 0,
	dwell: 0
}, ti = !1, ni = !1;
function H(e) {
	clearTimeout(V[e]), V[e] = 0;
}
function ri() {
	for (let e of Object.keys(V)) H(e);
}
function U(e) {
	let t = Dn(B, e, { hoverPeek: j.hoverPeek });
	if (t === B) return !1;
	let n = t.state !== B.state;
	return B = t, n && (ri(), ei = Date.now()), ai(), L(_r, En(B)), n && (Q(), B.state === "compact" && q()), !0;
}
function ii(e, t) {
	if (!wn.has(e)) return U(e);
	let n = Nr - (Date.now() - ei);
	return n > 0 ? (H("dwell"), V.dwell = setTimeout(() => {
		t() && ii(e, t);
	}, n), !1) : U(e);
}
function ai() {
	let e = O("sh"), t = On(B.state);
	e.dataset.state = B.state, e.dataset.source = B.source || "", e.classList.toggle("pinned", B.pinned), O("peek").inert = t < 1, O("panel").inert = t < 2, O("island").inert = t < 0, O("peek").setAttribute("aria-hidden", String(t < 1)), O("panel").setAttribute("aria-hidden", String(t < 2)), O("pill").setAttribute("aria-expanded", String(t > 0)), O("handle").tabIndex = t < 0 ? 0 : -1, O("pin").setAttribute("aria-pressed", String(B.pinned)), O("pin").querySelector("span").textContent = B.pinned ? "Angeheftet" : "Anheften";
	let n = document.activeElement;
	n && n !== document.body && (t < 1 && O("peek").contains(n) || t < 2 && O("panel").contains(n) || t < 0 && O("island").contains(n)) && O(t < 0 ? "handle" : "pill").focus({ preventScroll: !0 });
}
function W(e, t = !1) {
	e && $(e, t), U("announce") && (V.announce = setTimeout(() => {
		K() || U("announce-end");
	}, Mr));
}
var G = null, oi = !1;
function si() {
	try {
		return O("island").matches(":hover") || O("sh").matches(":hover");
	} catch {
		return !1;
	}
}
function K() {
	return si() ? !0 : !!(G && Date.now() - G.t < 1500 && oi);
}
function ci() {
	B.state === "compact" && q();
}
function q() {
	H("idle"), j.collapseMs > 0 && B.state === "compact" && (V.idle = setTimeout(li, j.collapseMs));
}
function li() {
	let e = !!(N?.running || D(M));
	kn({
		ui: B,
		delayMs: j.collapseMs,
		pointerInside: K() || X.active,
		timerRunning: e,
		stayWhileTimer: j.stayWhileTimer
	}) ? ii("idle", () => B.state === "compact" && !K()) : B.state === "compact" && q();
}
function ui() {
	B.state !== "compact" || ti || ni || !j.hoverPeek || X.active || (V.hoverOpen ||= setTimeout(() => {
		V.hoverOpen = 0, K() && !X.active && ii("hover-open", () => K() && !ti && !ni);
	}, kr));
}
function di() {
	ti = !1, ni = !1, H("hoverOpen"), H("wake"), B.state === "preview" && B.source !== "user" && (H("hoverClose"), V.hoverClose = setTimeout(() => ii("hover-close", () => !K()), Ar)), ci();
}
function fi() {
	B.state !== "docked" || V.wake || (V.wake = setTimeout(() => {
		V.wake = 0, ni = !0, ii("wake", () => B.state === "docked");
	}, jr));
}
O("island").addEventListener("pointerenter", (e) => {
	e.pointerType === "touch" || X.active || (H("hoverClose"), B.state === "preview" && B.source === "announce" ? (H("announce"), U("watched")) : (ci(), ui()));
}), O("island").addEventListener("pointerleave", () => {
	si() || di();
}), document.documentElement.addEventListener("pointerenter", () => {
	B.state === "docked" && fi();
}), document.documentElement.addEventListener("pointerleave", () => {
	di();
}), document.addEventListener("pointermove", () => ci(), { passive: !0 }), O("handle").addEventListener("click", () => {
	ni = !0, U("wake");
}), O("pill").addEventListener("click", () => {
	if (X.suppressClick) return;
	let e = B.state === "expanded";
	U("pill"), e ? ti = !0 : mi();
}), O("peek").addEventListener("click", (e) => {
	B.state !== "preview" || e.target.closest("button, a, label, textarea, input") || (U("open"), mi());
}), O("island").addEventListener("pointerdown", () => ci()), document.addEventListener("pointerdown", (e) => {
	!O("island").contains(e.target) && !O("handle").contains(e.target) && U("outside");
}), window.addEventListener("blur", () => {
	F || X.active || (ti = !1, U("outside"));
}), window.addEventListener("focus", () => {
	setTimeout(() => {
		F = !1;
	}, 300);
});
var pi = !1;
function mi() {
	A && k.focus().then(() => {
		pi = !0;
	}, (e) => {
		pi || console.warn("[StudyHub] keyboard focus refused", e);
	});
}
var hi = {
	f: () => ta(),
	o: () => Yi(),
	p: () => gi(),
	h: () => U("dock"),
	m: () => bi()
};
document.addEventListener("keydown", (e) => {
	ci();
	let t = e.target.closest?.("textarea, input");
	if (e.key === "Escape") {
		if (t && e.target.id === "paste-box") {
			ia(), e.preventDefault();
			return;
		}
		U("escape") && e.preventDefault();
		return;
	}
	if (t || e.altKey || e.ctrlKey || e.metaKey) return;
	if (e.key === "ArrowDown" || e.key === "ArrowUp") {
		if (e.target !== O("pill") && e.target !== O("handle")) return;
		e.preventDefault();
		let t = Rn(Y()) === "up" ? "ArrowUp" : "ArrowDown";
		U(e.key === t ? "step-down" : "step-up");
		return;
	}
	let n = hi[e.key.toLowerCase()];
	n && !e.repeat && B.state !== "docked" && (e.preventDefault(), n());
});
function gi() {
	U("pin"), $(B.pinned ? "Angeheftet: bleibt offen, bis du es schliesst." : "Nicht mehr angeheftet.");
}
var J = [], _i = null;
function Y() {
	let e = I(yr, {}) || {}, t = j.monitorMode === "primary" ? null : e.monitorId;
	return Pn({
		...e,
		monitorId: t,
		edge: _i || j.edge,
		offset: j.offset,
		gap: j.gap
	});
}
function vi() {
	return In(J, Y().monitorId);
}
function yi(e) {
	L(yr, {
		...I(yr, {}) || {},
		...e
	});
}
function bi() {
	let e = Ln(J, vi()?.id);
	e && (yi({ monitorId: e.id }), j.monitorMode === "primary" && $("In Seelen ist «Hauptbildschirm» gewählt. Dort auf «Zuletzt gewählt» stellen.", !0), Z = null, Q(), $("Auf Bildschirm " + (J.indexOf(e) + 1) + " verschoben."));
}
function xi() {
	let e = Y(), t = O("sh"), n = Rn(e);
	t.dataset.edge = e.edge, t.dataset.grow = n;
	let r = Un(e.edge, n);
	t.style.padding = `${r.top}px ${r.right}px ${r.bottom}px ${r.left}px`, O("move-screen").hidden = J.length < 2, O("seelen-settings").hidden = !A;
}
var X = {
	start: null,
	active: !1,
	suppressClick: !1,
	settle: 0
};
O("pill").addEventListener("pointerdown", (e) => {
	e.button === 0 && A && Y().edge === "free" && (X.start = {
		x: e.screenX,
		y: e.screenY
	});
}), O("pill").addEventListener("pointermove", (e) => {
	X.start && !X.active && e.buttons & 1 && (Math.hypot(e.screenX - X.start.x, e.screenY - X.start.y) < Fr || (X.start = null, X.active = !0, X.suppressClick = !0, ri(), B.state !== "compact" && U("outside"), k.window.startDragging().catch((e) => {
		console.warn("[StudyHub] dragging not allowed", e), $("Ziehen erlaubt diese Seelen-Version nicht. Position in den Seelen-Einstellungen wählen.", !0), Si();
	})));
}), window.addEventListener("pointerup", () => {
	X.start = null, setTimeout(() => {
		X.suppressClick = !1;
	}, 0);
});
function Si() {
	X.active = !1, X.start = null, setTimeout(() => {
		X.suppressClick = !1;
	}, 250), q();
}
async function Ci() {
	try {
		let e = await k.window.outerPosition(), t = Z ? {
			width: Z.right - Z.left,
			height: Z.bottom - Z.top
		} : {
			width: 0,
			height: 0
		}, n = Vn(Y(), J, e, t);
		yi({
			monitorId: n.monitorId,
			anchorX: n.anchorX,
			anchorY: n.anchorY
		});
	} catch (e) {
		console.warn("[StudyHub] could not read the new position", e);
	}
	Si(), Z = null, Q();
}
var Z = null, wi = null, Ti = 0, Ei = null, Di = Cr;
function Oi() {
	let e = O("pill"), t = e.cloneNode(!0);
	t.removeAttribute("id"), t.classList.add("probe"), e.parentElement.append(t);
	let n = Math.ceil(t.getBoundingClientRect().width) + 4;
	return t.remove(), Math.min(wr, Math.max(Cr, Math.ceil(n / 8) * 8));
}
function ki(e) {
	return Math.ceil(e.scrollHeight);
}
function Q() {
	xi();
	let e = On(B.state), t = Y(), n = t.edge === "left" || t.edge === "right", r = vi(), i = r ? (r.rect.bottom - r.rect.top) / (r.scaleFactor || 1) : window.screen?.availHeight || 900;
	document.documentElement.style.setProperty("--scroll-max", Math.max(160, Math.min(420, Math.round(i * .62) - 200)) + "px");
	let a = e >= 1 ? ki(O("peek")) : 0, o = e >= 2 ? ki(O("panel")) : 0;
	O("peek").style.height = a + "px", O("panel").style.height = o + "px";
	let s, c;
	e < 0 ? (s = n ? Or : Dr, c = n ? Dr : Or) : e === 0 ? (s = n ? Tr : Oi(), c = n ? Er : Sr) : (s = xr, c = Sr + a + o);
	let l = O("sh");
	l.style.setProperty("--island-w", s + "px"), l.style.setProperty("--island-h", c + "px"), e === 0 && !n && (Di = s);
	let u = Un(t.edge, Rn(t)), d = u.left + u.right, f = u.top + u.bottom;
	Ai({
		width: s + d,
		height: c + f
	}, {
		width: (n ? Tr : Di) + d,
		height: (n ? Er : Sr) + f
	});
}
function Ai(e, t) {
	let n = ++Ti;
	clearTimeout(Ei);
	let r = wi || e, i = {
		width: Math.max(r.width, e.width),
		height: Math.max(r.height, e.height)
	};
	wi = e, ji(i, t), (i.width !== e.width || i.height !== e.height) && (Ei = setTimeout(() => {
		n === Ti && ji(e, t);
	}, Qr() ? 0 : 380));
}
function ji(e, t) {
	if (!A) {
		window.parent !== window && window.parent.postMessage({
			type: "studyhub:size",
			width: e.width,
			height: e.height,
			edge: Y().edge
		}, window.location.origin);
		return;
	}
	if (!zr || X.active) return;
	let n = vi();
	if (!n) return;
	let r = zn(Y(), n, e, t);
	Hn(r, Z) || (Z = r, k.setPosition(r).catch((e) => console.warn("[StudyHub] move failed", e)));
}
var Mi = !1, Ni = null;
async function Pi() {
	if (!A) return;
	let e = j.layer === "top" || j.layer === "auto" && !Mi;
	if (Ni !== e) {
		Ni = e;
		try {
			await k.window.setAlwaysOnTop(e);
		} catch (t) {
			console.warn("[StudyHub] layer change refused", t), e && $("Diese Seelen-Version lässt das Widget nicht über andere Fenster.", !0);
		}
	}
}
function Fi() {
	try {
		ee(p.GlobalFocusChanged, ({ payload: e }) => {
			let t = k?.runtimeState?.hwnd;
			if (t && (e?.hwnd === t || e?.ownerHwnd === t)) return;
			let n = vi(), r = !e?.monitor || !n || e.monitor === n.id, i = Mi;
			Mi = r && e?.isFullscreened === !0, Mi && !i && U("dock"), Pi(), j.dockOnMaximized && r && e?.isMaximized && B.state === "compact" && U("idle"), t && !X.active && !F && !K() && U("outside");
		});
	} catch (e) {
		console.warn("[StudyHub] focus events unavailable", e);
	}
}
var Ii = 0;
function Li() {
	try {
		ee(p.GlobalMouseMove, ({ payload: e }) => {
			Array.isArray(e) && (G = {
				x: e[0],
				y: e[1],
				t: Date.now()
			}, Ii ||= requestAnimationFrame(() => {
				Ii = 0, Ri();
			}));
		});
	} catch (e) {
		console.warn("[StudyHub] global mouse unavailable", e);
	}
}
function Ri() {
	if (!Z || !G) return;
	let e = vi()?.scaleFactor || 1, t = oi;
	oi = Wn(Z, G, 0), B.state === "docked" ? Wn(Z, G, Pr * e) ? fi() : H("wake") : oi ? (ci(), H("hoverClose"), t || ui()) : t && di();
}
function zi(e, t) {
	let n = document.createElement("li");
	n.className = "empty", n.textContent = t, e.append(n);
}
function Bi(e) {
	let t = E(e), n = document.createElement("li"), r = document.createElement("button");
	r.type = "button", r.className = "row", r.title = e.title + " · in Study Hub öffnen", r.addEventListener("click", () => Yi(e.kind === "exam" ? "/exams" : "/homework"));
	let i = document.createElement("span");
	i.className = "row-dot" + (e.kind === "exam" ? " exam" : "") + (t !== null && t < 0 ? " overdue" : "");
	let a = document.createElement("span");
	a.className = "row-title", a.textContent = e.title;
	let o = document.createElement("span");
	return o.className = "row-due" + (t !== null && t < 0 ? " overdue" : ""), o.textContent = e.kind === "exam" ? "Prüfung " + ar(t) : ar(t), r.append(i, a, o), n.append(r), n;
}
function Vi(e) {
	let t = document.createElement("li"), n = document.createElement("button");
	n.type = "button", n.className = "row check" + (e.checked ? " is-checked" : "") + (e.pending ? " is-pending" : ""), n.setAttribute("role", "checkbox"), n.setAttribute("aria-checked", String(e.checked)), n.addEventListener("click", () => Hi(e.id));
	let r = document.createElement("span");
	r.className = "box", r.setAttribute("aria-hidden", "true"), r.innerHTML = "<svg viewBox=\"0 0 24 24\"><path d=\"M5 12.5l4.5 4.5L19 7.5\" /></svg>";
	let i = document.createElement("span");
	if (i.className = "row-title", i.textContent = e.text, n.append(r, i), e.pending) {
		let e = document.createElement("span");
		e.className = "row-due", e.textContent = "neu", n.append(e);
	}
	return t.append(n), t;
}
function Hi(e) {
	let t = M?.checklist?.items?.find((t) => t.id === e);
	if (!t) return;
	let n = !(Object.hasOwn(P, e) ? P[e] : t.checked);
	n === t.checked ? delete P[e] : P[e] = n, L(br, P), Ui(), Gi(), Q();
}
function Ui() {
	let e = z(), t = O("today-list");
	t.replaceChildren();
	let n = lr(M, P);
	if (n && e.sections.checklist) {
		let e = n.filter((e) => e.checked).length;
		O("today-count").textContent = n.length ? e + " von " + n.length : "", n.length ? n.forEach((e) => t.append(Vi(e))) : zi(t, "Heute steht nichts an.");
	} else {
		let e = cr(M);
		O("today-count").textContent = e.length ? String(e.length) : "", e.length ? e.forEach((e) => t.append(Bi(e))) : zi(t, "Heute ist nichts fällig.");
	}
	let r = ur(M, P);
	O("sync").hidden = !r.length, O("sync-text").textContent = r.length === 1 ? "1 Änderung noch nicht in Study Hub" : r.length + " Änderungen noch nicht in Study Hub";
}
function Wi() {
	let e = z(), t = O("deadline-list");
	t.replaceChildren();
	let n = (M?.deadlines || []).filter((e) => (E(e) ?? 1) > 0);
	e.sections.exam || (n = n.filter((e) => e.kind !== "exam"));
	let r = M?.nextExam;
	e.sections.exam && r && !n.some((e) => e.kind === "exam" && e.title === r.title && e.date === r.date) && (n = [...n, {
		...r,
		kind: "exam"
	}]), O("open-count").textContent = M ? M.openHomeworkCount + " offen" : "", n.length ? n.slice(0, 4).forEach((e) => t.append(Bi(e))) : zi(t, "Keine weiteren Fristen.");
}
function Gi() {
	let e = fr({
		snapshot: M,
		timer: N,
		pin: z().pillPin
	}), t = O("sh");
	t.dataset.tone = e.tone, t.classList.toggle("stale", Xr());
	let n = O("pill-text").textContent !== e.text;
	return O("pill-text").textContent = e.text, O("pill-side").textContent = e.side, O("pill-short").textContent = e.short, O("pill").title = e.side ? e.text + " · " + e.side : e.text, O("pill").setAttribute("aria-label", "Study Hub: " + O("pill").title), O("handle").setAttribute("aria-label", "Study Hub einblenden: " + O("pill").title), n && e.tone !== "live" && (O("pill").classList.remove("swap"), O("pill").offsetWidth, O("pill").classList.add("swap")), n;
}
function Ki() {
	$r();
	let e = z(), t = M?.startHere, n = t ? E(t) : null, r = n !== null && n < 0;
	O("next-label").textContent = t ? r ? "Überfällig" : t.kind === "exam" ? "Prüfung" : "Als Nächstes" : "Als Nächstes", O("next-label").classList.toggle("overdue", r), O("next-title").textContent = t ? t.title : M ? "Nichts Dringendes" : "Noch keine Daten", O("next-meta").textContent = t ? [t.date ? Jr.format(/* @__PURE__ */ new Date(t.date + "T00:00:00")) : null, ar(n)].filter(Boolean).join(" · ") : M ? "Keine offenen Aufgaben und keine Prüfung in Sicht." : "In Study Hub «Daten kopieren», dann hier Strg+V.";
	let i = lr(M, P), a = M?.checklist, o = i ? i.filter((e) => e.checked).length : a?.done || 0, s = i ? i.length : a?.total || 0, c = s ? Math.round(o / s * 100) : 0;
	O("ring").hidden = !a || !s || !e.sections.checklist, O("ring-value").style.strokeDashoffset = String(94.25 * (1 - c / 100)), O("ring-text").textContent = s ? o + "/" + s : "", O("ring").setAttribute("aria-label", "Checkliste: " + o + " von " + s + " erledigt"), O("live").hidden = !e.sections.focus, O("timer-progress").hidden = !e.sections.focus;
	for (let t of Kn) {
		let n = document.querySelector(".panel [data-section=\"" + t + "\"]");
		n && (n.hidden = !e.sections[t] || !M);
	}
	!e.sections.today && e.sections.checklist && M && (document.querySelector(".panel [data-section=\"today\"]").hidden = !1), Ui(), Wi(), qi(), Ji(), Q();
}
function qi() {
	let e = D(M), t = R(), n, r, i, a = O("timer-toggle"), o = M?.focus?.minutesToday;
	if (e) {
		n = e.remaining, r = !0;
		let t = (e.durationMs || 0) / 1e3;
		i = t ? Math.min(100, (t - n) / t * 100) : 0, O("timer-mode").textContent = e.phase === "work" ? "Läuft in Study Hub" : "Pause in Study Hub", a.dataset.icon = "open", O("timer-toggle-label").textContent = "Timer in Study Hub öffnen", O("timer-reset").hidden = !0;
	} else {
		n = N.remaining, r = N.running;
		let e = t[N.mode];
		i = (e - N.remaining) / e * 100, O("timer-mode").textContent = N.running ? N.mode === "focus" ? "Fokus läuft" : "Pause läuft" : N.mode === "focus" ? N.remaining < e ? "Fokus pausiert" : o ? o + " Min heute" : "Bereit für " + Math.round(e / 60) + " Min" : "Pause, " + Math.round(e / 60) + " Min", a.dataset.icon = N.running ? "pause" : "play", O("timer-toggle-label").textContent = N.running ? "Timer pausieren" : N.remaining < e ? "Fortsetzen" : "Fokus starten", O("timer-reset").hidden = !N.running && N.remaining === e && N.mode === "focus";
	}
	a.title = O("timer-toggle-label").textContent + " (F)", O("focus-task").textContent = e?.task || M?.focus?.task || "", O("timer-display").textContent = sr(n), O("live").classList.toggle("running", r), O("timer-progress").style.setProperty("--value", Math.round(i) + "%"), O("timer-progress").setAttribute("aria-valuenow", String(Math.round(i))), O("sh").style.setProperty("--progress", r ? Math.round(i) + "%" : "0%"), Gi() && B.state === "compact" && Q();
}
function Ji() {
	let e = O("stamp");
	if (!M) {
		e.textContent = "Keine Daten · v3.1.0", e.classList.remove("stale");
		return;
	}
	let t = Date.parse(M.generatedAt), n = Xr(), r = ir(new Date(t)) === ir();
	e.textContent = (n ? "Veraltet · " : "Stand ") + (r ? Yr(M.generatedAt) : Jr.format(new Date(t))), e.title = "Daten von " + new Date(t).toLocaleString("de-CH") + " · Widget v3.1.0", e.classList.toggle("stale", n);
}
function $(e, t = !1) {
	let n = O("status");
	n.textContent = e, n.classList.toggle("error", t), clearTimeout(Rr), Rr = setTimeout(() => {
		n.textContent = "", Q();
	}, 5e3), Q();
}
async function Yi(e = "") {
	let t = j.appUrl + (e ? "#" + e : "");
	if (A) try {
		await h(m.OpenFile, { path: t });
		return;
	} catch (e) {
		console.warn("[StudyHub] open_file failed, trying window.open", e);
	}
	window.open(t, "_blank", "noopener,noreferrer");
}
async function Xi() {
	try {
		await h(m.TriggerWidget, { payload: { id: pn } }), $("Seelen-Einstellungen: Widgets › Study Hub.");
	} catch (e) {
		console.warn("[StudyHub] could not open Seelen settings", e), $("Seelen-Einstellungen bitte selbst öffnen: Widgets › Study Hub.", !0);
	}
}
function Zi() {
	L(gr, {
		mode: N.mode,
		remaining: N.remaining,
		running: N.running,
		endsAt: N.endsAt
	});
}
function Qi() {
	if (N.running && Number.isFinite(N.endsAt)) {
		if (N.remaining = Math.max(0, Math.ceil((N.endsAt - Date.now()) / 1e3)), N.remaining === 0) {
			let e = N.mode, t = e === "focus" ? "break" : "focus";
			N = {
				mode: t,
				remaining: R()[t],
				full: R()[t],
				running: !1,
				endsAt: null
			}, Zi(), qi();
			let n = e === "focus" ? "Runde geschafft. Zeit für eine Pause." : "Pause vorbei. Bereit für die nächste Runde.";
			z().autoPeek ? W(n) : $(n);
		}
		Zi();
	}
	let e = M?.focus;
	e?.status === "running" && e.endsAt && e.endsAt <= Date.now() && Br !== e.endsAt && (Br = e.endsAt, z().autoPeek && W(e.phase === "work" ? "Die Runde in Study Hub ist vorbei." : "Die Pause in Study Hub ist vorbei.")), qi(), !N.running && !D(M) && ea();
}
function $i() {
	Ir ||= setInterval(Qi, 1e3);
}
function ea() {
	clearInterval(Ir), Ir = null;
}
function ta() {
	D(M) ? Yi("/focus") : (N.running ? (N.remaining = Math.max(0, Math.ceil((N.endsAt - Date.now()) / 1e3)), N.running = !1, N.endsAt = null) : (N.remaining <= 0 && (N.remaining = R()[N.mode]), N.running = !0, N.endsAt = Date.now() + N.remaining * 1e3, $i()), Zi(), qi());
}
function na() {
	let e = R();
	N = {
		mode: "focus",
		remaining: e.focus,
		full: e.focus,
		running: !1,
		endsAt: null
	}, Zi(), qi(), Q();
}
function ra(e, t) {
	try {
		return qr(e, t), ia(), !0;
	} catch (e) {
		return W(e instanceof SyntaxError ? nr : e.message, !0), !1;
	}
}
function ia() {
	O("paste-box").hidden || (O("paste-box").hidden = !0, O("paste").focus({ preventScroll: !0 }), Q());
}
document.addEventListener("paste", (e) => {
	let t = e.clipboardData?.getData("text/plain");
	t && (e.preventDefault(), ra(t, "paste"));
}), O("paste").addEventListener("click", async () => {
	try {
		let e = await navigator.clipboard.readText();
		if (e && ra(e, "clipboard")) return;
	} catch {}
	let e = O("paste-box");
	e.hidden = !1, e.value = "", e.focus(), Q();
}), O("paste-box").addEventListener("blur", () => {
	setTimeout(() => {
		document.activeElement !== O("paste-box") && (O("paste-box").hidden = !0, Q());
	}, 0);
}), O("file-label").addEventListener("click", () => {
	F = !0;
}), O("snapshot-file").addEventListener("change", async (e) => {
	F = !1;
	let t = e.target.files?.[0];
	t && ra(await t.text(), "file"), e.target.value = "";
}), O("file-label").addEventListener("keydown", (e) => {
	(e.key === "Enter" || e.key === " ") && (e.preventDefault(), e.stopPropagation(), F = !0, O("snapshot-file").click());
}), O("sync-apply").addEventListener("click", () => {
	let e = ur(M, P);
	e.length && (Yi(dr(e)), $("Study Hub übernimmt die Häkchen. Danach dort «Daten kopieren» und hier Strg+V."));
}), O("open-app").addEventListener("click", () => Yi()), O("timer-toggle").addEventListener("click", ta), O("timer-reset").addEventListener("click", na), O("pin").addEventListener("click", gi), O("dock").addEventListener("click", () => U("dock")), O("move-screen").addEventListener("click", bi), O("seelen-settings").addEventListener("click", Xi);
function aa() {
	clearInterval(Lr), Lr = setInterval(() => {
		let e = Hr();
		A && e && e.generatedAt !== M?.generatedAt && (M = e, Gr()), B.state === "preview" && B.source === "hover" && !K() && U("hover-close"), Ki(), D(M) && $i();
	}, z().refreshMinutes * 6e4);
}
function oa() {
	if (!M || !z().autoPeek) return;
	let e = cr(M);
	if (!e.length) return;
	let t = ir();
	if (I(vr, null) === t) return;
	L(vr, t);
	let n = e.filter((e) => (E(e) ?? 0) < 0).length;
	W(n ? n + " überfällig, " + (e.length - n) + " heute fällig." : e.length + " heute fällig.");
}
var sa = {
	mini: "preview",
	full: "expanded",
	hidden: "docked"
}, ca = [
	"docked",
	"compact",
	"preview",
	"expanded"
];
A || window.addEventListener("message", (e) => {
	if (e.origin !== window.location.origin) return;
	let t = e.data;
	if (t?.type === "studyhub:snapshot") try {
		M = rr(t.snapshot), Kr(), An.includes(t.edge) && (_i = t.edge), t.look && typeof t.look == "object" && ([
			"soft",
			"strong",
			"none"
		].includes(t.look.shadow) && (j.shadow = t.look.shadow), typeof t.look.hoverPeek == "boolean" && (j.hoverPeek = t.look.hoverPeek), Number.isFinite(t.look.collapseMs) && t.look.collapseMs >= 0 && (j.collapseMs = t.look.collapseMs), $r());
		let e = sa[t.state] || t.state || (typeof t.expanded == "boolean" ? t.expanded ? "expanded" : "compact" : null);
		ca.includes(e) && e !== B.state && (B = {
			...B,
			state: e,
			source: e === "compact" || e === "docked" ? null : "user"
		}, ri(), ei = Date.now(), ai()), Ki(), aa(), B.state === "compact" && q(), D(M) && $i();
	} catch (e) {
		$(e.message, !0);
	}
}), window.addEventListener("beforeunload", () => {
	clearInterval(Lr), ea(), ri();
});
var la = {
	3: 3e3,
	5: 5e3,
	10: 1e4,
	30: 3e4,
	never: 0
};
function ua(e) {
	try {
		let t = new URL(String(e["app-url"] || mr));
		j.appUrl = ["https:", "http:"].includes(t.protocol) ? t.href.replace(/\/$/, "") : mr;
	} catch {
		j.appUrl = mr;
	}
	let t = (e, t, n) => t.includes(e) ? e : n, n = Number(e["edge-offset"]), r = Number(e["edge-gap"]), i = JSON.stringify([
		j.edge,
		j.offset,
		j.gap,
		j.monitorMode
	]);
	j.edge = t(e.position, An, "top"), j.offset = Number.isFinite(n) ? Math.min(100, Math.max(0, n)) / 100 : .5, j.gap = Number.isFinite(r) ? r : 12, j.monitorMode = t(e.monitor, ["last", "primary"], "last"), j.collapseMs = la[String(e["collapse-after"])] ?? 3e3, j.hoverPeek = e["hover-preview"] !== !1, j.stayWhileTimer = e["stay-while-timer"] !== !1, j.layer = t(e.layer, [
		"auto",
		"top",
		"desktop"
	], e["always-on-top"] === !0 ? "top" : "auto"), j.dockOnMaximized = e["dock-on-maximized"] === !0, j.shadow = t(e.shadow, [
		"soft",
		"strong",
		"none"
	], "soft"), j.motion = t(e.motion, [
		"system",
		"full",
		"reduced"
	], "system"), $r(), Pi(), B.state === "compact" && q(), i !== JSON.stringify([
		j.edge,
		j.offset,
		j.gap,
		j.monitorMode
	]) && zr && (Z = null, Q());
}
async function da() {
	if (A) try {
		let e = (e) => ua(e.getCurrentWidgetConfig?.() || {});
		e(await It.getAsync()), await It.onChange(e);
	} catch (e) {
		console.warn("[StudyHub] settings unavailable, using defaults", e);
	}
}
async function fa() {
	try {
		J = (await xn.getAsync()).all(), await xn.onChange((e) => {
			J = e.all(), Z = null, B.state !== "compact" && B.state !== "docked" && U("outside"), Q();
		});
	} catch (e) {
		console.warn("[StudyHub] monitors unavailable", e), J = [];
	}
}
function pa() {
	try {
		ee(p.StatePerformanceModeChanged, ({ payload: e }) => {
			Vr = e === "Extreme", $r();
		});
	} catch (e) {
		console.warn("[StudyHub] performance events unavailable", e);
	}
}
function ma() {
	k.window.onMoved(() => {
		X.active && (clearTimeout(X.settle), X.settle = setTimeout(Ci, 350));
	}).catch((e) => console.warn("[StudyHub] move events unavailable", e));
}
async function ha() {
	if (M = Hr(), N = Ur(), N.full = R()[N.mode], P = Wr(), Gr(), ai(), Ki(), (N.running || D(M)) && $i(), aa(), !A) document.documentElement.classList.add("preview");
	else try {
		await da(), await fa(), await k.init({ saveAndRestoreLastRect: !1 }), zr = !0, Z = null, wi = null, Q(), Fi(), Li(), pa(), ma(), Pi(), k.onTrigger(() => {
			U("hotkey"), B.state === "expanded" && mi();
		}), await k.ready(), console.info("[StudyHub] widget ready", pr), q(), oa();
	} catch (e) {
		console.error("[StudyHub] widget start failed", e), W("Widget konnte nicht starten: " + (e?.message || e), !0);
	}
}
ha();
