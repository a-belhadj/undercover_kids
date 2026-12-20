<script lang="ts">
  import CardFace from './CardFace.svelte'
  import type { PairDisplayMode } from '../types/game'

  interface Props {
    value: PairDisplayMode
  }
  let { value = $bindable() }: Props = $props()

  const modes: { value: PairDisplayMode; label: string }[] = [
    { value: 'both', label: 'Image + mot' },
    { value: 'icon', label: 'Image' },
    { value: 'text', label: 'Mot' },
  ]
</script>

<div class="tiles" role="radiogroup" aria-label="Affichage des cartes">
  {#each modes as m (m.value)}
    <button role="radio" aria-checked={m.value === value} class={{ on: m.value === value }} onclick={() => (value = m.value)}>
      <span class="demo"><CardFace emoji="🐶" label="Chien" mode={m.value} size={36} /></span>
      <span>{m.label}</span>
    </button>
  {/each}
</div>

<style>
  .tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  button { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 4px 10px; border-radius: var(--radius); background: #fff; border: 3px solid transparent; box-shadow: var(--lift); font-weight: 800; font-size: 14px; line-height: 1.2; }
  .demo { min-height: 64px; display: flex; align-items: center; }
  .on { border-color: var(--mint); background: var(--mint-soft); }
</style>
