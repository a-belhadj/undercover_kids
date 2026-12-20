<script lang="ts">
  import type { Snippet } from 'svelte'
  let { children }: { children: Snippet } = $props()
</script>

<small>{@render children()}</small>

<style>
  small { display: block; font-weight: 600; font-size: 13px; color: var(--muted); }
</style>
