<script lang="ts">
  import Page from '../ui/Page.svelte'
  import Button from '../ui/Button.svelte'
  import Help from '../ui/Help.svelte'
  import MultiChips from '../ui/MultiChips.svelte'
  import AddPlayer from '../ui/AddPlayer.svelte'
  import PlayerPicker from '../ui/PlayerPicker.svelte'
  import Glyph from '../ui/Glyph.svelte'
  import Section from '../ui/Section.svelte'
  import CardModeTiles from '../ui/CardModeTiles.svelte'
  import { MR_WHITE_ICON } from '../lib/roleLabels'
  import { CATEGORIES } from '../data/emojiPairs'
  import { maxIntrus } from '../logic/roles'
  import { startGame } from '../state/game.svelte'
  import { go } from '../state/nav.svelte'
  import NumberTiles from '../ui/NumberTiles.svelte'
  import Toggle from '../ui/Toggle.svelte'
  import { addPlayer, fitIntrus, intrusTotal, setIntrusTotal, setMrWhiteCount, setRandomSplit, setUndercoverCount, settings, toggleCategory } from '../state/settings.svelte'

  const MIN_PLAYERS = 3

  const add = (name: string, emoji: string, color: string) => settings.selectedPlayerIds.push(addPlayer(name, emoji, color).id)
  const people = $derived(settings.roster.filter((p) => settings.selectedPlayerIds.includes(p.id)))
  const seats = $derived(Math.max(people.length, MIN_PLAYERS))
  const max = $derived(maxIntrus(seats))
  const digits = $derived(Array.from({ length: max + 1 }, (_, i) => i))
  const total = $derived(intrusTotal())
  const civils = $derived(seats - total)
  const recap = $derived(
    people.length < MIN_PLAYERS
      ? `Choisis d'abord au moins ${MIN_PLAYERS} joueurs.`
      : settings.randomSplit
        ? `${people.length} joueurs : ${civils} civils · ${total} intrus tirés au sort (Undercover ou Mr White)`
        : `${people.length} joueurs : ${civils} civils · ${settings.undercoverCount} Undercover · ${settings.mrWhiteCount} Mr White`,
  )
  $effect(() => fitIntrus(Math.max(people.length, MIN_PLAYERS)))
</script>

<Page title="Nouvelle partie">
  <Section title="Qui joue ?" help="Touche les joueurs, ou un groupe entier. Il faut au moins {MIN_PLAYERS} joueurs.">
    {#each settings.groups as g (g.id)}
      <Button small variant="ink" onclick={() => (settings.selectedPlayerIds = [...g.playerIds])}>👨‍👩‍👧 {g.name}</Button>
    {/each}
    <PlayerPicker players={settings.roster} bind:selected={settings.selectedPlayerIds} />
    <AddPlayer onadd={add} />
  </Section>

  <Section title="Les intrus" help="Les intrus ont une autre carte que les civils. Les autres joueurs doivent les démasquer.">
    {#if settings.randomSplit}
      <NumberTiles label="Intrus" icon="🎲" values={digits.slice(1)} value={total} onselect={setIntrusTotal} />
    {:else}
      <NumberTiles label="Undercover" icon="🥷" values={digits} value={settings.undercoverCount} onselect={(n) => setUndercoverCount(n, seats)} />
      <NumberTiles label="Mr White" icon={MR_WHITE_ICON} values={digits} value={settings.mrWhiteCount} onselect={(n) => setMrWhiteCount(n, seats)} />
    {/if}
    <Toggle label="🎲 Répartition surprise" help="Le jeu tire au sort qui est Undercover ou Mr White." bind:checked={() => settings.randomSplit, setRandomSplit} />
    <Help><b>{recap}</b></Help>
    <Help>Maximum {max} intrus pour {seats} joueurs : les civils doivent rester plus nombreux. Quand tu changes un rôle, l'autre s'ajuste.</Help>
    <Help>🥷 Undercover : une carte presque pareille, sans le savoir.</Help>
    <Help><Glyph value={MR_WHITE_ICON} size={14} /> Mr White : aucune carte, il devine en écoutant.</Help>
    {#if settings.randomSplit || settings.mrWhiteCount > 0}
      <Toggle label="🙅 Mr White ne commence jamais" help="Sinon il serait vite repéré." bind:checked={settings.mrWhiteCannotStart} />
    {/if}
  </Section>

  <Section title="Les cartes" help="Ce que les joueurs voient sur leur carte : l'image, le mot, ou les deux.">
    <CardModeTiles bind:value={settings.pairDisplayMode} />
  </Section>

  <Section title="Les thèmes" help="Choisis des thèmes, ou aucun pour jouer avec toutes les paires.">
    <MultiChips label="Thèmes" selected={settings.selectedCategories} ontoggle={toggleCategory} options={CATEGORIES.map((c) => ({ value: c.id, label: `${c.icon} ${c.label}` }))} />
  </Section>

  <Help>Le mode facile et l'anti-triche se règlent dans les règles.</Help>
  <Button small variant="ink" onclick={() => go('rules')}>⚙️ Règles</Button>
  <Button onclick={() => startGame(people)} disabled={people.length < MIN_PLAYERS}>▶ Jouer ({people.length})</Button>
</Page>
