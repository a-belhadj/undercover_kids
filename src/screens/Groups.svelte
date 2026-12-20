<script lang="ts">
  import Page from '../ui/Page.svelte'
  import Button from '../ui/Button.svelte'
  import Card from '../ui/Card.svelte'
  import AvatarStack from '../ui/AvatarStack.svelte'
  import Help from '../ui/Help.svelte'
  import Section from '../ui/Section.svelte'
  import TextField from '../ui/TextField.svelte'
  import { resolveGroupMembers } from '../lib/resolveGroupMembers'
  import { addGroup, settings } from '../state/settings.svelte'
  import { go } from '../state/nav.svelte'

  let name = $state('')
  const create = () => {
    if (!name.trim()) return
    const g = addGroup(name, [])
    name = ''
    go('group', g.id)
  }
</script>

<Page title="Joueurs">
  <Help>Les joueurs vivent dans des groupes : la famille, la classe, les copains… Crée un groupe, puis ajoute-y des joueurs.</Help>
  {#each settings.groups as g (g.id)}
    <Card as="button" onclick={() => go('group', g.id)}>
      <span class="col"><b>{g.name}</b><AvatarStack people={resolveGroupMembers(g.playerIds, settings.roster)} empty="Aucun joueur" /></span>
    </Card>
  {/each}

  <Section title="Nouveau groupe">
    <form onsubmit={(e) => { e.preventDefault(); create() }}>
      <TextField bind:value={name} label="Nom du groupe" maxlength={20} />
      <Button onclick={create} disabled={!name.trim()}>＋ Créer le groupe</Button>
    </form>
  </Section>
</Page>

<style>
  .col { display: flex; flex-direction: column; gap: 6px; font-size: 18px; }
</style>
