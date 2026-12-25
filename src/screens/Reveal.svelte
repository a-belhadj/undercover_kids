<script lang="ts">
  import Avatar from '../ui/Avatar.svelte'
  import Button from '../ui/Button.svelte'
  import ChangePair from '../ui/ChangePair.svelte'
  import ConfirmOverlay from '../ui/ConfirmOverlay.svelte'
  import GameLayout from '../ui/GameLayout.svelte'
  import Help from '../ui/Help.svelte'
  import PhoneLink from '../ui/PhoneLink.svelte'
  import Queue from '../ui/Queue.svelte'
  import SecretCard from '../ui/SecretCard.svelte'
  import { game, jumpToPlayer, linkPlayer, markRevealed } from '../state/game.svelte'
  import { settings } from '../state/settings.svelte'

  const player = $derived(game.players[game.currentPlayerIndex])
  let seen = $state(false)
  let ready = $state(false)
  let linking = $state(false)
  let link = $state('')

  const confirm = () => {
    seen = ready = false
    markRevealed(game.currentPlayerIndex)
  }
  const jump = (i: number) => {
    seen = ready = false
    jumpToPlayer(i)
  }
  const createLink = () => {
    linking = false
    link = linkPlayer(game.currentPlayerIndex)
  }
  const linked = () => {
    link = ''
    confirm()
  }
</script>

<GameLayout title="Joueur {game.currentPlayerIndex + 1}/{game.players.length}">
  <Queue players={game.players} done={game.revealedPlayers} current={game.currentPlayerIndex} onpick={jump} />
  <div class={['who', { ready }]}>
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
      <ChangePair first={game.currentPlayerIndex} onchange={() => (seen = ready = false)} />
    </span>
  {:else}
    <Help>Appuie sur OK quand tu as le téléphone. Les autres ne regardent pas !</Help>
    <Button onclick={() => (ready = true)}>👍 OK</Button>
    <Button variant="ink" small onclick={() => (linking = true)}>📱 Sur son téléphone</Button>
  {/if}
</GameLayout>

{#if linking}
  <ConfirmOverlay icon="📱" message="La carte de {player.name} ne sera plus visible sur ce téléphone." confirmLabel="📱 Créer le QR code" onconfirm={createLink} oncancel={() => (linking = false)} />
{/if}

{#if link}<PhoneLink name={player.name} {link} ondone={linked} />{/if}

<style>
  .swap { display: flex; justify-content: center; }
  .hidden { visibility: hidden; }
  .who { flex: none; display: flex; flex-direction: column; align-items: center; gap: 4px; }
  h2 { font-size: 26px; font-weight: 900; }
  /* petits téléphones : une fois la carte en main, seul le prénom reste, pour lui laisser la place */
  @media (max-height: 640px) {
    .who.ready > :global(:not(h2)) { display: none; }
  }
</style>
