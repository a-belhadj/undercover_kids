<script lang="ts">
  import { onMount } from 'svelte'
  import Avatar from '../ui/Avatar.svelte'
  import Button from '../ui/Button.svelte'
  import CardFace from '../ui/CardFace.svelte'
  import GameLayout from '../ui/GameLayout.svelte'
  import Help from '../ui/Help.svelte'
  import PlayerRow from '../ui/PlayerRow.svelte'
  import RoleTag from '../ui/RoleTag.svelte'
  import Section from '../ui/Section.svelte'
  import { playDefeatSound, playVictorySound } from '../lib/alarm'
  import { game, goHome, replay } from '../state/game.svelte'
  import { settings } from '../state/settings.svelte'

  const civilWin = $derived(game.winner === 'civil')
  const peeks = $derived(game.players.map((p, i) => ({ p, n: game.cheatLog.peekCounts[i] ?? 0 })).filter((e) => e.n > 0))

  onMount(() => (civilWin ? playVictorySound() : playDefeatSound()))
</script>

<GameLayout title="Fin de partie">
  <div class="banner">
    <span>{civilWin ? '🎉' : '🕵️'}</span>
    <h2>{civilWin ? 'Les Civils ont gagné !' : 'Les Intrus ont gagné !'}</h2>
    <Help>{civilWin ? 'Tous les intrus ont été démasqués !' : 'Les intrus ont réussi à se cacher…'}</Help>
  </div>

  {#each game.players as p (p.id)}
    <PlayerRow player={p} out={p.eliminated}>
      <CardFace emoji={p.emoji} label={p.emojiLabel} mode={settings.pairDisplayMode} size={32} />
      <RoleTag role={p.role} />
    </PlayerRow>
  {/each}

  <Section title="Bilan anti-triche">
    {#if peeks.length === 0 && game.cheatLog.showAllCount === 0}
      <Help>Aucune carte consultée pendant la partie.</Help>
    {/if}
    {#if game.cheatLog.showAllCount > 0}
      <p>👀 Toutes les cartes révélées <b>{game.cheatLog.showAllCount} fois</b></p>
    {/if}
    {#each peeks as { p, n } (p.id)}
      <p class="cheat">👁️ <Avatar emoji={p.avatarEmoji} color={p.avatarColor} size={28} /> <b>{p.name}</b> a revu sa carte <b>{n} fois</b></p>
    {/each}
  </Section>

  <Button onclick={replay}>🔄 Rejouer</Button>
  <Button variant="ink" onclick={goHome}>👥 Nouveaux joueurs</Button>
</GameLayout>

<style>
  .banner { display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; }
  .banner span { font-size: 72px; }
  h2 { font-size: 26px; font-weight: 900; }
  .cheat { display: flex; align-items: center; gap: 8px; }
</style>
