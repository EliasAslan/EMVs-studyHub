<script>
  /**
   * Settings › KI: on/off, provider, key, model and how changes are confirmed.
   * Everything stays on this device; the key is stored encrypted in the secret
   * vault and never in app data, backups or the cloud.
   */
  import { aiSettings, saveAiSettings, activeProvider, aiHealth } from '../stores/ai.js';
  import { AI_PROVIDERS, isLoopbackUrl, normalizeBaseUrl } from '../data/aiConfig.js';
  import NumberStepper from './NumberStepper.svelte';

  let models = [];
  let keyInfo = { saved: false, hint: '' };
  let keyDraft = '';
  let editingKey = false;
  let busy = false;
  let baseDraft = '';
  let modelDraft = '';
  let numCtx = $aiSettings.numCtx;
  let loadedFor = '';

  $: ai = $aiSettings;
  $: provider = activeProvider(ai);
  $: isLocal = isLoopbackUrl(provider.baseUrl);
  $: selectedModel = models.find((m) => m.id === provider.model);
  $: toolNote =
    selectedModel?.tools === false
      ? 'Dieses Modell kann keine Aktionen ausführen. Der Assistent beantwortet damit nur Fragen.'
      : selectedModel && selectedModel.ready === false
        ? 'Dieses Modell ist beim Anbieter gerade nicht bereit (kein Schlüssel oder Kontingent aufgebraucht).'
        : '';
  // Reload key info and models whenever the provider changes.
  $: if (ai.enabled && provider.id !== loadedFor) loadProvider(provider.id);


  async function vault() {
    return import('../services/ai/secrets.js');
  }

  async function loadProvider(id) {
    loadedFor = id;
    baseDraft = provider.baseUrl;
    modelDraft = provider.model;
    models = [];
    editingKey = false;
    keyDraft = '';
    keyInfo = provider.needsKey ? await (await vault()).providerKeyInfo(id) : { saved: false, hint: '' };
    if (!provider.needsKey || keyInfo.saved || provider.needsKey === 'optional') refresh();
    else aiHealth.set({ kind: 'error', text: 'API-Schlüssel fehlt.' });
  }

  async function refresh() {
    if (busy) return;
    busy = true;
    aiHealth.set({ kind: '', text: 'Prüfe…' });
    const { checkAiConnection, describeAiError } = await import('../services/ai/client.js');
    const result = await checkAiConnection();
    busy = false;
    if (result.ok) {
      models = result.models;
      const usable = models.filter((m) => m.tools !== false).length;
      aiHealth.set({
        kind: 'ok',
        text: models.length
          ? `Verbunden · ${models.length} Modelle${usable < models.length ? `, ${usable} mit Aktionen` : ''}`
          : 'Verbunden',
      });
    } else {
      models = [];
      aiHealth.set({ kind: 'error', text: describeAiError(result.error) });
    }
  }

  function toggle(event) {
    const next = saveAiSettings({ enabled: event.target.checked });
    if (!next.enabled) aiHealth.set({ kind: '', text: '' });
  }

  function chooseProvider(event) {
    saveAiSettings({ provider: event.target.value });
  }

  function saveBase() {
    const value = normalizeBaseUrl(baseDraft, provider.baseUrl);
    baseDraft = value;
    if (value === provider.baseUrl) return;
    saveAiSettings({ baseUrl: value });
    refresh();
  }

  function saveModel() {
    const value = modelDraft.trim();
    if (!value || value === provider.model) return;
    saveAiSettings({ model: value });
  }

  async function saveKey() {
    const value = keyDraft.trim();
    if (!value) return;
    keyInfo = { saved: true, ...(await (await vault()).saveProviderKey(provider.id, value)) };
    keyDraft = '';
    editingKey = false;
    refresh();
  }

  async function removeKey() {
    await (await vault()).removeProviderKey(provider.id);
    keyInfo = { saved: false, hint: '' };
    models = [];
    aiHealth.set({ kind: 'error', text: 'API-Schlüssel fehlt.' });
  }
</script>

<label class="check-row">
  <input type="checkbox" checked={ai.enabled} on:change={toggle} />
  KI-Assistent verwenden
</label>

{#if !ai.enabled}
  <p class="muted small">
    Die KI bleibt aus, bis du sie hier aktivierst. Dann erscheint der Assistent, und er kann deine Einträge lesen,
    anlegen und ändern. Gespeicherte Anbieter und Schlüssel bleiben erhalten, wenn du sie ausschaltest.
  </p>
{:else}
  <div class="ai-grid">
    <label class="field">
      <span>Anbieter</span>
      <select class="select" value={provider.id} on:change={chooseProvider}>
        {#each AI_PROVIDERS as p (p.id)}
          <option value={p.id}>{p.label}</option>
        {/each}
      </select>
    </label>
    {#if provider.hint}<p class="muted small provider-hint">{provider.hint}</p>{/if}

    {#if !provider.fixedUrl}
      <label class="field">
        <span>Adresse</span>
        <input class="input mono" bind:value={baseDraft} on:change={saveBase} placeholder={provider.baseUrl} spellcheck="false" autocomplete="off" />
      </label>
    {/if}

    {#if provider.needsKey}
      <div class="field">
        <span id="ai-key-label">API-Schlüssel{provider.needsKey === 'optional' ? ' (optional)' : ''}</span>
        {#if keyInfo.saved && !editingKey}
          <div class="key-row">
            <span class="key-saved mono">Gespeichert {keyInfo.hint}</span>
            <button class="btn btn-sm btn-ghost" type="button" on:click={() => (editingKey = true)}>Ändern</button>
            <button class="btn btn-sm btn-ghost" type="button" on:click={removeKey}>Entfernen</button>
          </div>
        {:else}
          <form class="key-row" on:submit|preventDefault={saveKey}>
            <input
              class="input mono"
              type="password"
              bind:value={keyDraft}
              aria-labelledby="ai-key-label"
              placeholder="Schlüssel einfügen"
              autocomplete="off"
              spellcheck="false"
            />
            <button class="btn btn-sm btn-primary" type="submit" disabled={!keyDraft.trim()}>Speichern</button>
            {#if editingKey}
              <button class="btn btn-sm btn-ghost" type="button" on:click={() => { editingKey = false; keyDraft = ''; }}>Abbrechen</button>
            {/if}
          </form>
        {/if}
      </div>
    {/if}

    <label class="field">
      <span>Modell</span>
      <input
        class="input mono"
        list="ai-model-list"
        bind:value={modelDraft}
        on:change={saveModel}
        placeholder={provider.defaultModel || 'Modellname'}
        spellcheck="false"
        autocomplete="off"
      />
      <datalist id="ai-model-list">
        {#each models as m (m.id)}
          <option value={m.id}>{m.tools === false ? 'nur Fragen' : m.tools ? 'mit Aktionen' : ''}{m.ready === false ? ' · nicht bereit' : ''}</option>
        {/each}
      </datalist>
    </label>
    {#if toolNote}<p class="ai-warn">{toolNote}</p>{/if}

    {#if provider.protocol === 'ollama'}
      <label class="field">
        <span>Kontextfenster</span>
        <NumberStepper
          bind:value={numCtx}
          min={1024}
          max={32768}
          step={1024}
          label="Kontextfenster"
          on:change={() => saveAiSettings({ numCtx: Number(numCtx) })}
        />
      </label>
    {/if}
  </div>

  {#if !isLocal}
    <p class="ai-info">
      Datenschutzhinweis: Für Anfragen werden die dafür nötigen Study-Hub-Daten an {provider.label} gesendet.
    </p>
  {/if}

  <div class="ai-actions">
    <button class="btn btn-sm" type="button" on:click={refresh} disabled={busy}>
      {busy ? 'Prüfe…' : 'Verbindung testen'}
    </button>
  </div>
  {#if $aiHealth.text}
    <p class="ai-status" class:ok={$aiHealth.kind === 'ok'} class:error={$aiHealth.kind === 'error'} role="status">{$aiHealth.text}</p>
  {/if}

  <label class="check-row">
    <input type="checkbox" checked={ai.confirmAll} on:change={(e) => saveAiSettings({ confirmAll: e.target.checked })} />
    Vor jeder Änderung fragen
  </label>
  <p class="muted small">
    Sonst fragt der Assistent nur vor dem Löschen, vor dem Überschreiben von Notizen und bei mehr als drei Änderungen
    auf einmal. Jede Änderung lässt sich im Chat rückgängig machen.
  </p>
  <p class="muted small">
    Einstellungen und Schlüssel bleiben auf diesem Gerät. Der Schlüssel liegt verschlüsselt im Browser, nicht in
    Backups und nicht in der Cloud.
  </p>
{/if}

<style>
  .check-row {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-height: 32px;
    padding: 9px 11px;
    border: 1px solid var(--rule);
    border-radius: 11px;
    background: color-mix(in srgb, var(--surface) 80%, transparent);
    font-size: var(--text-sm);
  }
  /* The same compact switch as the other settings rows. */
  .check-row input[type='checkbox'] {
    position: relative;
    flex: none;
    width: 34px;
    height: 20px;
    margin: 0;
    border: 1px solid var(--rule-strong);
    border-radius: var(--radius-pill);
    background: var(--surface-2);
    appearance: none;
    cursor: pointer;
    transition: background var(--motion), border-color var(--motion);
  }
  .check-row input[type='checkbox']::before {
    content: '';
    position: absolute;
    top: 2px;
    left: 2px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--ink-3);
    transition: transform var(--motion), background var(--motion);
  }
  .check-row input[type='checkbox']:checked {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
  .check-row input[type='checkbox']:checked::before {
    background: var(--accent);
    transform: translateX(14px);
  }
  .check-row input[type='checkbox']:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    .check-row input[type='checkbox'],
    .check-row input[type='checkbox']::before {
      transition: none;
    }
  }
  .ai-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .provider-hint {
    margin-top: calc(var(--space-1) * -1);
  }
  .key-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }
  .key-row .input {
    flex: 1 1 220px;
  }
  .key-saved {
    flex: 1 1 auto;
    font-size: var(--text-sm);
    color: var(--ink-2);
  }
  .ai-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }
  .ai-warn {
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-1);
    background: var(--warn-soft, var(--surface-2));
    color: var(--ink-2);
    font-size: var(--text-xs);
  }
  .ai-info {
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--rule);
    border-radius: var(--radius-1);
    color: var(--ink-2);
    font-size: var(--text-xs);
  }
  .ai-status {
    font-size: var(--text-xs);
    color: var(--ink-2);
  }
  .ai-status.ok {
    color: var(--ok);
  }
  .ai-status.error {
    color: var(--warn);
  }
</style>
