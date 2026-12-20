<script lang="ts">
  import type { Snippet } from 'svelte'
  let { children }: { children: Snippet } = $props()
</script>

<main>{@render children()}</main>

<style>
  main { max-width: 480px; margin: 0 auto; min-height: 100%; padding: 28px 20px; display: flex; flex-direction: column; gap: 20px; justify-content: center; }
</style>
