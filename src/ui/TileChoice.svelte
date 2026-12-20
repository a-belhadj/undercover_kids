<script lang="ts">
  import type { Snippet } from 'svelte'

  interface Props {
    options: { value: string; label: string }[]
    value: string
    label: string
    /** Nombre de colonnes de la grille. */
    cols?: number
    /** Aperçu affiché au-dessus du libellé de chaque tuile. */
    preview?: Snippet<[string]>
  }
  let { options, value = $bindable(), label, cols = 2, preview }: Props = $props()
</script>

<div class="tiles" style:--cols={cols} role="radiogroup" aria-label={label}>
  {#each options as o (o.value)}
    <button role="radio" aria-checked={o.value === value} class={{ on: o.value === value }} onclick={() => (value = o.value)}>
      {#if preview}<span class="preview">{@render preview(o.value)}</span>{/if}
      <span>{o.label}</span>
      <span class="check" aria-hidden="true">{o.value === value ? '✅' : '⬜'}</span>
    </button>
  {/each}
</div>

<style>
  .tiles { display: grid; grid-template-columns: repeat(var(--cols), 1fr); gap: 10px; }
  button { position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 14px 8px 12px; border-radius: var(--radius); background: #fff; border: 3px solid transparent; box-shadow: var(--lift); font-weight: 800; font-size: 14px; line-height: 1.2; }
  .preview { display: flex; align-items: center; justify-content: center; min-height: 44px; }
  .check { position: absolute; top: 6px; right: 6px; font-size: 14px; }
  .on { border-color: var(--mint); background: var(--mint-soft); }
</style>
