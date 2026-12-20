<script lang="ts">
  import type { Snippet } from 'svelte'
  import Help from './Help.svelte'

  let { title, help, children }: { title: string; help?: string; children: Snippet } = $props()
</script>

<section>
  <h2>{title}</h2>
  {#if help}<Help>{help}</Help>{/if}
  {@render children()}
</section>

<style>
  section { display: flex; flex-direction: column; gap: 4px; padding: 14px 14px 12px; border: 3px solid var(--edge); border-radius: 26px; background: rgba(255, 255, 255, 0.5); }
  h2 { font-size: 20px; font-weight: 900; padding-bottom: 4px; }
</style>
