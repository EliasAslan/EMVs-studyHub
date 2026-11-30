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
async function ee(e, t, n) {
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
var f;
(function(e) {
	e.VirtualDesktopsChanged = "virtual-desktops::changed", e.GlobalFocusChanged = "global-focus-changed", e.GlobalMouseMove = "global-mouse-move", e.SystemMonitorsChanged = "system::monitors-changed", e.SystemLanguagesChanged = "system::languages-changed", e.SystemImeStateChanged = "system::ime-state-changed", e.SystemMonitorsBrightnessChanged = "system::monitors-brightness-changed", e.UserChanged = "user-changed", e.UserFolderChanged = "user::known-folder-changed", e.UserAppWindowsChanged = "user::windows-changed", e.UserAppWindowsPreviewsChanged = "user::windows-previews-changed", e.UserAppWindowsColorsChanged = "user::windows-colors-changed", e.MediaSessions = "media-sessions", e.MediaDevices = "media::devices", e.MediaInputs = "media-inputs", e.MediaOutputs = "media-outputs", e.MediaWaveform = "media::waveform", e.NetworkDefaultLocalIp = "network-default-local-ip", e.NetworkAdapters = "network-adapters", e.NetworkInternetConnection = "network-internet-connection", e.NetworkWlanScanned = "wlan-scanned", e.PowerStatus = "power-status", e.PowerMode = "power-mode", e.BatteriesStatus = "batteries-status", e.ColorsChanged = "colors-changed", e.SystemFontsChanged = "system::fonts-changed", e.WMSetReservation = "wm::set-reservation", e.WMForceRetiling = "wm::force-retiling", e.WMTreeChanged = "wm::tree-changed", e.StateSettingsChanged = "settings-changed", e.StateThemesChanged = "themes", e.StateIconPacksChanged = "icon-packs", e.StatePluginsChanged = "plugins-changed", e.StateWidgetsChanged = "widgets-changed", e.StateWallpapersChanged = "UserResources::wallpapers-changed", e.SystemTrayChanged = "system-tray::changed", e.StatePerformanceModeChanged = "state::performance-mode-changed", e.WidgetTriggered = "widget::triggered", e.RadiosChanged = "radio::changed", e.SystemDisksChanged = "system::disks-changed", e.SystemNetworkChanged = "system::network-changed", e.SystemMemoryChanged = "system::memory-changed", e.SystemCoresChanged = "system::cores-changed", e.BluetoothDevicesChanged = "bluetooth-devices-changed", e.StartMenuItemsChanged = "start-menu::items-changed", e.WegAddItem = "weg::add-item", e.WegItemsChanged = "weg::items-changed", e.TrashBinChanged = "trash-bin::changed", e.SeelenSessionChanged = "session::changed", e.SeelenBackupStatusChanged = "backup::status-changed", e.ClipboardDataChanged = "clipboard::data-changed", e.FocusAssistChanged = "focus-assist::changed", e.NotificationsModeChanged = "notifications::mode-changed", e.Notifications = "notifications", e.PluginEnabled = "plugin::enabled", e.ShortcutsPaused = "shortcuts::paused", e.WidgetDebugInfoChanged = "widget::debug-info-changed";
})(f ||= {});
// node_modules/@seelen-ui/lib/esm/src/handlers/commands.js
var p;
(function(e) {
	e.StateGetVirtualDesktops = "get_virtual_desktops", e.SwitchWorkspace = "switch_workspace", e.CreateWorkspace = "create_workspace", e.CreateWorkspaceRow = "create_workspace_row", e.DestroyWorkspace = "destroy_workspace", e.RenameWorkspace = "rename_workspace", e.MoveWindowToWorkspace = "move_window_to_workspace", e.WallpaperNext = "wallpaper_next", e.WallpaperPrev = "wallpaper_prev", e.WallpaperSaveThumbnail = "wallpaper_save_thumbnail", e.SetAsWallpaper = "set_as_wallpaper", e.LogFromWebview = "log_from_webview", e.OpenFile = "open_file", e.SelectFileOnExplorer = "select_file_on_explorer", e.Run = "run", e.SimulatePerm = "simulate_perm", e.IsDevMode = "is_dev_mode", e.IsAppxPackage = "is_appx_package", e.HasFixedRuntime = "has_fixed_runtime", e.GetFocusedApp = "get_focused_app", e.GetMousePosition = "get_mouse_position", e.GetKeyState = "get_key_state", e.GetUserEnvs = "get_user_envs", e.ShowStartMenu = "show_start_menu", e.GetIcon = "get_icon", e.ShowDesktop = "show_desktop", e.RequestToUserInputShortcut = "request_to_user_input_shortcut", e.CheckForUpdates = "check_for_updates", e.InstallLastAvailableUpdate = "install_last_available_update", e.SystemGetForegroundWindowColor = "get_foreground_window_color", e.SystemGetMonitors = "get_connected_monitors", e.SystemGetColors = "get_system_colors", e.SystemSetAccentColor = "set_system_accent_color", e.SystemGetLanguages = "get_system_languages", e.SystemSetKeyboardLayout = "set_system_keyboard_layout", e.SystemGetImeState = "get_ime_state", e.RegisterAppBar = "register_app_bar", e.UnregisterAppBar = "unregister_app_bar", e.StateGetDefaultSettings = "state_get_default_settings", e.StateGetDefaultMonitorSettings = "state_get_default_monitor_settings", e.StateGetDefaultWallpaperSettings = "state_get_default_wallpaper_settings", e.SetAutoStart = "set_auto_start", e.GetAutoStartStatus = "get_auto_start_status", e.RemoveResource = "remove_resource", e.StateGetThemes = "state_get_themes", e.StateGetWegItems = "state_get_weg_items", e.StateWriteWegItems = "state_write_weg_items", e.StateGetToolbarItems = "state_get_toolbar_items", e.StateWriteToolbarItems = "state_write_toolbar_items", e.StateGetSettings = "state_get_settings", e.StateWriteSettings = "state_write_settings", e.StateGetSettingsByApp = "state_get_settings_by_app", e.StateGetPlugins = "state_get_plugins", e.StateGetWidgets = "state_get_widgets", e.StateGetSystemShortcuts = "state_get_system_shortcuts", e.StateGetIconPacks = "state_get_icon_packs", e.StateGetWallpapers = "state_get_wallpapers", e.StateSetCustomIconPack = "state_add_icon_to_custom_icon_pack", e.StateDeleteCachedIcons = "state_delete_cached_icons", e.RegisterUserCustomAppIcon = "register_user_custom_app_icon", e.DeleteUserCustomAppIcon = "delete_user_custom_app_icon", e.StateRequestWallpaperAddition = "state_request_wallpaper_addition", e.StateGetPerformanceMode = "state_get_performance_mode", e.DebugGetWidgetsStatuses = "debug_get_widgets_statuses", e.DebugOpenDevTools = "debug_open_dev_tools", e.TriggerWidget = "trigger_widget", e.TriggerContextMenu = "trigger_context_menu", e.TriggerDialog = "trigger_dialog", e.SetCurrentWidgetStatus = "set_current_widget_status", e.GetSelfWindowId = "get_self_window_handle", e.SetSelfPosition = "set_self_position", e.SetSelfZOrder = "set_self_z_order", e.WriteFile = "write_data_file", e.ReadFile = "read_data_file", e.GetNativeShellWallpaper = "get_native_shell_wallpaper", e.SetNativeShellWallpaper = "set_native_shell_wallpaper", e.GetUser = "get_user", e.GetUserFolderContent = "get_user_folder_content", e.GetUserAppWindows = "get_user_app_windows", e.GetUserAppWindowsPreviews = "get_user_app_windows_previews", e.GetUserAppWindowsColors = "get_user_app_windows_colors", e.GetMediaDevices = "get_media_devices", e.GetMediaSessions = "get_media_sessions", e.MediaPrev = "media_prev", e.MediaTogglePlayPause = "media_toggle_play_pause", e.MediaNext = "media_next", e.MediaSeek = "media_seek", e.SetVolumeLevel = "set_volume_level", e.MediaToggleMute = "media_toggle_mute", e.MediaSetDefaultDevice = "media_set_default_device", e.GetMediaWaveform = "get_media_waveform", e.GetAllMonitorsBrightness = "get_all_monitors_brightness", e.SetMonitorBrightness = "set_monitor_brightness", e.GetPowerStatus = "get_power_status", e.GetPowerMode = "get_power_mode", e.GetBatteries = "get_batteries", e.LogOut = "log_out", e.Suspend = "suspend", e.Hibernate = "hibernate", e.Restart = "restart", e.Shutdown = "shutdown", e.Lock = "lock", e.WegCloseApp = "weg_close_app", e.WegKillApp = "weg_kill_app", e.WegToggleWindowState = "weg_toggle_window_state", e.WegPinItem = "weg_pin_item", e.WegImportPinnedTaskbarItems = "weg_import_pinned_taskbar_items", e.WmGetRenderTree = "wm_get_render_tree", e.SetAppWindowsPositions = "set_app_windows_positions", e.RequestFocus = "request_focus", e.WmSetStackActiveWindow = "wm_set_stack_active_window", e.WlanScan = "wlan_scan", e.WlanConnect = "wlan_connect", e.WlanDisconnect = "wlan_disconnect", e.WlanForget = "wlan_forget", e.GetNetworkDefaultLocalIp = "get_network_default_local_ip", e.GetNetworkAdapters = "get_network_adapters", e.GetNetworkInternetConnection = "get_network_internet_connection", e.GetSystemTrayIcons = "get_system_tray_icons", e.SendSystemTrayIconAction = "send_system_tray_icon_action", e.GetNotifications = "get_notifications", e.NotificationsClose = "notifications_close", e.NotificationsCloseAll = "notifications_close_all", e.ActivateNotification = "activate_notification", e.GetRadios = "get_radios", e.SetRadioState = "set_radios_state", e.GetSystemDisks = "get_system_disks", e.GetSystemNetwork = "get_system_network", e.GetSystemMemory = "get_system_memory", e.GetSystemCores = "get_system_cores", e.GetBluetoothDevices = "get_bluetooth_devices", e.StartBluetoothScanning = "start_bluetooth_scanning", e.StopBluetoothScanning = "stop_bluetooth_scanning", e.RequestPairBluetoothDevice = "request_pair_bluetooth_device", e.ConfirmBluetoothDevicePairing = "confirm_bluetooth_device_pairing", e.DisconnectBluetoothDevice = "disconnect_bluetooth_device", e.ConnectBluetoothDevice = "connect_bluetooth_device", e.ForgetBluetoothDevice = "forget_bluetooth_device", e.GetStartMenuItems = "get_start_menu_items", e.GetNativeStartMenu = "get_native_start_menu", e.GetTrashBinInfo = "get_trash_bin_info", e.TrashBinEmpty = "trash_bin_empty", e.GetSeelenSession = "get_seelen_session", e.SeelenLogin = "seelen_login", e.SeelenLogout = "seelen_logout", e.GetBackupStatus = "get_backup_status", e.ClipboardGetData = "clipboard_get_data", e.ClipboardDeleteEntry = "clipboard_delete_entry", e.ClipboardClearHistory = "clipboard_clear_history", e.ClipboardSetContent = "clipboard_set_content", e.ClipboardPaste = "clipboard_paste", e.ClipboardPinEntry = "clipboard_pin_entry", e.ClipboardUnpinEntry = "clipboard_unpin_entry", e.GetFonts = "get_fonts", e.GetFocusAssist = "get_focus_assist", e.SetFocusAssist = "set_focus_assist", e.GetNotificationsMode = "get_notifications_mode", e.SetNotificationsMode = "set_notifications_mode";
})(p ||= {});
// node_modules/@seelen-ui/lib/esm/src/handlers/mod.js
function m(...e) {
	let [t, n, r] = e;
	return a(t, n, r);
}
function te(e, t, n) {
	return l(e, t, n);
}
// node_modules/@seelen-ui/lib/esm/src/utils/List.js
var ne = class {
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
async function h(e, t, n) {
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
	Et.value = await m(p.SystemGetMonitors), te(f.SystemMonitorsChanged, ({ payload: e }) => {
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
}, b = class {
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
		return h(this, p.SystemGetColors);
	}
	static onChange(e) {
		return re(e, this, f.ColorsChanged);
	}
	setAsCssVariables() {
		let e = new b("@deprecated/system-colors"), t = new b("@runtime/system-colors");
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
}, x = class {
	inner;
	constructor(e) {
		this.inner = e, Object.assign(this, this.inner);
	}
	static default() {
		return h(this, p.StateGetDefaultSettings);
	}
	static getAsync() {
		return h(this, p.StateGetSettings);
	}
	static onChange(e) {
		return re(e, this, f.StateSettingsChanged);
	}
	static loadCustom(e) {
		return h(this, p.StateGetSettings, { path: e });
	}
	getCurrentWidgetConfig() {
		let e = O.getCurrent(), t = e.id, { monitorId: n, instanceId: r } = e.decoded, i = this.inner.byWidget[t], a = r ? i?.$instances?.[r] : void 0, o = n ? this.inner.monitorsV3[n]?.byWidget[t] : void 0;
		return {
			...e.getDefaultConfig(),
			...i || {},
			...a || {},
			...o || {}
		};
	}
	save() {
		return m(p.StateWriteSettings, { settings: this.inner });
	}
};
// node_modules/@seelen-ui/lib/esm/src/state/theme/theming.js
async function Ft() {
	let e = await x.getAsync(), t = await ln.getAsync();
	await ln.onChange((n) => {
		t = n, t.applyToDocument(e.activeThemes, e.byTheme);
	}), await x.onChange((n) => {
		e = n, t.applyToDocument(e.activeThemes, e.byTheme);
	}), Lt(), Rt(), (await Nt.getAsync()).setAsCssVariables(), await Nt.onChange((e) => e.setAsCssVariables()), t.applyToDocument(e.activeThemes, e.byTheme);
}
var It = "\nhtml[data-animations-off] *,\nhtml[data-animations-off] *::before,\nhtml[data-animations-off] *::after {\n  animation-duration: 0.001ms !important;\n  animation-iteration-count: 1 !important;\n  animation-delay: 0s !important;\n\n  transition-duration: 0.001ms !important;\n  transition-delay: 0s !important;\n\n  scroll-behavior: auto !important;\n}";
function Lt() {
	let e = new b("@static/performance");
	e.addStyle(It), e.applyToDocument();
}
function Rt() {
	zt(), setInterval(zt, 6e4);
}
function zt() {
	let e = /* @__PURE__ */ new Date(), t = navigator.language, n = e.getHours(), r = e.getMinutes(), i = new Intl.DateTimeFormat(t, { weekday: "long" }).format(e), a = new Intl.DateTimeFormat(t, { month: "long" }).format(e), o = e.getDate(), s = e.getMonth() + 1, c = e.getFullYear(), l = new b("@runtime/date-variables");
	l.addVariable("--date-hour", String(n)), l.addVariable("--date-minute", String(r)), l.addVariable("--date-day-name", i), l.addVariable("--date-month-name", a), l.addVariable("--date-day", String(o)), l.addVariable("--date-month", String(s)), l.addVariable("--date-year", String(c)), l.applyToDocument();
}
// node_modules/@seelen-ui/lib/esm/src/state/widget/performance.js
async function Bt() {
	Vt(await m(p.StateGetPerformanceMode)), te(f.StatePerformanceModeChanged, (e) => {
		Vt(e.payload);
	});
}
function Vt(e) {
	let t = document.documentElement;
	e === Ze.Extreme ? t.setAttribute("data-animations-off", "") : t.removeAttribute("data-animations-off");
}
// node_modules/@tauri-apps/api/dpi.js
var Ht = class {
	constructor(...e) {
		this.type = "Logical", e.length === 1 ? "Logical" in e[0] ? (this.width = e[0].Logical.width, this.height = e[0].Logical.height) : (this.width = e[0].width, this.height = e[0].height) : (this.width = e[0], this.height = e[1]);
	}
	toPhysical(e) {
		return new S(this.width * e, this.height * e);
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
	constructor(...e) {
		this.type = "Physical", e.length === 1 ? "Physical" in e[0] ? (this.width = e[0].Physical.width, this.height = e[0].Physical.height) : (this.width = e[0].width, this.height = e[0].height) : (this.width = e[0], this.height = e[1]);
	}
	toLogical(e) {
		return new Ht(this.width / e, this.height / e);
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
	constructor(e) {
		this.size = e;
	}
	toLogical(e) {
		return this.size instanceof Ht ? this.size : this.size.toLogical(e);
	}
	toPhysical(e) {
		return this.size instanceof S ? this.size : this.size.toPhysical(e);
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
}, Ut = class {
	constructor(...e) {
		this.type = "Logical", e.length === 1 ? "Logical" in e[0] ? (this.x = e[0].Logical.x, this.y = e[0].Logical.y) : (this.x = e[0].x, this.y = e[0].y) : (this.x = e[0], this.y = e[1]);
	}
	toPhysical(e) {
		return new w(this.x * e, this.y * e);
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
	constructor(...e) {
		this.type = "Physical", e.length === 1 ? "Physical" in e[0] ? (this.x = e[0].Physical.x, this.y = e[0].Physical.y) : (this.x = e[0].x, this.y = e[0].y) : (this.x = e[0], this.y = e[1]);
	}
	toLogical(e) {
		return new Ut(this.x / e, this.y / e);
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
	constructor(e) {
		this.position = e;
	}
	toLogical(e) {
		return this.position instanceof Ut ? this.position : this.position.toLogical(e);
	}
	toPhysical(e) {
		return this.position instanceof w ? this.position : this.position.toPhysical(e);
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
}, Wt = class e extends o {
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
function Gt(e) {
	return e == null ? null : typeof e == "string" ? e : e instanceof Wt ? e.rid : e;
}
// node_modules/@tauri-apps/api/window.js
var Kt;
(function(e) {
	e[e.Critical = 1] = "Critical", e[e.Informational = 2] = "Informational";
})(Kt ||= {});
var qt = class {
	constructor(e) {
		this._preventDefault = !1, this.event = e.event, this.id = e.id;
	}
	preventDefault() {
		this._preventDefault = !0;
	}
	isPreventDefault() {
		return this._preventDefault;
	}
}, Jt;
(function(e) {
	e.None = "none", e.Normal = "normal", e.Indeterminate = "indeterminate", e.Paused = "paused", e.Error = "error";
})(Jt ||= {});
function Yt() {
	return new E(window.__TAURI_INTERNALS__.metadata.currentWindow.label, { skip: !0 });
}
async function Xt() {
	return a("plugin:window|get_all_windows").then((e) => e.map((e) => new E(e, { skip: !0 })));
}
var Zt = ["tauri://created", "tauri://error"], E = class {
	constructor(e, t = {}) {
		this.label = e, this.listeners = Object.create(null), t?.skip || a("plugin:window|create", { options: {
			...t,
			parent: typeof t.parent == "string" ? t.parent : t.parent?.label,
			label: e
		} }).then(async () => this.emit("tauri://created")).catch(async (e) => this.emit("tauri://error", e));
	}
	static async getByLabel(e) {
		return (await Xt()).find((t) => t.label === e) ?? null;
	}
	static getCurrent() {
		return Yt();
	}
	static async getAll() {
		return Xt();
	}
	static async getFocusedWindow() {
		for (let e of await Xt()) if (await e.isFocused()) return e;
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
		if (Zt.includes(e)) for (let n of this.listeners[e] || []) n({
			event: e,
			id: -1,
			payload: t
		});
		else return d(e, t);
	}
	async emitTo(e, t, n) {
		if (Zt.includes(t)) for (let e of this.listeners[t] || []) e({
			event: t,
			id: -1,
			payload: n
		});
		else return ee(e, t, n);
	}
	_handleTauriEvent(e, t) {
		return Zt.includes(e) ? (e in this.listeners ? this.listeners[e].push(t) : this.listeners[e] = [t], !0) : !1;
	}
	async scaleFactor() {
		return a("plugin:window|scale_factor", { label: this.label });
	}
	async innerPosition() {
		return a("plugin:window|inner_position", { label: this.label }).then((e) => new w(e));
	}
	async outerPosition() {
		return a("plugin:window|outer_position", { label: this.label }).then((e) => new w(e));
	}
	async innerSize() {
		return a("plugin:window|inner_size", { label: this.label }).then((e) => new S(e));
	}
	async outerSize() {
		return a("plugin:window|outer_size", { label: this.label }).then((e) => new S(e));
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
		return e && (t = e === Kt.Critical ? { type: "Critical" } : { type: "Informational" }), a("plugin:window|request_user_attention", {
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
			value: e instanceof C ? e : new C(e)
		});
	}
	async setMinSize(e) {
		return a("plugin:window|set_min_size", {
			label: this.label,
			value: e instanceof C ? e : e ? new C(e) : null
		});
	}
	async setMaxSize(e) {
		return a("plugin:window|set_max_size", {
			label: this.label,
			value: e instanceof C ? e : e ? new C(e) : null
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
			value: e instanceof T ? e : new T(e)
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
			value: Gt(e)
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
			value: e instanceof T ? e : new T(e)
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
			value: e ? Gt(e) : void 0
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
			t.payload = new S(t.payload), e(t);
		});
	}
	async onMoved(e) {
		return this.listen(s.WINDOW_MOVED, (t) => {
			t.payload = new w(t.payload), e(t);
		});
	}
	async onCloseRequested(e) {
		return this.listen(s.WINDOW_CLOSE_REQUESTED, async (t) => {
			let n = new qt(t);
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
					position: new w(t.payload.position)
				}
			});
		}), n = await this.listen(s.DRAG_OVER, (t) => {
			e({
				...t,
				payload: {
					type: "over",
					position: new w(t.payload.position)
				}
			});
		}), r = await this.listen(s.DRAG_DROP, (t) => {
			e({
				...t,
				payload: {
					type: "drop",
					paths: t.payload.paths,
					position: new w(t.payload.position)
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
			t.payload.size = new S(t.payload.size), e(t);
		});
	}
	async onThemeChanged(e) {
		return this.listen(s.WINDOW_THEME_CHANGED, e);
	}
}, Qt;
(function(e) {
	e.Disabled = "disabled", e.Throttle = "throttle", e.Suspend = "suspend";
})(Qt ||= {});
var $t;
(function(e) {
	e.Default = "default", e.FluentOverlay = "fluentOverlay";
})($t ||= {});
var en;
(function(e) {
	e.AppearanceBased = "appearanceBased", e.Light = "light", e.Dark = "dark", e.MediumLight = "mediumLight", e.UltraDark = "ultraDark", e.Titlebar = "titlebar", e.Selection = "selection", e.Menu = "menu", e.Popover = "popover", e.Sidebar = "sidebar", e.HeaderView = "headerView", e.Sheet = "sheet", e.WindowBackground = "windowBackground", e.HudWindow = "hudWindow", e.FullScreenUI = "fullScreenUI", e.Tooltip = "tooltip", e.ContentBackground = "contentBackground", e.UnderWindowBackground = "underWindowBackground", e.UnderPageBackground = "underPageBackground", e.LiquidGlassRegular = "liquidGlassRegular", e.LiquidGlassClear = "liquidGlassClear", e.Mica = "mica", e.Blur = "blur", e.Acrylic = "acrylic", e.Tabbed = "tabbed", e.TabbedDark = "tabbedDark", e.TabbedLight = "tabbedLight";
})(en ||= {});
var tn;
(function(e) {
	e.FollowsWindowActiveState = "followsWindowActiveState", e.Active = "active", e.Inactive = "inactive";
})(tn ||= {});
// node_modules/@tauri-apps/api/webview.js
function D() {
	return new an(Yt(), window.__TAURI_INTERNALS__.metadata.currentWebview.label, { skip: !0 });
}
async function nn() {
	return a("plugin:webview|get_all_webviews").then((e) => e.map((e) => new an(new E(e.windowLabel, { skip: !0 }), e.label, { skip: !0 })));
}
var rn = ["tauri://created", "tauri://error"], an = class {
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
		return (await nn()).find((t) => t.label === e) ?? null;
	}
	static getCurrent() {
		return D();
	}
	static async getAll() {
		return nn();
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
		if (rn.includes(e)) for (let n of this.listeners[e] || []) n({
			event: e,
			id: -1,
			payload: t
		});
		else return d(e, t);
	}
	async emitTo(e, t, n) {
		if (rn.includes(t)) for (let e of this.listeners[t] || []) e({
			event: t,
			id: -1,
			payload: n
		});
		else return ee(e, t, n);
	}
	_handleTauriEvent(e, t) {
		return rn.includes(e) ? (e in this.listeners ? this.listeners[e].push(t) : this.listeners[e] = [t], !0) : !1;
	}
	async position() {
		return a("plugin:webview|webview_position", { label: this.label }).then((e) => new w(e));
	}
	async size() {
		return a("plugin:webview|webview_size", { label: this.label }).then((e) => new S(e));
	}
	async close() {
		return a("plugin:webview|webview_close", { label: this.label });
	}
	async setSize(e) {
		return a("plugin:webview|set_webview_size", {
			label: this.label,
			value: e instanceof C ? e : new C(e)
		});
	}
	async setPosition(e) {
		return a("plugin:webview|set_webview_position", {
			label: this.label,
			value: e instanceof T ? e : new T(e)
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
					position: new w(t.payload.position)
				}
			});
		}), n = await this.listen(s.DRAG_OVER, (t) => {
			e({
				...t,
				payload: {
					type: "over",
					position: new w(t.payload.position)
				}
			});
		}), r = await this.listen(s.DRAG_DROP, (t) => {
			e({
				...t,
				payload: {
					type: "drop",
					paths: t.payload.paths,
					position: new w(t.payload.position)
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
}, O = class e {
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
		this.def = e, this.webview = D(), this.window = Yt();
		let [t, n] = sn(), r = new URLSearchParams(n), i = Object.freeze(Object.fromEntries(r));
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
		for (let t of this.def.settings) Object.assign(e, cn(t));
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
		te(f.GlobalFocusChanged, ({ payload: n }) => {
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
			switch (this.runtimeState.initialized = !0, this.runtimeState.hwnd = await m(p.GetSelfWindowId), this.destroyOnHide = e.closeOnHide ?? this.def.lazy, e.normalizeDevicePixelRatio && await this.normalizeDevicePixelRatio(), await Dt(), await y.runExclusive(async (e) => {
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
			(e.useThemes ?? !0) && await Ft(), e.disableCssAnimations ?? !0 ? await Bt() : console.trace("Animations won't be disabled because widget configuration");
		}
	}
	async ready(e = {}) {
		let { show: t = !this.def.lazy } = e;
		if (!this.runtimeState.initialized) throw Error("Widget was not initialized before ready");
		this.runtimeState.ready ? console.warn("Widget is already ready") : (this.runtimeState.ready = !0, await this.autoSizer?.execute(), t && !await this.window.isVisible() && await this.show(), await m(p.SetCurrentWidgetStatus, { status: Ye.Ready }));
	}
	onTrigger(e) {
		this.webview.listen(f.WidgetTriggered, ({ payload: t }) => {
			e(t);
		});
	}
	async __unsafe_setPosition(e, t) {
		await m(p.SetSelfPosition, { rect: {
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
		on.cancel(), await this.window.show();
	}
	async focus() {
		this.runtimeState.firstFocus && (await D().setFocus(), this.runtimeState.firstFocus = !1), await m(p.RequestFocus, { hwnd: this.runtimeState.hwnd }).catch(() => {});
	}
	hide() {
		this.window.hide(), this.destroyOnHide && on();
	}
}, on = Ct(() => {
	O.self.window.close();
}, 3e4);
function sn() {
	let e = D().label, [t, n] = new TextDecoder().decode(_t(e)).split("?");
	if (!t) throw Error("Missing widget id on webview label");
	return [t, n];
}
function cn(e) {
	let t = {};
	if ("group" in e) for (let n of e.group.items) Object.assign(t, cn(n));
	else {
		let n = e;
		"key" in n && "defaultValue" in n && (t[n.key] = n.defaultValue);
	}
	return t;
}
// node_modules/@seelen-ui/lib/esm/src/state/theme/mod.js
var ln = class extends ne {
	static getAsync() {
		return h(this, p.StateGetThemes);
	}
	static onChange(e) {
		return re(e, this, f.StateThemesChanged);
	}
	applyToDocument(e, t) {
		let n = [];
		for (let t of this.asArray()) e.includes(t.id) && n.push(new un(t));
		n.sort((t, n) => e.indexOf(t.id) - e.indexOf(n.id)), pn();
		for (let e of n) e.applyToDocument(t[e.id]);
	}
}, un = class {
	constructor(e) {
		Object.assign(this, e);
	}
	forEachVariableDefinition(e) {
		fn(this.settings, e);
	}
	applyToDocument(e = {}) {
		let t = O.self.id, n = "";
		this.forEachVariableDefinition((e) => {
			dn(e.name) && (n += `
        @property ${e.name} {
          syntax: "${e.syntax}";
          inherits: true;
          initial-value: ${e.initialValue}${"initialValueUnit" in e ? e.initialValueUnit : ""};
        }
      `);
		});
		let r = "theme-" + this.id.toLowerCase().replaceAll("@", "").replaceAll(/[^a-zA-Z0-9\-\_]/g, "_");
		n += `@layer ${r}-shared {\n${this.sharedStyles}\n}\n`;
		let i = Object.entries(e).filter(([e, t]) => dn(e)).map(([e, t]) => `${e}: ${t || ""};`).join("\n");
		n += `@layer ${r} {\n:root {${i}}\n${this.styles[t] ?? ""}\n}\n`, this.removeFromDocument();
		let a = document.createElement("style");
		a.id = this.id, a.textContent = n, a.setAttribute("data-source", "theme"), document.head.appendChild(a);
	}
	removeFromDocument() {
		document.getElementById(this.id)?.remove();
	}
};
function dn(e) {
	return /^--[\w\d-]*$/.test(e);
}
function fn(e, t) {
	for (let n of e) "group" in n ? fn(n.group.items, t) : t(n);
}
function pn() {
	let e = document.querySelectorAll("style[data-source=\"theme\"]");
	for (let t of e) t instanceof HTMLStyleElement && t.remove();
}
// node_modules/@tauri-apps/api/app.js
var mn;
(function(e) {
	e.Nsis = "nsis", e.Msi = "msi", e.Deb = "deb", e.Rpm = "rpm", e.AppImage = "appimage", e.App = "app";
})(mn ||= {});
// node_modules/@tauri-apps/api/menu/base.js
var hn;
(function(e) {
	e.Add = "Add", e.Advanced = "Advanced", e.Bluetooth = "Bluetooth", e.Bookmarks = "Bookmarks", e.Caution = "Caution", e.ColorPanel = "ColorPanel", e.ColumnView = "ColumnView", e.Computer = "Computer", e.EnterFullScreen = "EnterFullScreen", e.Everyone = "Everyone", e.ExitFullScreen = "ExitFullScreen", e.FlowView = "FlowView", e.Folder = "Folder", e.FolderBurnable = "FolderBurnable", e.FolderSmart = "FolderSmart", e.FollowLinkFreestanding = "FollowLinkFreestanding", e.FontPanel = "FontPanel", e.GoLeft = "GoLeft", e.GoRight = "GoRight", e.Home = "Home", e.IChatTheater = "IChatTheater", e.IconView = "IconView", e.Info = "Info", e.InvalidDataFreestanding = "InvalidDataFreestanding", e.LeftFacingTriangle = "LeftFacingTriangle", e.ListView = "ListView", e.LockLocked = "LockLocked", e.LockUnlocked = "LockUnlocked", e.MenuMixedState = "MenuMixedState", e.MenuOnState = "MenuOnState", e.MobileMe = "MobileMe", e.MultipleDocuments = "MultipleDocuments", e.Network = "Network", e.Path = "Path", e.PreferencesGeneral = "PreferencesGeneral", e.QuickLook = "QuickLook", e.RefreshFreestanding = "RefreshFreestanding", e.Refresh = "Refresh", e.Remove = "Remove", e.RevealFreestanding = "RevealFreestanding", e.RightFacingTriangle = "RightFacingTriangle", e.Share = "Share", e.Slideshow = "Slideshow", e.SmartBadge = "SmartBadge", e.StatusAvailable = "StatusAvailable", e.StatusNone = "StatusNone", e.StatusPartiallyAvailable = "StatusPartiallyAvailable", e.StatusUnavailable = "StatusUnavailable", e.StopProgressFreestanding = "StopProgressFreestanding", e.StopProgress = "StopProgress", e.TrashEmpty = "TrashEmpty", e.TrashFull = "TrashFull", e.User = "User", e.UserAccounts = "UserAccounts", e.UserGroup = "UserGroup", e.UserGuest = "UserGuest";
})(hn ||= {});
// node_modules/@tauri-apps/api/path.js
var gn;
(function(e) {
	e[e.Audio = 1] = "Audio", e[e.Cache = 2] = "Cache", e[e.Config = 3] = "Config", e[e.Data = 4] = "Data", e[e.LocalData = 5] = "LocalData", e[e.Document = 6] = "Document", e[e.Download = 7] = "Download", e[e.Picture = 8] = "Picture", e[e.Public = 9] = "Public", e[e.Video = 10] = "Video", e[e.Resource = 11] = "Resource", e[e.Temp = 12] = "Temp", e[e.AppConfig = 13] = "AppConfig", e[e.AppData = 14] = "AppData", e[e.AppLocalData = 15] = "AppLocalData", e[e.AppCache = 16] = "AppCache", e[e.AppLog = 17] = "AppLog", e[e.Desktop = 18] = "Desktop", e[e.Executable = 19] = "Executable", e[e.Font = 20] = "Font", e[e.Home = 21] = "Home", e[e.Runtime = 22] = "Runtime", e[e.Template = 23] = "Template";
})(gn ||= {});
// node_modules/@tauri-apps/api/webviewWindow.js
function _n() {
	return new yn(D().label, { skip: !0 });
}
async function vn() {
	return a("plugin:window|get_all_windows").then((e) => e.map((e) => new yn(e, { skip: !0 })));
}
var yn = class e {
	constructor(e, t = {}) {
		this.label = e, this.listeners = Object.create(null), t?.skip || a("plugin:webview|create_webview_window", { options: {
			...t,
			parent: typeof t.parent == "string" ? t.parent : t.parent?.label,
			label: e
		} }).then(async () => this.emit("tauri://created")).catch(async (e) => this.emit("tauri://error", e));
	}
	static async getByLabel(t) {
		let n = (await vn()).find((e) => e.label === t) ?? null;
		return n ? new e(n.label, { skip: !0 }) : null;
	}
	static getCurrent() {
		return _n();
	}
	static async getAll() {
		return vn();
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
bn(yn, [E, an]);
function bn(e, t) {
	(Array.isArray(t) ? t : [t]).forEach((t) => {
		Object.getOwnPropertyNames(t.prototype).forEach((n) => {
			typeof e.prototype == "object" && e.prototype && n in e.prototype || Object.defineProperty(e.prototype, n, Object.getOwnPropertyDescriptor(t.prototype, n) ?? Object.create(null));
		});
	});
}
// index.js
var xn = "2.0.0", k = (e) => document.getElementById(e), A = "https://em-vs-study-hub.vercel.app", Sn = "studyhub-seelen-snapshot-v1", Cn = "studyhub-seelen-timer-v1", wn = "studyhub-seelen-ui-state-v2", Tn = "studyhub-seelen-announced-v1", j = {
	focus: 1500,
	break: 300
}, En = [
	"today",
	"deadlines",
	"checklist",
	"focus",
	"exam"
], M = {
	sections: {
		today: !0,
		deadlines: !0,
		checklist: !0,
		focus: !0,
		exam: !0
	},
	accent: "#6366f1",
	refreshMinutes: 1,
	staleHours: 24,
	hoverPeek: !0,
	autoPeek: !0
}, Dn = 360, On = 220, kn = 450, An = 6e3, N = null;
try {
	N = O.self;
} catch {
	N = null;
}
var P = !!N, jn = A, F = null, I = Hn(), Mn = null, Nn = null, Pn = null, Fn = !1, In = 0, Ln = null, L = !1, Rn = null;
function zn(e, t) {
	try {
		let n = localStorage.getItem(e);
		return n ? JSON.parse(n) : t;
	} catch {
		return t;
	}
}
function Bn(e, t) {
	try {
		localStorage.setItem(e, JSON.stringify(t));
	} catch (t) {
		console.warn("[StudyHub] could not save", e, t);
	}
}
function Vn() {
	try {
		let e = zn(Sn, null);
		return e ? qn(e) : null;
	} catch {
		return null;
	}
}
function Hn() {
	let e = {
		mode: "focus",
		remaining: j.focus,
		running: !1,
		endsAt: null
	}, t = zn(Cn, null);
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
			remaining: j[r],
			running: !1,
			endsAt: null
		};
	}
	let r = j[t.mode], i = Number.isFinite(t.remaining) ? Math.min(r, Math.max(0, Math.floor(t.remaining))) : r;
	return {
		mode: t.mode,
		remaining: i,
		running: !1,
		endsAt: null
	};
}
var Un = (e, t = 120) => typeof e == "string" ? e.slice(0, t) : "", R = (e) => Number.isFinite(e) ? e : null;
function Wn(e) {
	return !e || typeof e != "object" ? null : {
		kind: e.kind === "exam" ? "exam" : "homework",
		title: Un(e.title) || "Ohne Titel",
		date: /^\d{4}-\d{2}-\d{2}$/.test(e.date || "") ? e.date : null,
		days: R(e.days),
		overdue: e.overdue === !0
	};
}
function Gn(e) {
	let t = e && typeof e == "object" ? e : {}, n = {};
	for (let e of En) n[e] = typeof t.sections?.[e] == "boolean" ? t.sections[e] : M.sections[e];
	return {
		sections: n,
		accent: /^#[0-9a-f]{6}$/i.test(t.accent || "") ? t.accent : M.accent,
		refreshMinutes: [
			1,
			5,
			15
		].includes(t.refreshMinutes) ? t.refreshMinutes : M.refreshMinutes,
		staleHours: [
			6,
			12,
			24,
			48
		].includes(t.staleHours) ? t.staleHours : M.staleHours,
		hoverPeek: typeof t.hoverPeek == "boolean" ? t.hoverPeek : M.hoverPeek,
		autoPeek: typeof t.autoPeek == "boolean" ? t.autoPeek : M.autoPeek
	};
}
function Kn(e) {
	return !e || typeof e != "object" ? null : {
		phase: e.phase === "work" ? "work" : e.phase ? "break" : null,
		status: [
			"running",
			"paused",
			"workDone",
			"breakDone"
		].includes(e.status) ? e.status : "idle",
		endsAt: R(e.endsAt),
		remainingMs: R(e.remainingMs),
		durationMs: R(e.durationMs),
		minutesToday: Math.max(0, Math.round(R(e.minutesToday) || 0)),
		task: Un(e.task) || null
	};
}
function qn(e) {
	let t = Date.parse(e?.generatedAt);
	if (!e || e.version !== 1 || !Number.isFinite(t) || !Array.isArray(e.deadlines) || !Number.isFinite(e.openHomeworkCount)) throw Error("Das sind keine Study-Hub-Daten. In Study Hub auf «Daten kopieren» klicken.");
	let n = e.checklist && typeof e.checklist == "object" ? {
		done: Math.max(0, Math.floor(R(e.checklist.done) || 0)),
		total: Math.max(0, Math.floor(R(e.checklist.total) || 0))
	} : null;
	return {
		version: 1,
		generatedAt: new Date(t).toISOString(),
		startHere: Wn(e.startHere),
		nextExam: Wn(e.nextExam),
		openHomeworkCount: Math.max(0, Math.floor(e.openHomeworkCount)),
		deadlines: e.deadlines.slice(0, 3).map(Wn).filter(Boolean),
		today: Array.isArray(e.today) ? e.today.slice(0, 5).map(Wn).filter(Boolean) : null,
		checklist: n,
		focus: Kn(e.focus),
		display: Gn(e.display)
	};
}
function Jn(e, t) {
	let n = qn(typeof e == "string" ? JSON.parse(e) : e);
	return F = n, Rn = null, Bn(Sn, n), br(), Ar(), X() && $(), t && q("Daten übernommen (Stand " + Zn(n.generatedAt) + ")."), n;
}
var Yn = new Intl.DateTimeFormat("de-CH", {
	weekday: "short",
	day: "numeric",
	month: "short"
});
function Xn(e = /* @__PURE__ */ new Date()) {
	let t = (e) => String(e).padStart(2, "0");
	return e.getFullYear() + "-" + t(e.getMonth() + 1) + "-" + t(e.getDate());
}
function z(e) {
	if (e?.date) {
		let [t, n, r] = e.date.split("-").map(Number), i = new Date(t, n - 1, r), [a, o, s] = Xn().split("-").map(Number);
		return Math.round((i - new Date(a, o - 1, s)) / 864e5);
	}
	return e?.days ?? null;
}
function B(e) {
	return e == null ? "ohne Datum" : e < -1 ? Math.abs(e) + " Tage überfällig" : e === -1 ? "seit gestern" : e === 0 ? "heute" : e === 1 ? "morgen" : "in " + e + " Tagen";
}
function Zn(e) {
	return new Date(e).toLocaleTimeString("de-CH", {
		hour: "2-digit",
		minute: "2-digit"
	});
}
function Qn(e) {
	let t = Math.max(0, Math.floor(e));
	return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
}
var V = [
	"compact",
	"mini",
	"full"
], H = {
	state: "compact",
	source: null,
	pinned: !1
}, U = {
	hoverOpen: 0,
	hoverClose: 0,
	announce: 0
}, $n = !1, er = 0;
function tr() {
	let e = zn(wn, null);
	H.pinned = e?.pinned === !0, H.state = H.pinned && e?.state === "full" ? "full" : "compact", H.source = H.state === "full" ? "user" : null;
}
function nr() {
	P && Bn(wn, {
		pinned: H.pinned,
		state: H.state === "full" ? "full" : "compact"
	});
}
function W(e) {
	clearTimeout(U[e]), U[e] = 0;
}
function rr() {
	for (let e of Object.keys(U)) W(e);
}
function G(e, t = "user") {
	if (!V.includes(e)) return;
	rr();
	let n = H.state;
	H.state = e, H.source = e === "compact" ? null : t, n === e ? K() : (K(), nr(), J());
}
function K() {
	let e = k("sh");
	e.dataset.state = H.state, e.dataset.source = H.source || "", e.classList.toggle("pinned", H.pinned);
	let t = V.indexOf(H.state);
	k("peek").inert = t < 1, k("panel").inert = t < 2, k("peek").setAttribute("aria-hidden", String(t < 1)), k("panel").setAttribute("aria-hidden", String(t < 2)), k("pill").setAttribute("aria-expanded", String(t > 0)), k("pin").setAttribute("aria-pressed", String(H.pinned)), k("pin").querySelector("span").textContent = H.pinned ? "Angeheftet" : "Anheften";
	let n = document.activeElement;
	n && n !== document.body && (k("peek").inert && k("peek").contains(n) || k("panel").inert && k("panel").contains(n)) && k("pill").focus({ preventScroll: !0 });
}
function ir(e) {
	G(V[Math.max(0, Math.min(2, V.indexOf(H.state) + e))], "user");
}
function ar() {
	return H.state !== "compact" && (G("compact"), !0);
}
function or() {
	H.state === "full" && H.pinned || H.state !== "compact" && G("compact");
}
function q(e, t = !1) {
	e && Q(e, t), H.state === "compact" && (G("mini", "announce"), U.announce = setTimeout(() => {
		H.state === "mini" && H.source === "announce" && !sr() && G("compact");
	}, An));
}
function sr() {
	try {
		return k("island").matches(":hover");
	} catch {
		return !1;
	}
}
k("island").addEventListener("pointerenter", (e) => {
	e.pointerType !== "touch" && (W("hoverClose"), H.state === "mini" && H.source === "announce" ? (W("announce"), H.source = "hover", K()) : H.state === "compact" && !$n && Y().hoverPeek && (W("hoverOpen"), U.hoverOpen = setTimeout(() => {
		H.state === "compact" && sr() && G("mini", "hover");
	}, On)));
}), k("island").addEventListener("pointerleave", () => {
	$n = !1, W("hoverOpen"), H.state === "mini" && (H.source === "hover" || H.source === "announce") && (W("hoverClose"), U.hoverClose = setTimeout(() => {
		H.state === "mini" && H.source !== "user" && G("compact");
	}, kn));
}), k("pill").addEventListener("click", () => {
	H.state === "full" ? (G("compact"), $n = !0) : G("full", "user");
}), k("peek").addEventListener("click", (e) => {
	H.state !== "mini" || e.target.closest("button, a, label, textarea, input") || G("full", "user");
}), document.addEventListener("pointerdown", (e) => {
	k("island").contains(e.target) || or();
}), window.addEventListener("blur", () => {
	L || ($n = !1, or());
}), window.addEventListener("focus", () => {
	setTimeout(() => {
		L = !1;
	}, 300);
});
var cr = {
	f: () => Er(),
	o: () => Sr(),
	p: () => lr()
};
document.addEventListener("keydown", (e) => {
	let t = e.target.closest?.("textarea, input");
	if (e.key === "Escape") {
		if (t && e.target.id === "paste-box") {
			kr(), e.preventDefault();
			return;
		}
		ar() && e.preventDefault();
		return;
	}
	if (t || e.altKey || e.ctrlKey || e.metaKey) return;
	if (e.key === "ArrowDown" || e.key === "ArrowUp") {
		if (e.target !== k("pill")) return;
		e.preventDefault(), ir(e.key === "ArrowDown" ? 1 : -1);
		return;
	}
	let n = cr[e.key.toLowerCase()];
	n && !e.repeat && (e.preventDefault(), n());
});
function lr() {
	H.pinned = !H.pinned, H.pinned && H.state !== "full" ? G("full", "user") : (K(), nr()), Q(H.pinned ? "Angeheftet: bleibt offen, bis du es schliesst." : "Nicht mehr angeheftet.");
}
function ur(e) {
	return Math.ceil(e.scrollHeight);
}
function J() {
	let e = V.indexOf(H.state), t = e >= 1 ? ur(k("peek")) : 0, n = e >= 2 ? ur(k("panel")) : 0;
	k("peek").style.height = t + "px", k("panel").style.height = n + "px";
	let r = k("pill").offsetHeight || 44;
	dr(Math.ceil(r + t + n + 16 + 2));
}
function dr(e) {
	let t = ++er;
	clearTimeout(Ln), e >= In ? fr(e) : Ln = setTimeout(() => {
		t === er && fr(e);
	}, pr() ? 0 : 380);
}
function fr(e) {
	e !== In && (In = e, !P && window.parent !== window ? window.parent.postMessage({
		type: "studyhub:height",
		height: e
	}, window.location.origin) : P && Fn && N.window.setSize(new Ht(Dn, e)).catch((e) => console.warn("[StudyHub] resize failed", e)));
}
function pr() {
	try {
		return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	} catch {
		return !1;
	}
}
function Y() {
	return F?.display || Gn(null);
}
function mr() {
	document.documentElement.style.setProperty("--accent", Y().accent);
}
function hr(e, t, n) {
	if (e.replaceChildren(), !t.length) {
		let t = document.createElement("li");
		t.className = "empty", t.textContent = n, e.append(t);
	} else for (let n of t) {
		let t = z(n), r = document.createElement("li"), i = document.createElement("span");
		i.className = "row-dot" + (n.kind === "exam" ? " exam" : "") + (t !== null && t < 0 ? " overdue" : "");
		let a = document.createElement("span");
		a.className = "row-title", a.textContent = n.title, a.title = n.title;
		let o = document.createElement("span");
		o.className = "row-due" + (t !== null && t < 0 ? " overdue" : ""), o.textContent = B(t), r.append(i, a, o), e.append(r);
	}
}
function X() {
	let e = F?.focus;
	if (!e || e.status !== "running" || !e.endsAt) return null;
	let t = Math.ceil((e.endsAt - Date.now()) / 1e3);
	return t > 0 ? {
		...e,
		remaining: t
	} : null;
}
function gr() {
	return F ? (Date.now() - Date.parse(F.generatedAt)) / 36e5 >= Y().staleHours : !1;
}
function _r() {
	return F?.today ?? (F?.deadlines || []).filter((e) => e.kind === "homework" && (z(e) ?? 1) <= 0);
}
function vr() {
	let e = X();
	if (e || I.running) {
		let t = e ? e.remaining : I.remaining, n = e ? e.phase !== "work" : I.mode === "break", r = e?.task || F?.focus?.task;
		return {
			tone: "live",
			text: n ? "Pause" : r || "Fokus läuft",
			side: Qn(t)
		};
	}
	if (!F) return {
		tone: "muted",
		text: "Study Hub",
		side: "Strg+V"
	};
	let t = _r(), n = t.filter((e) => (z(e) ?? 0) < 0);
	if (n.length) return {
		tone: "warn",
		text: n.length > 1 ? n.length + " überfällig" : n[0].title,
		side: n.length > 1 ? "" : "überfällig"
	};
	if (t.length) return {
		tone: "soon",
		text: t.length > 1 ? t.length + " heute fällig" : t[0].title,
		side: t.length > 1 ? "" : "heute"
	};
	let r = F.nextExam ? z(F.nextExam) : null;
	if (r !== null && r >= 0 && r <= 3) return {
		tone: "soon",
		text: F.nextExam.title,
		side: r === 0 ? "Prüfung heute" : "Prüfung " + B(r)
	};
	let i = F.startHere;
	return i ? {
		tone: "calm",
		text: i.title,
		side: B(z(i))
	} : {
		tone: "done",
		text: "Alles erledigt",
		side: ""
	};
}
function yr() {
	let e = vr(), t = k("sh");
	t.dataset.tone = e.tone, t.classList.toggle("stale", gr()), k("pill-text").textContent = e.text, k("pill-side").textContent = e.side, k("pill").title = e.side ? e.text + " · " + e.side : e.text;
}
function br() {
	mr();
	let e = Y(), t = F?.startHere, n = t ? z(t) : null, r = n !== null && n < 0;
	k("next-label").textContent = t ? r ? "Überfällig" : t.kind === "exam" ? "Prüfung" : "Als Nächstes" : "Als Nächstes", k("next-label").classList.toggle("overdue", r), k("next-title").textContent = t ? t.title : F ? "Nichts Dringendes" : "Noch keine Daten", k("next-meta").textContent = t ? [t.date ? Yn.format(/* @__PURE__ */ new Date(t.date + "T00:00:00")) : null, B(n)].filter(Boolean).join(" · ") : F ? "Keine offenen Aufgaben und keine Prüfung in Sicht." : "In Study Hub «Daten kopieren», dann hier Strg+V.";
	let i = F?.checklist, a = i && i.total ? Math.round(i.done / i.total * 100) : 0;
	k("ring").hidden = !i || !e.sections.checklist, k("ring-value").style.strokeDashoffset = String(94.25 * (1 - a / 100)), k("ring-text").textContent = i ? i.done + "/" + i.total : "", k("ring").setAttribute("aria-label", i ? "Checkliste: " + i.done + " von " + i.total + " erledigt" : "Checkliste"), k("live").hidden = !e.sections.focus, k("timer-progress").hidden = !e.sections.focus;
	for (let t of En) {
		let n = document.querySelector(".panel [data-section=\"" + t + "\"]");
		n && (n.hidden = !e.sections[t] || !F);
	}
	let o = _r(), s = o.filter((e) => !(t && e.title === t.title && e.date === t.date));
	k("today-count").textContent = o.length ? String(o.length) : "", hr(k("today-list"), s, o.length ? "Nur die Aufgabe oben." : "Heute ist nichts fällig.");
	let c = (F?.deadlines || []).filter((e) => (z(e) ?? 1) > 0);
	k("open-count").textContent = F ? F.openHomeworkCount + " offen" : "", hr(k("deadline-list"), c, "Keine weiteren Fristen."), k("checklist-count").textContent = i ? i.done + " von " + i.total : "–", k("checklist-meter").style.setProperty("--value", a + "%"), k("checklist-meter").setAttribute("aria-valuenow", String(a)), i || (document.querySelector(".panel [data-section=\"checklist\"]").hidden = !0);
	let l = F?.nextExam;
	k("exam-when").textContent = l ? B(z(l)) : "–", k("exam-name").textContent = l ? l.title : "Keine geplant", k("exam-name").title = l ? l.title : "";
	let u = F?.focus?.minutesToday;
	k("focus-today").textContent = u ? u + " Min" : "–";
	let d = document.querySelector(".duo");
	d.hidden = [...d.children].every((e) => e.hidden), Z(), xr(), J();
}
function Z() {
	let e = X(), t, n, r, i = k("timer-toggle");
	if (e) {
		t = e.remaining, n = !0;
		let a = (e.durationMs || 0) / 1e3;
		r = a ? Math.min(100, (a - t) / a * 100) : 0, k("timer-mode").textContent = e.phase === "work" ? "Läuft in Study Hub" : "Pause in Study Hub", i.dataset.icon = "open", k("timer-toggle-label").textContent = "Timer in Study Hub öffnen", k("timer-reset").hidden = !0;
	} else {
		t = I.remaining, n = I.running;
		let e = j[I.mode];
		r = (e - I.remaining) / e * 100, k("timer-mode").textContent = I.running ? I.mode === "focus" ? "Fokus läuft" : "Pause läuft" : I.mode === "focus" ? I.remaining < e ? "Fokus pausiert" : "Bereit für 25 Min" : "Pause, 5 Min", i.dataset.icon = I.running ? "pause" : "play", k("timer-toggle-label").textContent = I.running ? "Timer pausieren" : "Fokus starten", k("timer-reset").hidden = !1;
	}
	i.title = k("timer-toggle-label").textContent + " (F)", k("focus-task").textContent = e?.task || F?.focus?.task || "", k("timer-display").textContent = Qn(t), k("live").classList.toggle("running", n), k("timer-progress").style.setProperty("--value", Math.round(r) + "%"), k("timer-progress").setAttribute("aria-valuenow", String(Math.round(r))), yr();
}
function xr() {
	let e = k("stamp");
	if (!F) {
		e.textContent = "Keine Daten · v2.0.0", e.classList.remove("stale");
		return;
	}
	let t = Date.parse(F.generatedAt), n = gr(), r = Xn(new Date(t)) === Xn();
	e.textContent = (n ? "Veraltet · " : "Stand ") + (r ? Zn(F.generatedAt) : Yn.format(new Date(t))), e.title = "Daten von " + new Date(t).toLocaleString("de-CH") + " · Widget v2.0.0", e.classList.toggle("stale", n);
}
function Q(e, t = !1) {
	let n = k("status");
	n.textContent = e, n.classList.toggle("error", t), clearTimeout(Pn), Pn = setTimeout(() => {
		n.textContent = "", J();
	}, 5e3), J();
}
async function Sr(e = "") {
	let t = jn + (e ? "#" + e : "");
	if (P) try {
		await m(p.OpenFile, { path: t });
		return;
	} catch (e) {
		console.warn("[StudyHub] open_file failed, trying window.open", e);
	}
	window.open(t, "_blank", "noopener,noreferrer");
}
function Cr() {
	Bn(Cn, I);
}
function wr() {
	if (I.running && Number.isFinite(I.endsAt)) {
		if (I.remaining = Math.max(0, Math.ceil((I.endsAt - Date.now()) / 1e3)), I.remaining === 0) {
			let e = I.mode, t = e === "focus" ? "break" : "focus";
			I = {
				mode: t,
				remaining: j[t],
				running: !1,
				endsAt: null
			}, Cr(), Z(), Y().autoPeek ? q(e === "focus" ? "Runde geschafft. Zeit für eine Pause." : "Pause vorbei. Bereit für die nächste Runde.") : Q(e === "focus" ? "Runde geschafft." : "Pause vorbei.");
		}
		Cr();
	}
	let e = F?.focus;
	e?.status === "running" && e.endsAt && e.endsAt <= Date.now() && Rn !== e.endsAt && (Rn = e.endsAt, Y().autoPeek && q(e.phase === "work" ? "Die Runde in Study Hub ist vorbei." : "Die Pause in Study Hub ist vorbei.")), Z(), !I.running && !X() && Tr();
}
function $() {
	Mn ||= setInterval(wr, 1e3);
}
function Tr() {
	clearInterval(Mn), Mn = null;
}
function Er() {
	X() ? Sr("/focus") : (I.running ? (I.remaining = Math.max(0, Math.ceil((I.endsAt - Date.now()) / 1e3)), I.running = !1, I.endsAt = null) : (I.remaining <= 0 && (I.remaining = j[I.mode]), I.running = !0, I.endsAt = Date.now() + I.remaining * 1e3, $()), Cr(), Z());
}
function Dr() {
	I = {
		mode: "focus",
		remaining: j.focus,
		running: !1,
		endsAt: null
	}, Cr(), Z();
}
function Or(e, t) {
	try {
		return Jn(e, t), kr(), !0;
	} catch (e) {
		return q(e instanceof SyntaxError ? "Das sind keine Study-Hub-Daten. In Study Hub auf «Daten kopieren» klicken." : e.message, !0), !1;
	}
}
function kr() {
	k("paste-box").hidden || (k("paste-box").hidden = !0, k("paste").focus({ preventScroll: !0 }), J());
}
document.addEventListener("paste", (e) => {
	let t = e.clipboardData?.getData("text/plain");
	t && (e.preventDefault(), Or(t, "paste"));
}), k("paste").addEventListener("click", async () => {
	try {
		let e = await navigator.clipboard.readText();
		if (e && Or(e, "clipboard")) return;
	} catch {}
	let e = k("paste-box");
	e.hidden = !1, e.value = "", e.focus(), J();
}), k("paste-box").addEventListener("blur", () => {
	setTimeout(() => {
		document.activeElement !== k("paste-box") && (k("paste-box").hidden = !0, J());
	}, 0);
}), k("file-label").addEventListener("click", () => {
	L = !0;
}), k("snapshot-file").addEventListener("change", async (e) => {
	L = !1;
	let t = e.target.files?.[0];
	t && Or(await t.text(), "file"), e.target.value = "";
}), k("file-label").addEventListener("keydown", (e) => {
	(e.key === "Enter" || e.key === " ") && (e.preventDefault(), e.stopPropagation(), L = !0, k("snapshot-file").click());
}), k("open-app").addEventListener("click", () => Sr()), k("timer-toggle").addEventListener("click", Er), k("timer-reset").addEventListener("click", Dr), k("pin").addEventListener("click", lr);
function Ar() {
	clearInterval(Nn), Nn = setInterval(() => {
		let e = Vn();
		P && e && e.generatedAt !== F?.generatedAt && (F = e), H.state === "mini" && H.source === "hover" && !sr() && G("compact"), br(), X() && $();
	}, Y().refreshMinutes * 6e4);
}
function jr() {
	if (!F || !Y().autoPeek) return;
	let e = _r();
	if (!e.length) return;
	let t = Xn();
	if (zn(Tn, null) === t) return;
	Bn(Tn, t);
	let n = e.filter((e) => (z(e) ?? 0) < 0).length;
	q(n ? n + " überfällig, " + (e.length - n) + " heute fällig." : e.length + " heute fällig.");
}
P || window.addEventListener("message", (e) => {
	if (e.origin !== window.location.origin) return;
	let t = e.data;
	if (t?.type === "studyhub:snapshot") try {
		F = qn(t.snapshot);
		let e = V.includes(t.state) ? t.state : typeof t.expanded == "boolean" ? t.expanded ? "full" : "compact" : null;
		e && e !== H.state && G(e, "user"), br(), Ar(), X() && $();
	} catch (e) {
		Q(e.message, !0);
	}
}), window.addEventListener("beforeunload", () => {
	clearInterval(Nn), Tr(), rr();
});
async function Mr() {
	if (P) try {
		let e = (e) => {
			let t = e.getCurrentWidgetConfig?.() || {};
			try {
				let e = new URL(String(t["app-url"] || A));
				jn = ["https:", "http:"].includes(e.protocol) ? e.href.replace(/\/$/, "") : A;
			} catch {
				jn = A;
			}
			Pr(t["always-on-top"] === !0);
		};
		e(await x.getAsync()), await x.onChange(e);
	} catch (e) {
		console.warn("[StudyHub] settings unavailable, using defaults", e);
	}
}
var Nr = null;
async function Pr(e) {
	if (P && Nr !== e) {
		Nr = e;
		try {
			await N.window.setAlwaysOnTop(e);
		} catch (t) {
			console.warn("[StudyHub] always on top not available", t), e && Q("«Immer im Vordergrund» erlaubt diese Seelen-Version nicht.", !0);
		}
	}
}
async function Fr() {
	if (tr(), F = Vn(), K(), br(), (I.running || X()) && $(), Ar(), !P) document.documentElement.classList.add("preview");
	else try {
		await Mr(), await N.init({ saveAndRestoreLastRect: !0 }), Fn = !0, In = 0, J(), await N.ready(), console.info("[StudyHub] widget ready", xn), jr();
	} catch (e) {
		console.error("[StudyHub] widget start failed", e), q("Widget konnte nicht starten: " + (e?.message || e), !0);
	}
}
Fr();
