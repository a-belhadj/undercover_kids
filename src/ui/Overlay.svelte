<script lang="ts">
  import { onDestroy, onMount, type Snippet } from 'svelte'
  import IconButton from './IconButton.svelte'
  import NavIcon from './NavIcon.svelte'

  interface Props {
    onclose: () => void
    /** Entrée d'historique propre : le retour natif ferme la fenêtre au lieu de quitter l'écran. */
    native?: boolean
    /** Titre fixe en haut, avec une croix : reste visible quand le contenu défile. */
    title?: string
    children: Snippet
  }
  let { onclose, native = false, title, children }: Props = $props()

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
    {#if title}
      <header>
        <span>{title}</span>
        <IconButton round label="Fermer" onclick={onclose}><NavIcon kind="close" /></IconButton>
      </header>
    {/if}
    <div class="body">{@render children()}</div>
  </div>
</div>

<style>
  .backdrop { position: fixed; inset: 0; z-index: 10; display: grid; place-items: center; padding: max(20px, env(safe-area-inset-top)) max(20px, env(safe-area-inset-right)) max(20px, env(safe-area-inset-bottom)) max(20px, env(safe-area-inset-left)); background: rgba(43, 35, 80, 0.85); }
  .box { width: 100%; max-width: 400px; max-height: 100%; display: flex; flex-direction: column; overflow: hidden; background: var(--bg); border-radius: 28px; text-align: center; font-weight: 800; font-size: 20px; }
  header { flex: none; display: flex; align-items: center; justify-content: space-between; padding: 16px 20px 8px; }
  .body { min-height: 0; overflow-y: auto; display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 24px 20px; }
  header + .body { padding-top: 8px; }
  .body > :global(*) { max-width: 100%; }
</style>
