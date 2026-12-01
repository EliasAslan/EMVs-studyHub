import { describe, expect, it } from 'vitest';
import { FOREGROUND_START, readForeground, wantsOnTop } from '../desktop/Seelen-StudyHub/src/foreground.js';
import { frameFor, placementAfterDrag } from '../desktop/Seelen-StudyHub/src/placement.js';
import { LINK_SILENCE_MS, linkSilent, reconnectDelay, shouldReconnect } from '../desktop/Seelen-StudyHub/src/link.js';
import { BRIDGE_HEARTBEAT_MS, bridgeMode, bridgeStatus, isAuthError, safeTargetOrigin } from '../src/bridge/logic.js';

const OWN = 777;
const ctx = { ownHwnd: OWN, monitorId: 'A' };
const app = (hwnd, extra = {}) => ({ hwnd, ownerHwnd: 0, monitor: 'A', isMaximized: false, isFullscreened: false, title: 'x', ...extra });

describe('foreground: fullscreen, maximise and clicks outside', () => {
  it('steps back for a fullscreen app on its own screen and comes back after', () => {
    let fg = readForeground(FOREGROUND_START, app(1, { isFullscreened: true }), ctx);
    expect(fg).toMatchObject({ fullscreenHere: true, enteredFullscreen: true, switched: true });
    expect(wantsOnTop('auto', fg.fullscreenHere)).toBe(false);
    // the same video keeps sending events (title, progress): no second "entered"
    fg = readForeground(fg, app(1, { isFullscreened: true, title: 'y' }), ctx);
    expect(fg).toMatchObject({ fullscreenHere: true, enteredFullscreen: false, switched: false });
    // leaving fullscreen in the same window (Esc in a browser)
    fg = readForeground(fg, app(1), ctx);
    expect(fg.fullscreenHere).toBe(false);
    expect(wantsOnTop('auto', fg.fullscreenHere)).toBe(true);
  });

  it('ignores fullscreen on another screen and keeps stepping back while the user works there', () => {
    let fg = readForeground(FOREGROUND_START, app(1, { monitor: 'B', isFullscreened: true }), ctx);
    expect(fg.fullscreenHere).toBe(false);
    fg = readForeground(fg, app(2, { isFullscreened: true }), ctx);
    expect(fg.fullscreenHere).toBe(true);
    // the user clicks a window on the other screen: the video still covers this one
    fg = readForeground(fg, app(3, { monitor: 'B' }), ctx);
    expect(fg).toMatchObject({ fullscreenHere: true, switched: true });
    // back on this screen, a normal window takes focus: the video is gone
    fg = readForeground(fg, app(4), ctx);
    expect(fg.fullscreenHere).toBe(false);
  });

  it('assumes the same screen when the monitor is unknown', () => {
    expect(readForeground(FOREGROUND_START, app(1, { monitor: '', isFullscreened: true }), ctx).fullscreenHere).toBe(true);
    expect(readForeground(FOREGROUND_START, app(1, { monitor: 'B', isFullscreened: true }), { ownHwnd: OWN }).fullscreenHere).toBe(true);
  });

  it('treats its own window as neither outside nor fullscreen', () => {
    const before = readForeground(FOREGROUND_START, app(1, { isFullscreened: true }), ctx);
    const own = readForeground(before, app(OWN), ctx);
    expect(own).toMatchObject({ own: true, fullscreenHere: true });
    const child = readForeground(before, app(55, { ownerHwnd: OWN }), ctx);
    expect(child.own).toBe(true);
    // after the widget had focus, the same app as before counts as a switch again
    expect(readForeground(own, app(1, { isFullscreened: true }), ctx).switched).toBe(true);
  });

  it('counts only a real change of window as a click outside', () => {
    let fg = readForeground(FOREGROUND_START, app(1), ctx);
    expect(fg.switched).toBe(true);
    for (let i = 0; i < 5; i++) {
      fg = readForeground(fg, app(1, { title: 'song ' + i }), ctx);
      expect(fg.switched).toBe(false);
    }
    expect(readForeground(fg, app(2), ctx).switched).toBe(true);
  });

  it('reports a maximised window once, not on every title update', () => {
    let fg = readForeground(FOREGROUND_START, app(1, { isMaximized: true }), ctx);
    expect(fg.maximizedHere).toBe(true);
    fg = readForeground(fg, app(1, { isMaximized: true, title: 'new' }), ctx);
    expect(fg.maximizedHere).toBe(false);
    fg = readForeground(fg, app(1), ctx); // restored
    expect(readForeground(fg, app(1, { isMaximized: true }), ctx).maximizedHere).toBe(true); // maximised again
    expect(readForeground(FOREGROUND_START, app(1, { isMaximized: true, monitor: 'B' }), ctx).maximizedHere).toBe(false);
  });

  it('survives junk payloads', () => {
    expect(readForeground(null, null, ctx)).toMatchObject({ fullscreenHere: false, switched: false, own: false });
    expect(readForeground(FOREGROUND_START, 'nope', {})).toMatchObject({ switched: false });
  });

  it('applies the layer setting', () => {
    expect(wantsOnTop('top', true)).toBe(true);
    expect(wantsOnTop('desktop', false)).toBe(false);
    expect(wantsOnTop('auto', false)).toBe(true);
    expect(wantsOnTop('auto', true)).toBe(false);
    expect(wantsOnTop('???', false)).toBe(true);
  });
});

describe('free position after a drag that started open', () => {
  const primary = { id: 'A', isPrimary: true, scaleFactor: 1, rect: { left: 0, top: 0, right: 1920, bottom: 1080 } };
  const hidpi = { id: 'B', isPrimary: false, scaleFactor: 1.5, rect: { left: 1920, top: 0, right: 1920 + 2880, bottom: 1620 } };
  const monitors = [primary, hidpi];
  const compactL = { width: 232, height: 80 };
  const openL = { width: 372, height: 480 };

  for (const anchorY of [0.2, 0.8]) {
    it(`keeps the pill where it was dropped (opens ${anchorY > 0.55 ? 'up' : 'down'})`, () => {
      const p = { edge: 'free', anchorX: 0.4, anchorY };
      // the open window, moved as it is (the drag does not wait for it to shrink)
      const open = frameFor(p, primary, openL, compactL);
      const next = placementAfterDrag(p, monitors, { x: open.left, y: open.top }, openL, compactL);
      expect(next.anchorX).toBeCloseTo(0.4, 3);
      expect(next.anchorY).toBeCloseTo(anchorY, 3);
      // the old maths (window centre) drifted by half the panel
      const old = placementAfterDrag(p, monitors, { x: open.left, y: open.top }, openL);
      expect(Math.abs(old.anchorY - anchorY)).toBeGreaterThan(0.1);
    });
  }

  it('round-trips on a 150 % screen in physical px', () => {
    const p = { edge: 'free', monitorId: 'B', anchorX: 0.25, anchorY: 0.3 };
    const px = (s) => ({ width: Math.round(s.width * 1.5), height: Math.round(s.height * 1.5) });
    const open = frameFor(p, hidpi, openL, compactL);
    expect(open.right - open.left).toBe(px(openL).width);
    const next = placementAfterDrag(p, monitors, { x: open.left, y: open.top }, px(openL), px(compactL));
    expect(next.monitorId).toBe('B');
    expect(next.anchorX).toBeCloseTo(0.25, 3);
    expect(next.anchorY).toBeCloseTo(0.3, 3);
  });

  it('lands a pill on a 150 % screen exactly where it was dropped', () => {
    // dropped with its top-left at (2400, 300) on the 150 % screen, as a pill
    const next = placementAfterDrag({ edge: 'free', anchorY: 0.2 }, monitors, { x: 2400, y: 300 }, { width: 348, height: 120 });
    const again = frameFor(next, hidpi, compactL, compactL);
    expect(again.left).toBe(2400);
    expect(again.top).toBe(300);
  });
});

describe('live link: reconnect and watchdog', () => {
  it('backs off from 15 s to at most 5 min', () => {
    expect(reconnectDelay(0)).toBe(15_000);
    expect(reconnectDelay(1)).toBe(30_000);
    expect(reconnectDelay(2)).toBe(60_000);
    expect(reconnectDelay(10)).toBe(300_000);
    expect(reconnectDelay(1e9)).toBe(300_000);
    expect(reconnectDelay(-3)).toBe(15_000);
    expect(reconnectDelay(NaN)).toBe(15_000);
  });

  it('notices a link that went quiet, but not one that never spoke', () => {
    expect(linkSilent({ lastHeardAt: 0, now: 1e12 })).toBe(false);
    expect(linkSilent({ lastHeardAt: 1000, now: 1000 + LINK_SILENCE_MS })).toBe(false);
    expect(linkSilent({ lastHeardAt: 1000, now: 1001 + LINK_SILENCE_MS })).toBe(true);
    // the bridge's heartbeat leaves room for two missed beats
    expect(LINK_SILENCE_MS).toBeGreaterThanOrEqual(BRIDGE_HEARTBEAT_MS * 2.5);
  });

  it('retries only after a failure, never over a sign-in or consent step', () => {
    expect(shouldReconnect('error')).toBe(true);
    expect(shouldReconnect('offline')).toBe(true);
    for (const s of ['ready', 'needs-login', 'needs-consent', 'connecting', 'off']) expect(shouldReconnect(s)).toBe(false);
  });
});

describe('bridge: session and origin rules', () => {
  it('reports a lapsed session in Seelen as needs-login, not as stale live data', () => {
    const seelen = { sameOrigin: false, cloudConfigured: true };
    expect(bridgeMode({ ...seelen, hasSession: true, hasLocalData: true })).toBe('cloud');
    expect(bridgeMode({ ...seelen, hasSession: false, hasLocalData: true })).toBeNull();
    expect(bridgeStatus({ originAllowed: true, mode: null })).toBe('needs-login');
  });

  it('still uses this browser\'s data next to the app, or without a cloud', () => {
    expect(bridgeMode({ sameOrigin: true, cloudConfigured: true, hasSession: false, hasLocalData: true })).toBe('local');
    expect(bridgeMode({ sameOrigin: false, cloudConfigured: false, hasSession: false, hasLocalData: true })).toBe('local');
    expect(bridgeMode({ sameOrigin: true, cloudConfigured: true, hasSession: false, hasLocalData: false })).toBeNull();
  });

  it('asks for consent before anything else', () => {
    expect(bridgeStatus({ originAllowed: false, mode: 'cloud' })).toBe('needs-consent');
    expect(bridgeStatus({ originAllowed: true, mode: 'cloud' })).toBe('ready');
  });

  it('only targets real origins', () => {
    expect(safeTargetOrigin('http://tauri.localhost')).toBe('http://tauri.localhost');
    expect(safeTargetOrigin('https://em-vs-study-hub.vercel.app')).toBe('https://em-vs-study-hub.vercel.app');
    expect(safeTargetOrigin('null')).toBe('');
    expect(safeTargetOrigin('')).toBe('');
    expect(safeTargetOrigin('https://a.example/path')).toBe('');
    expect(safeTargetOrigin('tauri://localhost')).toBe('');
    expect(safeTargetOrigin(undefined)).toBe('');
  });

  it('recognises an expired or refused session', () => {
    expect(isAuthError({ status: 401 })).toBe(true);
    expect(isAuthError({ code: 'PGRST301', message: 'JWT expired' })).toBe(true);
    expect(isAuthError({ message: 'Bitte melde dich zuerst bei Neon an.' })).toBe(true);
    expect(isAuthError({ message: 'Failed to fetch' })).toBe(false);
    expect(isAuthError({ status: 500 })).toBe(false);
    expect(isAuthError(null)).toBe(false);
  });
});
