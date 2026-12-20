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
  let ready = $state(false)
  let changing = $state(false)

  const confirm = () => {
    seen = ready = false
    markRevealed(game.currentPlayerIndex)
  }
  const jump = (i: number) => {
    seen = ready = false
    jumpToPlayer(i)
  }
  const changePair = () => {
    seen = ready = false
    changing = false
    disableCurrentPairAndReplay(game.currentPlayerIndex)
  }
</script>

<GameLayout title="Joueur {game.currentPlayerIndex + 1}/{game.players.length}">
  <Queue players={game.players} done={game.revealedPlayers} current={game.currentPlayerIndex} onpick={jump} />
  <div class="who">
    <Help>Passe le téléphone à</Help>
    <Avatar emoji={player.avatarEmoji} color={player.avatarColor} size={72} />
    <h2>{player.name}</h2>
  </div>
  {#if ready}
    {#key game.currentPlayerIndex}
      <SecretCard {player} mode={settings.pairDisplayMode} easy={settings.easyMode && !game.duo} onconfirm={confirm} onseen={() => (seen = true)} />
    {/key}
    <!-- toujours présent (juste invisible) : sinon il décale la zone « J'ai vu » sous le doigt -->
    <span class={["swap", { hidden: !seen || player.role === "mrwhite" }]}>
      <IconButton label="Changer la paire" onclick={() => (changing = true)}>🚫 Changer la paire</IconButton>
    </span>
  {:else}
    <Help>Appuie sur OK quand tu as le téléphone. Les autres ne regardent pas !</Help>
    <Button onclick={() => (ready = true)}>👍 OK</Button>
  {/if}
</GameLayout>

{#if changing}
  <ConfirmOverlay danger icon="🚫" message="Cette paire sera désactivée (réactivable dans Paires) et la partie recommence." confirmLabel="🔄 Changer de paire" onconfirm={changePair} oncancel={() => (changing = false)} />
{/if}

<style>
  .swap { display: flex; justify-content: center; }
  .hidden { visibility: hidden; }
  .who { flex: none; display: flex; flex-direction: column; align-items: center; gap: 4px; }
  h2 { font-size: 26px; font-weight: 900; }
</style>
