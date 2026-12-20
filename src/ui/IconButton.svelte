<script lang="ts">
  import type { Snippet } from 'svelte'

  interface Props {
    label: string
    onclick: () => void
    /** Pastille blanche en relief (retour) au lieu d'une icône nue. */
    round?: boolean
    children: Snippet
  }
  let { label, onclick, round = false, children }: Props = $props()
</script>

<button class={{ round }} aria-label={label} {onclick}>{@render children()}</button>

<style>
  button { background: none; font-size: 20px; padding: 4px; }
  .round { width: 40px; height: 40px; padding: 0; display: grid; place-items: center; border-radius: 50%; background: #fff; color: var(--ink); box-shadow: var(--lift); }
</style>
