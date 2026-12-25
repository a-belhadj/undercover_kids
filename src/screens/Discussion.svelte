<script lang="ts">
  import AlarmFlash from '../ui/AlarmFlash.svelte'
  import Avatar from '../ui/Avatar.svelte'
  import Button from '../ui/Button.svelte'
  import CardFace from '../ui/CardFace.svelte'
  import ChangePair from '../ui/ChangePair.svelte'
  import ConfirmOverlay from '../ui/ConfirmOverlay.svelte'
  import GameLayout from '../ui/GameLayout.svelte'
  import Help from '../ui/Help.svelte'
  import IconButton from '../ui/IconButton.svelte'
  import Overlay from '../ui/Overlay.svelte'
  import PlayerRow from '../ui/PlayerRow.svelte'
  import RoleTag from '../ui/RoleTag.svelte'
  import SecretCard from '../ui/SecretCard.svelte'
  import { alarm, ring } from '../state/alarm.svelte'
  import { eliminate, game, logPeek, logShowAll, party } from '../state/game.svelte'
  import { settings } from '../state/settings.svelte'

  const { antiCheat } = settings
  let showAll = $state(false)
  let confirmShowAll = $state(false)
  let peek = $state<{ index: number; revealed: boolean } | null>(null)
  const peekPlayer = $derived(peek ? game.players[peek.index] : null)
  let vote = $state<{ index: number | null } | null>(null)

  const doShowAll = () => {
    confirmShowAll = false
    const reveal = () => {
      logShowAll()
      showAll = true
    }
    if (antiCheat.showAllAlarm) ring(reveal)
    else reveal()
  }
  const doPeek = () => {
    if (!peek) return
    const index = peek.index
    const reveal = () => {
      logPeek(index)
      peek = { index, revealed: true }
    }
    if (antiCheat.peekAlarm) ring(reveal)
    else reveal()
  }
  const doEliminate = () => {
    if (vote?.index == null) return
    const index = vote.index
    vote = null
    eliminate(index)
  }
</script>

<GameLayout title={party.linked.length ? `Discussion · Manche ${party.round}` : 'Discussion'}>
  <Help>Décrivez votre image chacun votre tour, puis votez pour trouver l'intrus. Le vote se fait à l'oral.</Help>
  {#each game.speakingOrder.map((i) => ({ idx: i, p: game.players[i] })) as { idx, p }, order (idx)}
    <PlayerRow player={p} order={order + 1} out={p.eliminated}>
      {#if party.linked.includes(idx)}
        <!-- carte sur son téléphone : jamais montrée ici avant la fin de la manche -->
        <span role="img" aria-label="Carte sur son téléphone">📱</span>
        {#if p.eliminated}<RoleTag role={p.role} />{/if}
      {:else if showAll}
        <CardFace emoji={p.emoji} label={p.emojiLabel} mode={settings.pairDisplayMode} size={32} />
        <RoleTag role={p.role} />
      {:else if p.eliminated}
        <RoleTag role={p.role} />
      {:else if game.cheatLog.peekCounts[idx]}
        <span>👁️ {game.cheatLog.peekCounts[idx]}</span>
      {/if}
      {#if antiCheat.allowPeek && !showAll && !p.eliminated && !party.linked.includes(idx)}
        <IconButton label="Voir la carte de {p.name}" onclick={() => (peek = { index: idx, revealed: false })}>👁️</IconButton>
      {/if}
    </PlayerRow>
  {/each}

  {#if antiCheat.allowShowAll}
    <Button variant="ink" small onclick={() => (showAll ? (showAll = false) : (confirmShowAll = true))}>{showAll ? '🙈 Cacher les cartes' : '👀 Voir les cartes'}</Button>
  {/if}
  <Button onclick={() => (vote = { index: null })}>🗳️ Éliminer un joueur</Button>
  {#if party.linked.length}<ChangePair />{/if}
</GameLayout>

{#if confirmShowAll}
  <ConfirmOverlay icon="👀" message="Toutes les cartes vont être révélées !" confirmLabel="👀 Voir les cartes" onconfirm={doShowAll} oncancel={() => (confirmShowAll = false)} />
{/if}

{#if peek && peekPlayer}
  <Overlay onclose={() => (peek = null)}>
    <Avatar emoji={peekPlayer.avatarEmoji} color={peekPlayer.avatarColor} size={peek.revealed ? 72 : 96} />
    <h2 class={{ small: peek.revealed }}>{peekPlayer.name}</h2>
    {#if peek.revealed}
      <div class="peek">
        <SecretCard player={peekPlayer} mode={settings.pairDisplayMode} easy={settings.easyMode} onconfirm={() => (peek = null)} />
      </div>
    {:else}
      <p>Retourne le téléphone vers toi</p>
      <span class="big">👀</span>
      <Button onclick={doPeek} disabled={alarm.on}>{alarm.on ? '🚨 Attention !' : '👁️ Voir ma carte'}</Button>
      <Button variant="ink" small onclick={() => (peek = null)}>↩️ Annuler</Button>
    {/if}
  </Overlay>
{/if}

{#if vote}
  <Overlay onclose={() => (vote = null)}>
    {#if vote.index === null}
      <p>Qui est éliminé ?</p>
      {#each game.speakingOrder.filter((i) => !game.players[i].eliminated) as i (i)}
        <button class="pick" onclick={() => (vote = { index: i })}>
          <Avatar emoji={game.players[i].avatarEmoji} color={game.players[i].avatarColor} size={48} />
          {game.players[i].name}
        </button>
      {/each}
      <Button variant="ink" small onclick={() => (vote = null)}>↩️ Annuler</Button>
    {:else}
      <p>Éliminer {game.players[vote.index].name} ?</p>
      <Avatar emoji={game.players[vote.index].avatarEmoji} color={game.players[vote.index].avatarColor} size={96} />
      <Button variant="danger" onclick={doEliminate}>🚪 Éliminer</Button>
      <Button variant="ink" small onclick={() => (vote = { index: null })}>↩️ Retour</Button>
    {/if}
  </Overlay>
{/if}

{#if alarm.on}<AlarmFlash />{/if}

<style>
  h2 { font-size: 30px; font-weight: 900; }
  h2.small { font-size: 26px; }
  /* hauteur explicite : la carte est en flex et s'écraserait sinon à sa hauteur minimale */
  .peek { width: 100%; height: min(420px, 55dvh); display: flex; flex-direction: column; gap: 14px; }
  .big { font-size: 72px; }
  .pick { display: flex; align-items: center; gap: 12px; width: 100%; padding: 8px 12px; border-radius: 20px; background: #fff; font-size: 20px; font-weight: 800; box-shadow: var(--lift); }
</style>
