<script lang="ts">
  import Button from '../ui/Button.svelte'
  import ConfirmOverlay from '../ui/ConfirmOverlay.svelte'
  import Help from '../ui/Help.svelte'
  import IconButton from '../ui/IconButton.svelte'
  import NavIcon from '../ui/NavIcon.svelte'
  import Overlay from '../ui/Overlay.svelte'
  import SecretCard from '../ui/SecretCard.svelte'
  import { ROUNDS } from '../lib/cardLink'
  import { join, leaveJoin, setRound } from '../state/join.svelte'

  let done = $state(false)
  let picking = $state(false)
  let leaving = $state(false)

  // Une manche choisie arrive toujours carte cachée.
  const go = (round: number) => {
    done = picking = false
    setRound(round)
  }
</script>

<section>
  {#if !join.set}
    <h1>Lien invalide</h1>
    <Help>Recharge la page et rescanne le QR code.</Help>
    <Button onclick={leaveJoin}>🏠 Accueil</Button>
  {:else}
    <header>
      <h1>Carte de {join.set.name}</h1>
      <IconButton round label="Quitter" onclick={() => (leaving = true)}><NavIcon kind="close" /></IconButton>
    </header>
    <nav>
      <IconButton round label="Manche précédente" onclick={() => go(join.round - 1)}>◀</IconButton>
      <button class="round" onclick={() => (picking = true)}>Manche {Math.min(join.round, ROUNDS)}</button>
      <IconButton round label="Manche suivante" onclick={() => go(join.round + 1)}>▶</IconButton>
    </nav>
    {#if join.round > ROUNDS}
      <Help>Plus de cartes : demande un nouveau QR code.</Help>
    {:else if done}
      <Help>Regarde le téléphone de l'hôte.</Help>
      <Button onclick={() => (done = false)}>👁️ Revoir ma carte</Button>
    {:else}
      {#key join.round}
        <SecretCard player={join.set.cards[join.round - 1]} mode={join.set.mode} easy={join.set.easy} onconfirm={() => (done = true)} />
      {/key}
    {/if}
  {/if}
</section>

{#if picking}
  <Overlay title="Quelle manche ?" onclose={() => (picking = false)}>
    <div class="grid">
      {#each { length: ROUNDS }, i (i)}
        <button class={{ on: i + 1 === join.round }} onclick={() => go(i + 1)}>{i + 1}</button>
      {/each}
    </div>
  </Overlay>
{/if}

{#if leaving}
  <ConfirmOverlay danger icon="🚪" message="Sans ce lien, tu ne pourras plus voir tes cartes, et l'hôte ne peut pas le recréer." confirmLabel="🚪 Quitter" onconfirm={leaveJoin} oncancel={() => (leaving = false)} />
{/if}

<style>
  section { height: 100%; max-width: 480px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; padding: 20px 20px 28px; overflow-y: auto; text-align: center; }
  header { display: flex; align-items: center; gap: 12px; }
  h1 { font-size: 26px; font-weight: 900; }
  header h1 { flex: 1; }
  nav { display: flex; align-items: center; justify-content: center; gap: 12px; }
  .round, .grid button { border-radius: 16px; background: #fff; font-size: 18px; font-weight: 900; box-shadow: var(--lift); }
  .round { padding: 8px 18px; }
  .grid { display: grid; grid-template-columns: repeat(5, minmax(0, 48px)); gap: 8px; justify-content: center; width: 100%; }
  .grid button { height: 48px; border: 3px solid transparent; }
  .grid .on { background: var(--mint-soft); border-color: var(--mint); }
</style>
