<script lang="ts">
  import type { Snippet } from 'svelte'
  import ConfirmOverlay from './ConfirmOverlay.svelte'
  import IconButton from './IconButton.svelte'
  import NavIcon from './NavIcon.svelte'
  import { goHome } from '../state/game.svelte'

  let { title, children }: { title: string; children: Snippet } = $props()
  let confirming = $state(false)
</script>

<section>
  <header>
    <h1>{title}</h1>
    <IconButton round label="Quitter la partie" onclick={() => (confirming = true)}><NavIcon kind="close" /></IconButton>
  </header>
  <div class="body">{@render children()}</div>
</section>

{#if confirming}
  <ConfirmOverlay danger icon="🏠" message="Quitter la partie en cours ?" confirmLabel="🏠 Quitter" onconfirm={goHome} oncancel={() => (confirming = false)} />
{/if}

<style>
  section { height: 100%; max-width: 480px; margin: 0 auto; display: flex; flex-direction: column; }
  header { display: flex; align-items: center; gap: 12px; padding: 20px 20px 8px; }
  h1 { flex: 1; font-size: 26px; font-weight: 900; }
  .body { flex: 1; overflow-y: auto; padding: 8px 20px 28px; display: flex; flex-direction: column; gap: 14px; align-items: stretch; }
</style>
