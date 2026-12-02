<script>
  /** Companion settings: account, window, Windows start, notifications, data, updates. */
  import { onMount } from 'svelte';
  import { invoke } from '../native.js';
  import { POSITIONS, isNewerVersion } from '../logic.js';

  export let prefs;
  export let updatePrefs;
  export let info = {};
  export let cloudState = {};
  export let linked = false;
  export let syncNow = () => {};
  export let onSignOut = () => {};
  export let onPlace = () => {};

  const RELEASES = 'https://api.github.com/repos/EliasAslan/StudyHub/releases?per_page=20';
  const DOWNLOAD_PAGE = 'https://em-vs-study-hub.vercel.app/#/desktop';

  let autostart = false;
  let autostartBusy = false;
  let location = '';
  let update = { state: 'idle', version: '', url: '' };

  onMount(async () => {
    autostart = await invoke('autostart_get').catch(() => false);
    location = await invoke('store_location').catch(() => '');
  });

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

  function setPosition(event) {
    const position = event.currentTarget.value;
    updatePrefs({ position });
    onPlace();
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
  <section>
    <h3>Konto</h3>
    {#if linked}
      <p class="row"><span>{cloudState.email || 'Verbunden'}</span>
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
    <h3>Fenster</h3>
    <label class="row">
      <span>Position</span>
      <select value={prefs.position} on:change={setPosition}>
        {#each POSITIONS as p (p.id)}<option value={p.id}>{p.label}</option>{/each}
      </select>
    </label>
    <label class="row switch">
      <span>Immer im Vordergrund</span>
      <input type="checkbox" checked={prefs.onTop} on:change={(e) => updatePrefs({ onTop: e.currentTarget.checked })} />
    </label>
    <p class="note">Im Ruhezustand bleibt nur eine schmale Leiste am Bildschirmrand. Mit der Maus darüber erscheint die Kurzansicht, ein Klick öffnet sie.</p>
  </section>

  <section>
    <h3>Windows</h3>
    <label class="row switch">
      <span>Mit Windows starten</span>
      <input type="checkbox" checked={autostart} disabled={autostartBusy} on:change={toggleAutostart} />
    </label>
    <label class="row switch">
      <span>Benachrichtigung am Ende einer Runde</span>
      <input type="checkbox" checked={prefs.notifyTimer} on:change={(e) => updatePrefs({ notifyTimer: e.currentTarget.checked })} />
    </label>
    <label class="row switch">
      <span>Vor Lernzeiten und am Vorabend einer Prüfung</span>
      <input type="checkbox" checked={prefs.notifySessions} on:change={(e) => updatePrefs({ notifySessions: e.currentTarget.checked })} />
    </label>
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
    <div class="buttons"><button class="btn btn-sm btn-ghost danger" type="button" on:click={() => invoke('app_quit')}>Study Hub beenden</button></div>
  </section>
</div>

<style>
  .settings {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px 32px;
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
  .state {
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .warn {
    color: var(--warn);
  }
  select {
    min-height: 32px;
    padding: 0 8px;
    border: 1px solid var(--rule-strong);
    border-radius: 8px;
    background: var(--surface);
    color: var(--ink);
    font: inherit;
    font-size: var(--text-sm);
  }
  .switch input {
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
</style>
