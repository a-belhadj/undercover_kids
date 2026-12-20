<script lang="ts">
  import Page from '../ui/Page.svelte'
  import Button from '../ui/Button.svelte'
  import Help from '../ui/Help.svelte'
  import MultiChips from '../ui/MultiChips.svelte'
  import AddPlayer from '../ui/AddPlayer.svelte'
  import PlayerPicker from '../ui/PlayerPicker.svelte'
  import Section from '../ui/Section.svelte'
  import Segmented from '../ui/Segmented.svelte'
  import { CATEGORIES } from '../data/emojiPairs'
  import { startGame } from '../state/game.svelte'
  import { go } from '../state/nav.svelte'
  import TileChoice from '../ui/TileChoice.svelte'
  import Toggle from '../ui/Toggle.svelte'
  import { addPlayer, chooseIntrus, fitIntrus, intrusChoice, intrusChoices, intrusMode, maxIntrus, settings, toggleCategory } from '../state/settings.svelte'

  const MIN_PLAYERS = 3
  const TILES: Record<string, { icon: string; label: string }> = {
    u1: { icon: '🥷', label: '1 Undercover' },
    m1: { icon: '🎩', label: '1 Mr White' },
    u2: { icon: '🥷🥷', label: '2 Undercover' },
    m2: { icon: '🎩🎩', label: '2 Mr White' },
    um: { icon: '🥷🎩', label: '1 de chaque' },
    random: { icon: '🎲', label: 'Au hasard' },
  }
  const modes = [
    { value: 'both', label: 'Image + mot' },
    { value: 'icon', label: 'Image' },
    { value: 'text', label: 'Mot' },
  ]

  let selected = $state<string[]>([])
  const add = (name: string, emoji: string, color: string) => selected.push(addPlayer(name, emoji, color).id)
  const people = $derived(settings.roster.filter((p) => selected.includes(p.id)))
  const seats = $derived(Math.max(people.length, MIN_PLAYERS))
  const tiles = $derived(intrusChoices(seats).map((id) => ({ value: id, ...TILES[id] })))
  const limit = $derived(
    people.length < MIN_PLAYERS
      ? `Choisis d'abord au moins ${MIN_PLAYERS} joueurs.`
      : `Avec ${people.length} joueurs, ${maxIntrus(seats)} intrus au maximum : les civils doivent rester plus nombreux. Plus de joueurs, plus d'intrus possibles.`,
  )
  $effect(() => fitIntrus(Math.max(people.length, MIN_PLAYERS)))
</script>

<Page title="Nouvelle partie">
  <Section title="Qui joue ?" help="Touche les joueurs, ou un groupe entier. Il faut au moins {MIN_PLAYERS} joueurs.">
    {#each settings.groups as g (g.id)}
      <Button small variant="ink" onclick={() => (selected = [...g.playerIds])}>👨‍👩‍👧 {g.name}</Button>
    {/each}
    <PlayerPicker players={settings.roster} bind:selected />
    <AddPlayer onadd={add} />
  </Section>

  <Section title="Les intrus" help="Les intrus ont une autre carte que les civils. Les autres joueurs doivent les démasquer.">
    <TileChoice label="Quels intrus ?" options={tiles} bind:value={() => intrusChoice(), chooseIntrus} />
    <Help>{limit}</Help>
    <Help>🥷 Undercover : une carte presque pareille, sans le savoir. 🎩 Mr White : aucune carte, il devine en écoutant.</Help>
    {#if intrusMode() !== 'undercover'}
      <Toggle label="Mr White ne commence jamais" help="Sinon il serait vite repéré." bind:checked={settings.mrWhiteCannotStart} />
    {/if}
  </Section>

  <Section title="Les cartes" help="Ce que les joueurs voient sur leur carte : l'image, le mot, ou les deux.">
    <Segmented label="Affichage des cartes" options={modes} bind:value={settings.pairDisplayMode} />
  </Section>

  <Section title="Les thèmes" help="Choisis des thèmes, ou aucun pour jouer avec toutes les paires.">
    <MultiChips label="Thèmes" selected={settings.selectedCategories} ontoggle={toggleCategory} options={CATEGORIES.map((c) => ({ value: c.id, label: `${c.icon} ${c.label}` }))} />
  </Section>

  <Help>Le mode facile et l'anti-triche se règlent dans les règles.</Help>
  <Button small variant="ink" onclick={() => go('rules')}>⚙️ Règles</Button>
  <Button onclick={() => startGame(people)} disabled={people.length < MIN_PLAYERS}>▶ Jouer ({people.length})</Button>
</Page>
