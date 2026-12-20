<script lang="ts">
  import type { Snippet } from 'svelte'
  import Help from './Help.svelte'

  let { title, help, children }: { title: string; help?: string; children: Snippet } = $props()
</script>

<div class="section">
  <h2>{title}</h2>
  {#if help}<Help>{help}</Help>{/if}
  {@render children()}
</div>

<style>
  .section { display: flex; flex-direction: column; gap: 12px; }
  h2 { font-size: 20px; font-weight: 900; margin-top: 8px; }
</style>
