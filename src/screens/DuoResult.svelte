<script lang="ts">
  import { onMount } from 'svelte'
  import Button from '../ui/Button.svelte'
  import CardFace from '../ui/CardFace.svelte'
  import GameLayout from '../ui/GameLayout.svelte'
  import Help from '../ui/Help.svelte'
  import PlayerRow from '../ui/PlayerRow.svelte'
  import { playDefeatSound, playVictorySound } from '../lib/alarm'
  import { game, goHome, replay } from '../state/game.svelte'
  import { settings } from '../state/settings.svelte'

  const duo = $derived(game.duo!)
  const right = $derived(duo.guesses.map((g) => g === duo.together))
  const won = $derived(right.every(Boolean))

  onMount(() => (right.some(Boolean) ? playVictorySound() : playDefeatSound()))
</script>

<GameLayout title="Fin de manche">
  <div class="banner">
    <span>{duo.together ? '🤝' : '🙅'}</span>
    <h2>{duo.together ? 'Vous étiez ensemble !' : 'Vous n\'étiez pas ensemble !'}</h2>
    <Help>
      {won ? 'Égalité : vous avez tous les deux trouvé !' : right.some(Boolean) ? `${game.players[right.indexOf(true)].name} a gagné !` : 'Personne n\'a trouvé.'}
    </Help>
  </div>

  {#each game.players as p, i (p.id)}
    <PlayerRow player={p}>
      <CardFace emoji={p.emoji} label={p.emojiLabel} mode={settings.pairDisplayMode} size={32} />
      <span>{right[i] ? '✅' : '❌'}</span>
    </PlayerRow>
  {/each}

  <Button onclick={replay}>🔄 Rejouer</Button>
  <Button variant="ink" onclick={goHome}>🏠 Accueil</Button>
</GameLayout>

<style>
  .banner { display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; }
  .banner span { font-size: 72px; }
  h2 { font-size: 26px; font-weight: 900; }
</style>
