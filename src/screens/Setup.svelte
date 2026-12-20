<script lang="ts">
  import Page from '../ui/Page.svelte'
  import Button from '../ui/Button.svelte'
  import Help from '../ui/Help.svelte'
  import MultiChips from '../ui/MultiChips.svelte'
  import PlayerForm from '../ui/PlayerForm.svelte'
  import PlayerPicker from '../ui/PlayerPicker.svelte'
  import Section from '../ui/Section.svelte'
  import Segmented from '../ui/Segmented.svelte'
  import { CATEGORIES } from '../data/emojiPairs'
  import { startGame } from '../state/game.svelte'
  import { go } from '../state/nav.svelte'
  import { addPlayer, settings, toggleCategory } from '../state/settings.svelte'

  const MIN_PLAYERS = 3
  const modes = [
    { value: 'both', label: 'Image + mot' },
    { value: 'icon', label: 'Image' },
    { value: 'text', label: 'Mot' },
  ]

  let selected = $state<string[]>([])
  const add = (name: string, emoji: string, color: string) => selected.push(addPlayer(name, emoji, color).id)
  const people = $derived(settings.roster.filter((p) => selected.includes(p.id)))
</script>

<Page title="Nouvelle partie">
  <Section title="Qui joue ?" help="Touche les joueurs, ou un groupe entier. Il faut au moins {MIN_PLAYERS} joueurs.">
    {#each settings.groups as g (g.id)}
      <Button small variant="ink" onclick={() => (selected = [...g.playerIds])}>👨‍👩‍👧 {g.name}</Button>
    {/each}
    <PlayerPicker players={settings.roster} bind:selected />
  </Section>

  <Section title="Nouveau joueur" help="Ajoute un joueur : il est choisi tout de suite pour cette partie.">
    <PlayerForm onadd={add} />
  </Section>

  <Section title="Les cartes" help="Ce que les joueurs voient sur leur carte : l'image, le mot, ou les deux.">
    <Segmented label="Affichage des cartes" options={modes} bind:value={settings.pairDisplayMode} />
  </Section>

  <Section title="Les thèmes" help="Choisis des thèmes, ou aucun pour jouer avec toutes les paires.">
    <MultiChips label="Thèmes" selected={settings.selectedCategories} ontoggle={toggleCategory} options={CATEGORIES.map((c) => ({ value: c.id, label: `${c.icon} ${c.label}` }))} />
  </Section>

  <Help>Les rôles (Undercover, Mr White) et l'anti-triche se règlent dans les règles.</Help>
  <Button small variant="ink" onclick={() => go('rules')}>⚙️ Règles</Button>
  <Button onclick={() => startGame(people)} disabled={people.length < MIN_PLAYERS}>▶ Jouer ({people.length})</Button>
</Page>
