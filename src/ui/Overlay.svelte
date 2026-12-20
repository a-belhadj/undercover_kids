<script lang="ts">
  import { onDestroy, onMount, type Snippet } from 'svelte'

  interface Props {
    onclose: () => void
    /** Entrée d'historique propre : le retour natif ferme la fenêtre au lieu de quitter l'écran. */
    native?: boolean
    children: Snippet
  }
  let { onclose, native = false, children }: Props = $props()

  const pop = () => onclose()
  onMount(() => {
    if (!native) return
    history.pushState({ ...history.state, overlay: true }, '')
    window.addEventListener('popstate', pop)
  })
  onDestroy(() => {
    if (!native) return
    window.removeEventListener('popstate', pop)
    // fermée autrement que par le retour natif : on retire notre entrée d'historique
    if (history.state?.overlay) history.back()
  })
</script>

<div class="backdrop" role="presentation" onclick={onclose}>
  <div class="box" role="dialog" aria-modal="true" tabindex="-1" onclick={(e) => e.stopPropagation()} onkeydown={(e) => e.key === 'Escape' && onclose()}>
    {@render children()}
  </div>
</div>

<style>
  .backdrop { position: fixed; inset: 0; z-index: 10; display: grid; place-items: center; padding: max(20px, env(safe-area-inset-top)) max(20px, env(safe-area-inset-right)) max(20px, env(safe-area-inset-bottom)) max(20px, env(safe-area-inset-left)); background: rgba(43, 35, 80, 0.85); }
  .box { width: 100%; max-width: 400px; max-height: 100%; overflow: hidden auto; display: flex; flex-direction: column; align-items: center; gap: 16px; background: var(--bg); border-radius: 28px; padding: 24px 20px; text-align: center; font-weight: 800; font-size: 20px; }
  .box > :global(*) { max-width: 100%; }
</style>
