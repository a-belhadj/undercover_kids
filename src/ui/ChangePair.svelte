<script lang="ts">
  import ConfirmOverlay from './ConfirmOverlay.svelte'
  import IconButton from './IconButton.svelte'
  import { disableCurrentPairAndReplay } from '../state/game.svelte'

  /** `first` : joueur qui reprend la main après le changement. */
  let { first = 0, onchange }: { first?: number; onchange?: () => void } = $props()
  let confirming = $state(false)

  const change = () => {
    confirming = false
    onchange?.()
    disableCurrentPairAndReplay(first)
  }
</script>

<IconButton label="Changer la paire" onclick={() => (confirming = true)}>🚫 Changer la paire</IconButton>

{#if confirming}
  <ConfirmOverlay danger icon="🚫" message="Cette paire sera désactivée (réactivable dans Paires) et la partie recommence." confirmLabel="🔄 Changer de paire" onconfirm={change} oncancel={() => (confirming = false)} />
{/if}
