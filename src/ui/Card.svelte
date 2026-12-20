<script lang="ts">
  import type { Snippet } from 'svelte'

  interface Props {
    as?: 'div' | 'label' | 'button'
    dim?: boolean
    tile?: boolean
    onclick?: () => void
    children: Snippet
  }
  let { as = 'div', dim = false, tile = false, onclick, children }: Props = $props()
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<svelte:element this={as} class={['card', { dim, tile }]} {onclick}>{@render children()}</svelte:element>

<style>
  .card { display: flex; align-items: center; gap: 12px; background: var(--card); border-radius: var(--radius); padding: 12px 14px; box-shadow: var(--lift); text-align: left; font-weight: 800; }
  .dim { opacity: 0.55; }
  .tile { flex-direction: column; justify-content: center; gap: 4px; text-align: center; border-radius: 26px; padding: 18px 10px; font-size: 18px; box-shadow: 0 5px 0 var(--edge); }
  .tile:active { transform: translateY(4px); box-shadow: none; }
</style>
