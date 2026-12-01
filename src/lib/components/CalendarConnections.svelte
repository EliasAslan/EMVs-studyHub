<script>
  /** Connect Google Calendar or Outlook: mirror Study Hub, read busy times. */
  import { getState } from '../stores/app.js';
  import { PROVIDERS, calendarLinks, calendarSyncing, connect, disconnect, syncProvider, setInclude } from '../services/calendarSync/index.js';
  import { toast } from '../stores/toast.js';
  import Icon from './Icon.svelte';

  const ORDER = ['google', 'outlook'];
  let busy = {};

  function when(ms) {
    if (!ms) return 'noch nie';
    return new Intl.DateTimeFormat('de-CH', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(ms));
  }

  async function run(pid, fn, okText) {
    busy = { ...busy, [pid]: true };
    try {
      const result = await fn();
      if (okText) toast(typeof okText === 'function' ? okText(result) : okText);
    } catch (e) {
      toast(e?.message || 'Das hat nicht geklappt.');
    } finally {
      busy = { ...busy, [pid]: false };
    }
  }

  const summary = (r) => (r && !r.skipped && !r.needsAuth && !r.offline ? `Abgeglichen: ${r.created} neu, ${r.updated} geändert, ${r.removed} entfernt` : r?.needsAuth ? 'Bitte erneut verbinden' : 'Abgleich wartet');
</script>

<div class="connections">
  <div class="intro">
    <strong>Verbinden</strong>
    <p>Study Hub legt einen eigenen Kalender «Study Hub» an und hält ihn aktuell: Lernzeiten, Prüfungen und Fristen der nächsten zwei Monate. Belegte Zeiten aus deinen anderen Kalendern erscheinen im Wochenplaner. Änderungen im Kalender «Study Hub» selbst werden beim nächsten Abgleich überschrieben.</p>
  </div>
  {#each ORDER as pid (pid)}
    {@const provider = PROVIDERS[pid]}
    {@const link = $calendarLinks[pid]}
    <div class="provider">
      <div class="p-head">
        <span class="p-name">{provider.label}</span>
        {#if !provider.configured()}
          <span class="badge">nicht eingerichtet</span>
        {:else if link.connected}
          <span class="badge on">{$calendarSyncing[pid] ? 'gleicht ab …' : link.pending ? 'Abgleich ausstehend' : 'verbunden'}</span>
        {/if}
      </div>
      {#if !provider.configured()}
        <p class="muted small">Für diese Installation fehlt die App-Kennung ({pid === 'google' ? 'VITE_GOOGLE_CLIENT_ID' : 'VITE_MS_CLIENT_ID'}). Die Datei-Exportfunktion oben funktioniert trotzdem.</p>
      {:else if !link.connected}
        <button class="btn" type="button" disabled={busy[pid]} on:click={() => run(pid, () => connect(pid, getState), `${provider.label} verbunden`)}>
          <Icon name="links" size={15} /> Mit {provider.label} verbinden
        </button>
      {:else}
        <p class="muted small">Zuletzt abgeglichen: {when(link.lastPushAt)}{#if link.lastError} · <span class="err">{link.lastError}</span>{/if}</p>
        <div class="include" role="group" aria-label="Was übertragen wird">
          <label class="check-row"><input type="checkbox" checked={link.include.sessions} on:change={(e) => setInclude(pid, { sessions: e.target.checked })} /> Lernzeiten</label>
          <label class="check-row"><input type="checkbox" checked={link.include.exams} on:change={(e) => setInclude(pid, { exams: e.target.checked })} /> Prüfungen</label>
          <label class="check-row"><input type="checkbox" checked={link.include.homework} on:change={(e) => setInclude(pid, { homework: e.target.checked })} /> Fristen</label>
        </div>
        <div class="actions">
          <button class="btn btn-sm" type="button" disabled={busy[pid] || $calendarSyncing[pid]} on:click={() => run(pid, () => syncProvider(pid, getState, { interactive: true }), summary)}>
            <Icon name="refresh" size={14} /> Jetzt abgleichen
          </button>
          <button class="btn btn-sm btn-ghost" type="button" disabled={busy[pid]} on:click={() => run(pid, () => disconnect(pid), `${provider.label} getrennt`)}>Trennen</button>
          <button class="btn btn-sm btn-ghost danger" type="button" disabled={busy[pid]} on:click={() => run(pid, () => disconnect(pid, { removeEvents: true }), 'Getrennt, Einträge entfernt')}>Trennen und Einträge löschen</button>
        </div>
      {/if}
    </div>
  {/each}
</div>

<style>
  .connections {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
  .intro strong {
    font-size: var(--text-sm);
  }
  .intro p {
    margin: 2px 0 0;
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .provider {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: var(--space-3);
    border: 1px solid var(--rule);
    border-radius: var(--radius-2);
  }
  .p-head {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .p-name {
    font-weight: 600;
  }
  .badge {
    padding: 1px 8px;
    border-radius: 999px;
    background: var(--surface-2);
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .badge.on {
    background: var(--ok-soft);
    color: var(--ok);
  }
  .include,
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 16px;
    align-items: center;
  }
  .actions {
    gap: 8px;
  }
  .err,
  .danger {
    color: var(--danger);
  }
  p {
    margin: 0;
  }
</style>
