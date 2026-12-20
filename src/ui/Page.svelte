<script lang="ts">
  import type { Snippet } from 'svelte'
  import { back } from '../state/nav.svelte'

  let { title, extra, children }: { title: string; extra?: Snippet; children: Snippet } = $props()
</script>

<section>
  <header>
    <button class="back" onclick={() => back()} aria-label="Retour">←</button>
    <h1>{title}</h1>
    {#if extra}<div class="extra">{@render extra()}</div>{/if}
  </header>
  <div class="body">{@render children()}</div>
</section>

<style>
  section { height: 100%; max-width: 480px; margin: 0 auto; display: flex; flex-direction: column; }
  header { display: flex; align-items: center; gap: 12px; padding: 20px 20px 8px; }
  h1 { flex: 1; font-size: 26px; font-weight: 900; }
  .back { width: 44px; height: 44px; border-radius: 50%; background: #fff; font-size: 20px; box-shadow: 0 3px 0 #e4dcc8; }
  .extra { font-weight: 800; color: var(--muted); }
  .body { flex: 1; overflow-y: auto; padding: 8px 20px 28px; display: flex; flex-direction: column; gap: 12px; }
</style>
