<script>
  /**
   * Consistent colour control: a styled swatch with the native picker
   * invisibly layered on top, so keyboard and OS picker still work.
   */
  export let value = '#2b2b28';
  export let label = 'Farbe wählen';
  export let presets = [];
  export let showHex = true;
</script>

<div class="color-picker">
  <div class="swatch-row" role="group" aria-label={`${label} wählen`}>
    <label class="current" style:--swatch={value} title={label}>
      <span class="sr-only">{label}</span>
      <input
        class="native"
        type="color"
        bind:value
        aria-label={label}
      />
      <span class="ring" aria-hidden="true"></span>
    </label>
    <span class="custom-hint" aria-hidden="true">Eigene</span>

    {#each presets as preset (preset.value + preset.label)}
      <button
        class="preset"
        class:active={value.toLowerCase() === preset.value.toLowerCase()}
        type="button"
        style:--swatch={preset.value}
        title={preset.label}
        aria-label={preset.label}
        aria-pressed={value.toLowerCase() === preset.value.toLowerCase()}
        on:click={() => (value = preset.value)}
      ></button>
    {/each}
  </div>
  {#if showHex}
    <span class="hex mono">{value}</span>
  {/if}
</div>

<style>
  .color-picker {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    flex-wrap: wrap;
  }
  .swatch-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 5px;
    border: 1px solid var(--rule);
    border-radius: var(--radius-pill);
    background: var(--surface-soft);
  }
  .current {
    position: relative;
    display: block;
    width: 28px;
    height: 28px;
    flex: none;
    border-radius: 50%;
    background: var(--swatch);
    cursor: pointer;
    transition: transform var(--motion), box-shadow var(--motion);
  }
  .current:hover {
    transform: scale(1.08);
  }
  .ring {
    position: absolute;
    inset: -3px;
    border: 2px solid var(--surface);
    border-radius: 50%;
    box-shadow: 0 0 0 1px var(--rule-strong);
    pointer-events: none;
  }
  .custom-hint {
    padding-right: 4px;
    color: var(--ink-2);
    font-size: 0.8125rem;
    font-weight: 600;
    white-space: nowrap;
  }
  .native {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    padding: 0;
    border: 0;
    opacity: 0;
    cursor: pointer;
  }
  .preset {
    width: 20px;
    height: 20px;
    padding: 0;
    border: 2px solid transparent;
    border-radius: 50%;
    background: var(--swatch);
    cursor: pointer;
    transition: transform var(--motion), box-shadow var(--motion);
  }
  .preset:hover {
    transform: scale(1.14);
  }
  .preset.active {
    box-shadow: 0 0 0 2px var(--surface-soft), 0 0 0 4px var(--ink);
  }
  .hex {
    color: var(--ink-2);
    font-size: 0.8125rem;
    letter-spacing: 0.02em;
  }
</style>
