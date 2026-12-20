<script lang="ts">
  import Page from '../ui/Page.svelte'
  import Help from '../ui/Help.svelte'
  import Section from '../ui/Section.svelte'
  import Segmented from '../ui/Segmented.svelte'
  import Stepper from '../ui/Stepper.svelte'
  import Toggle from '../ui/Toggle.svelte'
  import { settings } from '../state/settings.svelte'

  const modes = [
    { value: 'both', label: 'Image + mot' },
    { value: 'icon', label: 'Image' },
    { value: 'text', label: 'Mot' },
  ]
  const manualSplit = $derived(settings.undercoverEnabled && settings.mrWhiteEnabled && !settings.randomSplit)
</script>

<Page title="Règles">
  <Section title="Intrus">
    <Toggle label="🕵️ Undercover" help="Reçoit une carte presque pareille aux autres, sans le savoir." bind:checked={settings.undercoverEnabled} />
    <Toggle label="🎭 Mr White" help="Ne reçoit aucune carte : il doit deviner en écoutant les autres." bind:checked={settings.mrWhiteEnabled} />
    <Stepper label="Intrus au total" help="Combien de joueurs ont une carte différente." min={1} bind:value={settings.intrusCount} />
    {#if settings.undercoverEnabled && settings.mrWhiteEnabled}
      <Toggle label="🎲 Répartition au hasard" help="Le nombre d'Undercover et de Mr White est tiré au sort." bind:checked={settings.randomSplit} />
    {/if}
    {#if manualSplit}
      <Stepper label="Undercover" help="Nombre d'Undercover parmi les intrus." bind:value={settings.undercoverCount} />
      <Stepper label="Mr White" help="Nombre de Mr White parmi les intrus." bind:value={settings.mrWhiteCount} />
    {/if}
    <Toggle label="Mr White ne commence jamais" help="Il ne parle jamais en premier, sinon il serait vite repéré." bind:checked={settings.mrWhiteCannotStart} />
  </Section>

  <Section title="Jeu">
    <Toggle label="Mode facile (affiche le rôle)" help="Chaque carte indique aussi le rôle du joueur." bind:checked={settings.easyMode} />
    <Help>Ce que les joueurs voient sur leur carte : l'image, le mot, ou les deux.</Help>
    <Segmented label="Affichage des cartes" options={modes} bind:value={settings.pairDisplayMode} />
  </Section>

  <Section title="Anti-triche">
    <Toggle label="Revoir sa carte" help="Un joueur peut regarder sa carte une nouvelle fois pendant la discussion." bind:checked={settings.antiCheat.allowPeek} />
    <Toggle label="Alarme quand on revoit" help="Une alarme sonne quand quelqu'un revoit sa carte." bind:checked={settings.antiCheat.peekAlarm} />
    <Toggle label="Tout afficher" help="Permet de montrer toutes les cartes pendant la discussion." bind:checked={settings.antiCheat.allowShowAll} />
    <Toggle label="Alarme quand on affiche tout" help="Une alarme sonne quand toutes les cartes sont montrées." bind:checked={settings.antiCheat.showAllAlarm} />
  </Section>
</Page>
