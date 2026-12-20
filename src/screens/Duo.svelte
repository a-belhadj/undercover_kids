<script lang="ts">
  import Page from '../ui/Page.svelte'
  import Button from '../ui/Button.svelte'
  import Help from '../ui/Help.svelte'
  import AddPlayer from '../ui/AddPlayer.svelte'
  import PlayerPicker from '../ui/PlayerPicker.svelte'
  import Section from '../ui/Section.svelte'
  import CardModeTiles from '../ui/CardModeTiles.svelte'
  import MultiChips from '../ui/MultiChips.svelte'
  import { CATEGORIES } from '../data/emojiPairs'
  import { startDuo } from '../state/game.svelte'
  import { addPlayer, settings, toggleCategory } from '../state/settings.svelte'

  const add = (name: string, emoji: string, color: string) => settings.duoPlayerIds.push(addPlayer(name, emoji, color).id)
  const people = $derived(settings.roster.filter((p) => settings.duoPlayerIds.includes(p.id)))
</script>

<Page title="À deux">
  <Help>Chacun reçoit une carte : la même, ou les deux côtés d'une paire. Décrivez-vous votre carte, puis répondez chacun en secret : êtes-vous ensemble ? Le meilleur devineur gagne !</Help>

  <Section title="Qui joue ?" help="Choisis exactement 2 joueurs.">
    <PlayerPicker players={settings.roster} bind:selected={settings.duoPlayerIds} />
    <AddPlayer onadd={add} />
  </Section>

  <Section title="Les cartes" help="Ce que les joueurs voient sur leur carte : l'image, le mot, ou les deux.">
    <CardModeTiles bind:value={settings.pairDisplayMode} />
  </Section>

  <Section title="Les thèmes" help="Choisis des thèmes, ou aucun pour jouer avec toutes les paires.">
    <MultiChips label="Thèmes" selected={settings.selectedCategories} ontoggle={toggleCategory} options={CATEGORIES.map((c) => ({ value: c.id, label: `${c.icon} ${c.label}` }))} />
  </Section>

  <Button onclick={() => startDuo(people)} disabled={people.length !== 2}>▶ Jouer ({people.length}/2)</Button>
</Page>
