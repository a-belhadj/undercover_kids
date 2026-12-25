<script lang="ts">
  import Avatar from '../ui/Avatar.svelte'
  import Button from '../ui/Button.svelte'
  import ChangePair from '../ui/ChangePair.svelte'
  import GameLayout from '../ui/GameLayout.svelte'
  import Help from '../ui/Help.svelte'
  import PlayerRow from '../ui/PlayerRow.svelte'
  import { game, guessDuo, party } from '../state/game.svelte'

  // C'est au premier joueur qui n'a pas encore répondu.
  const turn = $derived(Math.max(0, game.duo?.guesses.findIndex((g) => g === null) ?? 0))
  const player = $derived(game.players[turn])
  let ready = $state(false)

  const answer = (together: boolean) => {
    ready = false
    guessDuo(turn, together)
  }
</script>

<GameLayout title={party.linked.length ? `Manche ${party.round}` : 'Ensemble ou pas ?'}>
  {#if !ready}
    <Help>Décrivez votre carte chacun votre tour, sans la montrer. Avez-vous la même carte ?</Help>
    {#each game.players as p, i (p.id)}
      <PlayerRow player={p}>{#if game.duo?.guesses[i] !== null}✅{/if}</PlayerRow>
    {/each}
  {/if}

  {#if ready}
    <div class="who">
      <Avatar emoji={player.avatarEmoji} color={player.avatarColor} size={72} />
      <h2>{player.name}</h2>
      <Help>Réponds en secret : vous avez la même carte ?</Help>
    </div>
    <Button onclick={() => answer(true)}>🤝 Ensemble</Button>
    <Button variant="ink" onclick={() => answer(false)}>🙅 Pas ensemble</Button>
  {:else}
    <Help>Quand vous avez fini de discuter, chacun répond à son tour.</Help>
    <Button onclick={() => (ready = true)}>🗳️ {player.name} répond</Button>
    {#if party.linked.length}<ChangePair />{/if}
  {/if}
</GameLayout>

<style>
  .who { display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; }
  h2 { font-size: 26px; font-weight: 900; }
</style>
