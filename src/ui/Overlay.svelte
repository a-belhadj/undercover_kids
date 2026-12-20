<script lang="ts">
  import type { Snippet } from 'svelte'

  let { onclose, children }: { onclose: () => void; children: Snippet } = $props()
</script>

<div class="backdrop" role="presentation" onclick={onclose}>
  <div class="box" role="dialog" aria-modal="true" tabindex="-1" onclick={(e) => e.stopPropagation()} onkeydown={(e) => e.key === 'Escape' && onclose()}>
    {@render children()}
  </div>
</div>

<style>
  .backdrop { position: fixed; inset: 0; z-index: 10; display: grid; place-items: center; padding: max(20px, env(safe-area-inset-top)) max(20px, env(safe-area-inset-right)) max(20px, env(safe-area-inset-bottom)) max(20px, env(safe-area-inset-left)); background: rgba(43, 35, 80, 0.85); }
  .box { width: 100%; max-width: 400px; max-height: 100%; overflow-y: auto; display: flex; flex-direction: column; align-items: center; gap: 16px; background: var(--bg); border-radius: 28px; padding: 24px 20px; text-align: center; font-weight: 800; font-size: 20px; }
</style>
