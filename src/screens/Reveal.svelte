<script lang="ts">
  import Avatar from '../ui/Avatar.svelte'
  import Button from '../ui/Button.svelte'
  import ConfirmOverlay from '../ui/ConfirmOverlay.svelte'
  import GameLayout from '../ui/GameLayout.svelte'
  import Help from '../ui/Help.svelte'
  import IconButton from '../ui/IconButton.svelte'
  import Queue from '../ui/Queue.svelte'
  import SecretCard from '../ui/SecretCard.svelte'
  import { disableCurrentPairAndReplay, game, jumpToPlayer, markRevealed } from '../state/game.svelte'
  import { settings } from '../state/settings.svelte'

  const player = $derived(game.players[game.currentPlayerIndex])
  let seen = $state(false)
  let changing = $state(false)

  const next = () => {
    seen = false
    markRevealed(game.currentPlayerIndex)
  }
  const jump = (i: number) => {
    seen = false
    jumpToPlayer(i)
  }
  const changePair = () => {
    seen = false
    changing = false
    disableCurrentPairAndReplay(game.currentPlayerIndex)
  }
</script>

<GameLayout title="Joueur {game.currentPlayerIndex + 1}/{game.players.length}">
  <Queue players={game.players} done={game.revealedPlayers} current={game.currentPlayerIndex} onpick={jump} />
  <div class="who">
    <Help>Passe le téléphone à</Help>
    <Avatar emoji={player.avatarEmoji} color={player.avatarColor} size={96} />
    <h2>{player.name}</h2>
  </div>
  {#key game.currentPlayerIndex}
    <SecretCard {player} mode={settings.pairDisplayMode} easy={settings.easyMode} onseen={() => (seen = true)} />
  {/key}
  <Button onclick={next} disabled={!seen}>✅ J'ai vu, au suivant</Button>
  {#if seen && player.role !== 'mrwhite'}
    <IconButton label="Changer la paire" onclick={() => (changing = true)}>🚫 Changer la paire</IconButton>
  {/if}
</GameLayout>

{#if changing}
  <ConfirmOverlay danger icon="🚫" message="Cette paire sera désactivée (réactivable dans Paires) et la partie recommence." confirmLabel="🔄 Changer de paire" onconfirm={changePair} oncancel={() => (changing = false)} />
{/if}

<style>
  .who { display: flex; flex-direction: column; align-items: center; gap: 6px; }
  h2 { font-size: 30px; font-weight: 900; }
</style>
