<script lang="ts">
  import type { Snippet } from 'svelte'

  interface Props {
    items: readonly string[]
    value: string
    label: string
    item: Snippet<[string]>
  }
  let { items, value = $bindable(), label, item }: Props = $props()
</script>

<div class="grid" role="radiogroup" aria-label={label}>
  {#each items as it, i (it)}
    <button type="button" role="radio" aria-checked={it === value} aria-label="{label} {i + 1}" class={{ on: it === value }} onclick={() => (value = it)}>
      {@render item(it)}
    </button>
  {/each}
</div>

<style>
  .grid { display: flex; flex-wrap: wrap; gap: 6px; }
  button { display: grid; place-items: center; border-radius: 50%; border: 3px solid transparent; background: #fff; padding: 0; }
  .on { border-color: var(--ink); }
</style>
