<script lang="ts">
  import type { Snippet } from 'svelte'
  let { cols = 2, children }: { cols?: number; children: Snippet } = $props()
</script>

<div style="grid-template-columns: repeat({cols}, 1fr)">{@render children()}</div>

<style>
  div { display: grid; gap: 14px; }
</style>
