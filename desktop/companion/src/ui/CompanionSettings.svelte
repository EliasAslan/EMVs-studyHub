<script>
  /**
   * Companion settings in categories: Verhalten, Position, Aussehen,
   * Animation, Inhalt, then account, data and version. The simple choices
   * come first; sizes, colours and the outline sit under "Mehr".
   */
  import { onMount } from 'svelte';
  import { invoke } from '../native.js';
  import {
    POSITIONS,
    STYLES,
    THEMES,
    ACCENTS,
    ANIMATIONS,
    IDLE_CHOICES,
    HOVER_DELAYS,
    SIZE_PRESETS,
    IDLE_SIZE,
    THEME_BACKGROUND,
    OFFSET_LIMIT,
    PREFS_DEFAULTS,
    CONTENT_DEFAULTS,
    idleSize,
    isNewerVersion,
  } from '../logic.js';

  export let prefs;
  export let updatePrefs;
  export let info = {};
  export let cloudState = {};
  export let linked = false;
  export let syncNow = () => {};
  export let onSignOut = () => {};
  export let onPlace = () => {};
  /** Quits through the companion, which saves first. */
  export let onQuit = () => invoke('app_quit');

  const RELEASES = 'https://api.github.com/repos/EliasAslan/StudyHub/releases?per_page=20';
  const DOWNLOAD_PAGE = 'https://em-vs-study-hub.vercel.app/#/desktop';
  const CATEGORIES = [
    { id: 'behaviour', label: 'Verhalten' },
    { id: 'position', label: 'Position' },
    { id: 'look', label: 'Aussehen' },
    { id: 'motion', label: 'Animation' },
    { id: 'content', label: 'Inhalt' },
    { id: 'more', label: 'Konto & App' },
  ];
  const HOVER_LABELS = { quick: 'Sofort', normal: 'Normal', deliberate: 'Bewusst' };
  const SIZE_LABELS = { small: 'Klein', medium: 'Mittel', large: 'Gross' };
  const CONTENT_LABELS = {
    notch: [
      ['notchProgress', 'Fortschritt einer laufenden Runde'],
      ['notchDot', 'Punkt, wenn etwas ansteht'],
    ],
    pill: [
      ['pillTimer', 'Laufender Timer'],
      ['pillSession', 'Geplante Lernzeit'],
      ['pillLesson', 'Aktuelle Lektion'],
      ['pillNext', 'Nächste Aufgabe oder Prüfung'],
    ],
    expanded: [
      ['expandedNext', 'Als Nächstes'],
      ['expandedDay', 'Tagesablauf'],
      ['expandedDue', 'Fällig in drei Tagen'],
      ['expandedCapture', 'Schnell erfassen'],
    ],
  };
  const MOTION_NOTES = {
    minimal: 'Schnell und zurückhaltend, kaum Bewegung.',
    sleek: 'Ruhig und fliessend, ohne Nachschwingen.',
    expressive: 'Etwas mehr Bewegung, die Form federt leicht nach.',
  };

  let category = 'behaviour';
  let autostart = false;
  let autostartBusy = false;
  let location = '';
  let monitors = [];
  let advanced = false;
  let update = { state: 'idle', version: '', url: '' };

  onMount(async () => {
    autostart = await invoke('autostart_get').catch(() => false);
    location = await invoke('store_location').catch(() => '');
    monitors = await invoke('monitors_list').catch(() => []);
  });

  $: size = idleSize(prefs);
  $: range = IDLE_SIZE[prefs.style];
  $: presetId = Object.entries(SIZE_PRESETS[prefs.style]).find(([, v]) => v.width === size.width && v.height === size.height)?.[0] || null;
  $: previewBg = prefs.background || THEME_BACKGROUND[prefs.theme];
  $: previewAccent = ACCENTS.find((a) => a.id === prefs.accent)?.swatch || 'var(--accent)';
  $: outlineDefault = prefs.theme === 'light' ? 'rgb(0 0 0 / 0.16)' : 'rgb(255 255 255 / 0.2)';
  $: previewOutline = prefs.outline ? `0 0 0 ${prefs.outlineWidth}px ${prefs.outlineColor || outlineDefault}` : 'none';
  $: previewInk = prefs.theme === 'light' ? '#1c1c1e' : '#f5f5f7';
  $: motion = ANIMATIONS[prefs.animation] || ANIMATIONS.sleek;
  $: justify = prefs.position === 'left' ? 'flex-start' : prefs.position === 'right' ? 'flex-end' : 'center';

  /** "\\.\DISPLAY1" → "DISPLAY1" */
  const displayName = (name) => String(name).replace(/^\\\\\.\\/, '');

  async function toggleAutostart() {
    autostartBusy = true;
    try {
      await invoke('autostart_set', { enabled: !autostart });
      autostart = await invoke('autostart_get');
    } catch {
      /* keeps the old value */
    } finally {
      autostartBusy = false;
    }
  }

  function set(patch) {
    updatePrefs(patch);
    if (['position', 'offset', 'monitor', 'style', 'size'].some((key) => key in patch)) onPlace();
  }

  /** Each look has its own sizes: switching starts from the new look's default. */
  function setStyle(style) {
    set({ style, size: null });
  }

  function setContent(key, value) {
    set({ content: { ...prefs.content, [key]: value } });
  }

  function resetLook() {
    set({
      style: PREFS_DEFAULTS.style,
      size: null,
      theme: PREFS_DEFAULTS.theme,
      background: null,
      accent: PREFS_DEFAULTS.accent,
      outline: false,
      outlineColor: null,
      outlineWidth: 1,
    });
  }

  async function checkUpdates() {
    update = { state: 'checking', version: '', url: '' };
    try {
      if (info.updater) {
        const version = await invoke('update_check');
        update = version ? { state: 'ready', version, url: '' } : { state: 'current', version: '', url: '' };
        return;
      }
      const response = await fetch(RELEASES, { headers: { Accept: 'application/vnd.github+json' } });
      if (!response.ok) throw new Error(String(response.status));
      const releases = await response.json();
      const latest = releases.find((r) => !r.draft && !r.prerelease && String(r.tag_name).startsWith('companion-v'));
      if (latest && isNewerVersion(latest.tag_name, info.version)) {
        update = { state: 'download', version: latest.tag_name.replace('companion-v', ''), url: latest.html_url };
      } else update = { state: 'current', version: '', url: '' };
    } catch {
      update = { state: 'error', version: '', url: '' };
    }
  }

  async function install() {
    update = { ...update, state: 'installing' };
    try {
      await invoke('update_install');
    } catch {
      update = { ...update, state: 'error' };
    }
  }
</script>

<div class="settings">
  <nav class="cats" aria-label="Kategorien">
    {#each CATEGORIES as c (c.id)}
      <button type="button" class:on={category === c.id} aria-current={category === c.id ? 'page' : undefined} on:click={() => (category = c.id)}>{c.label}</button>
    {/each}
  </nav>

  <div class="page">
    {#if category === 'look' || category === 'position' || category === 'motion'}
      <figure class="preview" data-theme={prefs.theme}>
        <div
          class="screen"
          class:island={prefs.style === 'island'}
          style:--pv-bg={previewBg}
          style:--pv-accent={previewAccent}
          style:--pv-outline={previewOutline}
          style:--pv-ink={previewInk}
          style:--pv-dur={`${motion.ms}ms`}
          style:--pv-ease={motion.ease}
          aria-label="Vorschau"
          role="img"
        >
          <div class="track" style:justify-content={justify} style:padding-left={prefs.position === 'left' ? '10px' : '0'} style:padding-right={prefs.position === 'right' ? '44px' : '0'}>
            <span class="pv-group">
              <span class="pv-notch" style:width={`${Math.round(size.width / 2)}px`} style:height={`${Math.max(3, Math.round(size.height / 2))}px`}></span>
              <span class="pv-pill"><i></i>18:40 · Mathematik</span>
            </span>
          </div>
        </div>
        <figcaption>Halbe Grösse. Mit der Maus darüber zeigt sich die Kurzansicht.</figcaption>
      </figure>
    {/if}

    {#if category === 'behaviour'}
      <section>
        <h3>Ausblenden nach</h3>
        <div class="seg" role="group" aria-label="Ausblenden nach">
          {#each IDLE_CHOICES as s (s)}
            <button type="button" class:on={prefs.idleSeconds === s} aria-pressed={prefs.idleSeconds === s} on:click={() => set({ idleSeconds: s })}>{s} s</button>
          {/each}
        </div>
        <p class="note">So lange wartet die Kurzansicht, nachdem die Maus sie verlassen hat; die geöffnete Ansicht wartet zweieinhalbmal so lange. Solange du tippst, Text markierst oder ein Menü offen ist, bleibt sie stehen.</p>
      </section>
      <section>
        <h3>Öffnen beim Darüberfahren</h3>
        <div class="seg" role="group" aria-label="Öffnen beim Darüberfahren">
          {#each Object.keys(HOVER_DELAYS) as h (h)}
            <button type="button" class:on={prefs.hoverDelay === h} aria-pressed={prefs.hoverDelay === h} on:click={() => set({ hoverDelay: h })}>{HOVER_LABELS[h]}</button>
          {/each}
        </div>
        <p class="note">Die Maus muss kurz auf der Notch ruhen. Wer nur vorbeifährt oder ein Fenster darüber zieht, öffnet nichts.</p>
      </section>
      <section>
        <h3>Windows</h3>
        <label class="row switch"><span>Mit Windows starten</span><input type="checkbox" checked={autostart} disabled={autostartBusy} on:change={toggleAutostart} /></label>
        <label class="row switch"><span>Kurz zeigen, wenn eine Runde endet oder etwas ansteht</span><input type="checkbox" checked={prefs.peek} on:change={(e) => set({ peek: e.currentTarget.checked })} /></label>
        <label class="row switch"><span>Benachrichtigung am Ende einer Runde</span><input type="checkbox" checked={prefs.notifyTimer} on:change={(e) => set({ notifyTimer: e.currentTarget.checked })} /></label>
        <label class="row switch"><span>Vor Lernzeiten und am Vorabend einer Prüfung</span><input type="checkbox" checked={prefs.notifySessions} on:change={(e) => set({ notifySessions: e.currentTarget.checked })} /></label>
        <p class="note">Bei Vollbild-Apps tritt die Notch zur Seite. Öffnen, ausblenden und beenden auch über das Symbol im Infobereich der Taskleiste.</p>
      </section>
    {:else if category === 'position'}
      <section>
        <h3>Am oberen Rand</h3>
        <div class="seg" role="group" aria-label="Position">
          {#each POSITIONS as p (p.id)}
            <button type="button" class:on={prefs.position === p.id} aria-pressed={prefs.position === p.id} on:click={() => set({ position: p.id, offset: 0 })}>{p.label}</button>
          {/each}
        </div>
        <label class="row slider">
          <span>Verschieben</span>
          <input type="range" min={-OFFSET_LIMIT} max={OFFSET_LIMIT} step="4" value={prefs.offset} on:change={(e) => set({ offset: Number(e.currentTarget.value) })} />
          <output>{prefs.offset > 0 ? '+' : ''}{prefs.offset} px</output>
        </label>
        {#if prefs.offset !== 0}
          <div class="buttons"><button class="btn btn-sm btn-ghost" type="button" on:click={() => set({ offset: 0 })}>Nicht verschieben</button></div>
        {/if}
        <p class="note">Rechts hält die Notch Abstand zu den Fensterknöpfen eines maximierten Fensters.</p>
      </section>
      <section>
        <h3>Bildschirm</h3>
        <label class="row">
          <span>Anzeigen auf</span>
          <select value={prefs.monitor || ''} on:change={(e) => set({ monitor: e.currentTarget.value || null })}>
            <option value="">Hauptbildschirm</option>
            {#each monitors.filter((m) => m.name) as m (m.name)}
              <option value={m.name}>{displayName(m.name)} · {m.width} × {m.height}{m.primary ? ' (Haupt)' : ''}</option>
            {/each}
          </select>
        </label>
        <p class="note">Ist der gewählte Bildschirm nicht angeschlossen, erscheint die Notch auf dem Hauptbildschirm.</p>
      </section>
    {:else if category === 'look'}
      <section>
        <h3>Form</h3>
        <div class="seg" role="group" aria-label="Form">
          {#each STYLES as s (s.id)}
            <button type="button" class:on={prefs.style === s.id} aria-pressed={prefs.style === s.id} on:click={() => setStyle(s.id)}>{s.label}</button>
          {/each}
        </div>
        <div class="seg" role="group" aria-label="Grösse">
          {#each Object.keys(SIZE_PRESETS[prefs.style]) as k (k)}
            <button type="button" class:on={presetId === k} aria-pressed={presetId === k} on:click={() => set({ size: k === 'medium' ? null : SIZE_PRESETS[prefs.style][k] })}>{SIZE_LABELS[k]}</button>
          {/each}
        </div>
      </section>
      <section>
        <h3>Erscheinung</h3>
        <div class="seg" role="group" aria-label="Erscheinung">
          {#each THEMES as t (t.id)}
            <button type="button" class:on={prefs.theme === t.id} aria-pressed={prefs.theme === t.id} on:click={() => set({ theme: t.id })}>{t.label}</button>
          {/each}
        </div>
        <div class="swatches" role="group" aria-label="Akzentfarbe">
          {#each ACCENTS as a (a.id)}
            <button type="button" class="sw" class:on={prefs.accent === a.id} aria-pressed={prefs.accent === a.id} title={a.label} aria-label={a.label} style:--sw={a.swatch || 'var(--accent)'} on:click={() => set({ accent: a.id })}></button>
          {/each}
        </div>
      </section>
      <section>
        <button class="more" type="button" aria-expanded={advanced} on:click={() => (advanced = !advanced)}>{advanced ? 'Weniger' : 'Mehr'}: Masse, Hintergrund, Umriss</button>
        {#if advanced}
          <label class="row slider">
            <span>Breite</span>
            <input type="range" min={range.min.width} max={range.max.width} value={size.width} on:change={(e) => set({ size: { ...size, width: Number(e.currentTarget.value) } })} />
            <output>{size.width} px</output>
          </label>
          <label class="row slider">
            <span>Höhe</span>
            <input type="range" min={range.min.height} max={range.max.height} value={size.height} on:change={(e) => set({ size: { ...size, height: Number(e.currentTarget.value) } })} />
            <output>{size.height} px</output>
          </label>
          <div class="row">
            <span>Hintergrund</span>
            <span class="color">
              {#if prefs.background}<button class="btn btn-sm btn-ghost" type="button" on:click={() => set({ background: null })}>Wie Erscheinung</button>{/if}
              <input type="color" value={previewBg} on:change={(e) => set({ background: e.currentTarget.value })} aria-label="Hintergrundfarbe" />
            </span>
          </div>
          <label class="row switch"><span>Umriss</span><input type="checkbox" checked={prefs.outline} on:change={(e) => set({ outline: e.currentTarget.checked })} /></label>
          {#if prefs.outline}
            <div class="row">
              <span>Umrissfarbe</span>
              <span class="color">
                {#if prefs.outlineColor}<button class="btn btn-sm btn-ghost" type="button" on:click={() => set({ outlineColor: null })}>Dezent</button>{/if}
                <input type="color" value={prefs.outlineColor || (prefs.theme === 'light' ? '#c8c8cc' : '#5a5a5e')} on:change={(e) => set({ outlineColor: e.currentTarget.value })} aria-label="Umrissfarbe" />
              </span>
            </div>
            <div class="seg" role="group" aria-label="Umrissstärke">
              {#each [1, 2, 3] as w (w)}
                <button type="button" class:on={prefs.outlineWidth === w} aria-pressed={prefs.outlineWidth === w} on:click={() => set({ outlineWidth: w })}>{w} px</button>
              {/each}
            </div>
          {/if}
          <div class="buttons"><button class="btn btn-sm btn-ghost" type="button" on:click={resetLook}>Aussehen zurücksetzen</button></div>
        {/if}
      </section>
    {:else if category === 'motion'}
      <section>
        <h3>Bewegung</h3>
        <div class="seg" role="group" aria-label="Animation">
          {#each Object.entries(ANIMATIONS) as [id, a] (id)}
            <button type="button" class:on={prefs.animation === id} aria-pressed={prefs.animation === id} on:click={() => set({ animation: id })}>{a.label}</button>
          {/each}
        </div>
        <p class="note">{MOTION_NOTES[prefs.animation] || ''} Sind in Windows die Animationseffekte aus, bewegt sich nichts.</p>
      </section>
    {:else if category === 'content'}
      <section>
        <h3>Notch</h3>
        {#each CONTENT_LABELS.notch as [key, label] (key)}
          <label class="row switch"><span>{label}</span><input type="checkbox" checked={prefs.content[key]} on:change={(e) => setContent(key, e.currentTarget.checked)} /></label>
        {/each}
      </section>
      <section>
        <h3>Kurzansicht</h3>
        <p class="note">Zeigt das Wichtigste davon, in dieser Reihenfolge.</p>
        {#each CONTENT_LABELS.pill as [key, label] (key)}
          <label class="row switch"><span>{label}</span><input type="checkbox" checked={prefs.content[key]} on:change={(e) => setContent(key, e.currentTarget.checked)} /></label>
        {/each}
      </section>
      <section>
        <h3>Geöffnet</h3>
        {#each CONTENT_LABELS.expanded as [key, label] (key)}
          <label class="row switch"><span>{label}</span><input type="checkbox" checked={prefs.content[key]} on:change={(e) => setContent(key, e.currentTarget.checked)} /></label>
        {/each}
        {#if JSON.stringify(prefs.content) !== JSON.stringify(CONTENT_DEFAULTS)}
          <div class="buttons"><button class="btn btn-sm btn-ghost" type="button" on:click={() => set({ content: CONTENT_DEFAULTS })}>Alles zeigen</button></div>
        {/if}
      </section>
    {:else}
      <section>
        <h3>Konto</h3>
        {#if linked}
          <p class="row">
            <span>{cloudState.email || 'Verbunden'}</span>
            <span class="state" class:warn={!!cloudState.lastError}>
              {#if cloudState.syncing}Synchronisiert …{:else if cloudState.lastError}{cloudState.lastError.title || 'Sync-Fehler'}{:else if cloudState.online === false}Offline, Änderungen warten{:else if cloudState.lastSynced}Zuletzt {cloudState.lastSynced}{:else}Bereit{/if}
            </span>
          </p>
          <div class="buttons">
            <button class="btn btn-sm" type="button" on:click={syncNow} disabled={!cloudState.session}>Jetzt synchronisieren</button>
            {#if cloudState.session}<button class="btn btn-sm btn-ghost" type="button" on:click={onSignOut}>Abmelden</button>{/if}
          </div>
          <p class="note">Die App ist ein Gerät deines Kontos: dieselben Daten wie auf der Website, Änderungen gehen in beide Richtungen.</p>
        {:else}
          <p class="note">Nicht verbunden.</p>
        {/if}
      </section>
      <section>
        <h3>Daten</h3>
        <p class="note">Gespeichert in <code>{location || '…'}</code>, als JSON mit einer Sicherungskopie der letzten Version. Dazu kommen Wiederherstellungspunkte vor jedem Abgleich, der lokale Daten ändert.</p>
        <div class="buttons"><button class="btn btn-sm" type="button" on:click={() => invoke('open_data_folder')}>Ordner öffnen</button></div>
      </section>
      <section>
        <h3>Version {info.version || ''}</h3>
        <div class="buttons">
          {#if update.state === 'ready'}
            <button class="btn btn-sm btn-primary" type="button" on:click={install}>Version {update.version} installieren</button>
          {:else if update.state === 'download'}
            <button class="btn btn-sm btn-primary" type="button" on:click={() => invoke('open_external', { url: update.url })}>Version {update.version} herunterladen</button>
          {:else}
            <button class="btn btn-sm" type="button" on:click={checkUpdates} disabled={update.state === 'checking' || update.state === 'installing'}>
              {update.state === 'checking' ? 'Suche …' : update.state === 'installing' ? 'Wird installiert …' : 'Nach Updates suchen'}
            </button>
          {/if}
          <button class="btn btn-sm btn-ghost" type="button" on:click={() => invoke('open_external', { url: DOWNLOAD_PAGE })}>Download-Seite</button>
        </div>
        {#if update.state === 'current'}<p class="note">Du hast die neuste Version.</p>{/if}
        {#if update.state === 'error'}<p class="note warn">Keine Verbindung zu GitHub.</p>{/if}
      </section>
      <section>
        <div class="buttons"><button class="btn btn-sm btn-ghost danger" type="button" on:click={onQuit}>Study Hub beenden</button></div>
        <p class="note">Beendet die App ganz. Mit Windows startet sie wieder, wenn das eingeschaltet ist.</p>
      </section>
    {/if}
  </div>
</div>

<style>
  .settings {
    display: grid;
    grid-template-columns: 160px minmax(0, 1fr);
    gap: 28px;
  }
  .cats {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .cats button {
    min-height: 34px;
    padding: 0 12px;
    border: 0;
    border-radius: 8px;
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--text-sm);
    text-align: left;
    cursor: pointer;
  }
  .cats button:hover,
  .cats button.on {
    background: var(--c-fill);
    color: var(--ink);
  }
  .cats button.on {
    font-weight: 600;
  }
  .page {
    display: flex;
    flex-direction: column;
    gap: 22px;
    max-width: 540px;
    min-width: 0;
  }
  section {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
  }
  h3 {
    font-size: var(--text-sm);
    font-weight: 650;
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 34px;
    font-size: var(--text-sm);
  }
  .slider > span {
    width: 88px;
    flex: none;
  }
  .slider input {
    flex: 1;
    min-width: 0;
    accent-color: var(--accent);
  }
  .slider output {
    width: 60px;
    flex: none;
    color: var(--ink-3);
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  .seg {
    display: inline-flex;
    align-self: flex-start;
    flex-wrap: wrap;
    gap: 2px;
    padding: 2px;
    border-radius: 10px;
    background: var(--c-fill);
  }
  .seg button {
    min-height: 30px;
    padding: 0 14px;
    border: 0;
    border-radius: 8px;
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--text-sm);
    cursor: pointer;
  }
  .seg button.on {
    background: var(--surface);
    color: var(--ink);
    font-weight: 600;
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.16);
  }
  .swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    padding: 4px 2px;
  }
  .sw {
    width: 22px;
    height: 22px;
    border: 0;
    border-radius: 50%;
    background: var(--sw);
    box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.14);
    cursor: pointer;
  }
  .sw.on {
    outline: 2px solid var(--ink);
    outline-offset: 2px;
  }
  .more {
    align-self: flex-start;
    padding: 0;
    border: 0;
    background: none;
    color: var(--accent);
    font: inherit;
    font-size: var(--text-sm);
    cursor: pointer;
  }
  .color {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .color input {
    width: 38px;
    height: 26px;
    padding: 0 2px;
    border: 1px solid var(--rule-strong);
    border-radius: 6px;
    background: none;
    cursor: pointer;
  }
  .state {
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .warn {
    color: var(--warn);
  }
  select {
    min-height: 32px;
    max-width: 260px;
    padding: 0 8px;
    border: 1px solid var(--rule-strong);
    border-radius: 8px;
    background: var(--surface);
    color: var(--ink);
    font: inherit;
    font-size: var(--text-sm);
  }
  .switch input {
    flex: none;
    width: 18px;
    height: 18px;
    accent-color: var(--accent);
  }
  .buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .note {
    color: var(--ink-3);
    font-size: var(--text-xs);
    line-height: 1.5;
  }
  code {
    font-family: var(--font-mono);
    font-size: 11px;
    overflow-wrap: anywhere;
  }
  .danger {
    color: var(--danger);
  }

  /* Live preview: a strip of screen with the notch and, on hover, the pill at half size. */
  .preview {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 0;
  }
  .screen {
    height: 84px;
    overflow: hidden;
    border: 1px solid var(--rule);
    border-radius: 10px;
    background: linear-gradient(180deg, #5d6b78 0%, #8794a0 100%);
  }
  .preview[data-theme='light'] .screen {
    background: linear-gradient(180deg, #c3ccd4 0%, #dfe4e8 100%);
  }
  .track {
    display: flex;
    height: 100%;
  }
  .pv-group {
    position: relative;
    display: flex;
    justify-content: center;
    width: 180px;
  }
  .pv-notch {
    display: block;
    border-radius: 0 0 5px 5px;
    background: var(--pv-bg);
    box-shadow: var(--pv-outline);
    transition: opacity var(--pv-dur) var(--pv-ease);
  }
  .island .pv-notch {
    margin-top: 4px;
    border-radius: 999px;
  }
  .pv-pill {
    position: absolute;
    top: 0;
    left: 50%;
    display: flex;
    align-items: center;
    gap: 6px;
    height: 21px;
    padding: 0 12px;
    border-radius: 0 0 10px 10px;
    background: var(--pv-bg);
    box-shadow: var(--pv-outline);
    color: var(--pv-ink);
    font-size: 10px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    opacity: 0;
    transform: translateX(-50%) scale(0.55, 0.35);
    transform-origin: top center;
    transition:
      transform var(--pv-dur) var(--pv-ease),
      opacity var(--pv-dur) var(--pv-ease);
  }
  .island .pv-pill {
    top: 4px;
    border-radius: 999px;
  }
  .pv-pill i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--pv-accent);
  }
  .screen:hover .pv-pill {
    opacity: 1;
    transform: translateX(-50%) scale(1);
  }
  .screen:hover .pv-notch {
    opacity: 0;
  }
  figcaption {
    color: var(--ink-3);
    font-size: var(--text-xs);
  }

  @media (max-width: 720px) {
    .settings {
      grid-template-columns: 1fr;
    }
    .cats {
      flex-direction: row;
      flex-wrap: wrap;
    }
  }
</style>
