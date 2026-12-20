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
  import Stepper from '../ui/Stepper.svelte'
  import Toggle from '../ui/Toggle.svelte'
  import { addPlayer, fitIntrus, intrusMode, maxIntrus, setIntrusMode, setUndercoverCount, settings, toggleCategory, type IntrusMode } from '../state/settings.svelte'

  const MIN_PLAYERS = 3
  const modes = [
    { value: 'both', label: 'Image + mot' },
    { value: 'icon', label: 'Image' },
    { value: 'text', label: 'Mot' },
  ]

  let selected = $state<string[]>([])
  const add = (name: string, emoji: string, color: string) => selected.push(addPlayer(name, emoji, color).id)
  const people = $derived(settings.roster.filter((p) => selected.includes(p.id)))
  const kinds = $derived([
    { value: 'undercover', label: '🥷 Undercover' },
    { value: 'mrwhite', label: '🎩 Mr White' },
    { value: 'random', label: '🎲 Au hasard' },
    { value: 'custom', label: '⚖️ Je choisis', disabled: settings.intrusCount < 2 },
  ])
  const seats = $derived(Math.max(people.length, MIN_PLAYERS))
  const limit = $derived(
    people.length < MIN_PLAYERS
      ? `Choisis d'abord au moins ${MIN_PLAYERS} joueurs.`
      : `Avec ${people.length} joueurs, ${maxIntrus(seats)} intrus au maximum : les civils doivent rester plus nombreux. Plus de joueurs, plus d'intrus possibles.`,
  )
  const kind = $derived(intrusMode())
  const recap = $derived(
    { undercover: `${settings.intrusCount} Undercover`, mrwhite: `${settings.intrusCount} Mr White`, random: 'répartition tirée au sort', custom: `${settings.undercoverCount} Undercover · ${settings.mrWhiteCount} Mr White` }[kind],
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
    <Stepper label="Combien d'intrus ?" help={limit} min={1} max={maxIntrus(seats)} bind:value={settings.intrusCount} />
    <Segmented label="Quels intrus ?" options={kinds} bind:value={() => kind, (v) => setIntrusMode(v as IntrusMode)} />
    {#if kind === 'undercover'}<Help>🥷 Un Undercover reçoit une carte presque pareille, sans le savoir.</Help>{/if}
    {#if kind === 'mrwhite'}<Help>🎩 Mr White ne reçoit aucune carte : il doit deviner en écoutant.</Help>{/if}
    {#if kind === 'random'}<Help>Le jeu tire au sort combien d'Undercover et de Mr White.</Help>{/if}
    {#if kind === 'custom'}
      <Stepper label="🥷 Undercover" min={0} max={settings.intrusCount} bind:value={() => settings.undercoverCount, setUndercoverCount} />
      <Help>🎩 Mr White : {settings.mrWhiteCount}</Help>
    {/if}
    {#if kind !== 'undercover'}
      <Toggle label="Mr White ne commence jamais" help="Sinon il serait vite repéré." bind:checked={settings.mrWhiteCannotStart} />
    {/if}
    <Help><b>{people.length} joueurs · {settings.intrusCount} intrus</b> : {recap}</Help>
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
