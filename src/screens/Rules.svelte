<script lang="ts">
  import Page from '../ui/Page.svelte'
  import Section from '../ui/Section.svelte'
  import Toggle from '../ui/Toggle.svelte'
  import { settings } from '../state/settings.svelte'
</script>

<Page title="Règles">
  <Section title="Jeu">
    <Toggle label="🐣 Mode facile (affiche le rôle)" help="Chaque carte indique aussi le rôle du joueur." bind:checked={settings.easyMode} />
  </Section>

  <Section title="Anti-triche">
    <Toggle label="👁️ Revoir sa carte" help="Un joueur peut regarder sa carte une nouvelle fois pendant la discussion." bind:checked={settings.antiCheat.allowPeek} />
    <Toggle label="🚨 Alarme quand on revoit" help="Une alarme sonne quand quelqu'un revoit sa carte." bind:checked={settings.antiCheat.peekAlarm} />
    <Toggle label="👀 Tout afficher" help="Permet de montrer toutes les cartes pendant la discussion." bind:checked={settings.antiCheat.allowShowAll} />
    <Toggle label="🚨 Alarme quand on affiche tout" help="Une alarme sonne quand toutes les cartes sont montrées." bind:checked={settings.antiCheat.showAllAlarm} />
  </Section>
</Page>
