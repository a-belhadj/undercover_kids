<script lang="ts">
  import Page from '../ui/Page.svelte'
  import Button from '../ui/Button.svelte'
  import PersonRow from '../ui/PersonRow.svelte'
  import PlayerEditor from '../ui/PlayerEditor.svelte'
  import Help from '../ui/Help.svelte'
  import Panel from '../ui/Panel.svelte'
  import Section from '../ui/Section.svelte'
  import TextField from '../ui/TextField.svelte'
  import { resolveGroupMembers } from '../lib/resolveGroupMembers'
  import type { RosterPlayer } from '../types/game'
  import { addGroup, removePlayer, settings } from '../state/settings.svelte'
  import { go } from '../state/nav.svelte'

  let editing = $state<RosterPlayer | null>(null)
  const loose = $derived(settings.roster.filter((p) => !settings.groups.some((g) => g.playerIds.includes(p.id))))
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
    <Panel title={g.name}>
      {#each resolveGroupMembers(g.playerIds, settings.roster) as p (p.id)}
        <PersonRow person={p} onedit={() => (editing = p)} />
      {:else}
        <Help>Aucun joueur.</Help>
      {/each}
      <Button small variant="ink" onclick={() => go('group', g.id)}>＋ Ajouter / gérer le groupe</Button>
    </Panel>
  {/each}

  {#if loose.length}
    <Panel title="Sans groupe" help="Des joueurs créés au moment de jouer.">
      {#each loose as p (p.id)}
        <PersonRow person={p} onedit={() => (editing = p)} onremove={() => removePlayer(p.id)} />
      {/each}
    </Panel>
  {/if}

  <Section title="Nouveau groupe">
    <form onsubmit={(e) => { e.preventDefault(); create() }}>
      <TextField bind:value={name} label="Nom du groupe" maxlength={20} />
      <Button onclick={create} disabled={!name.trim()}>＋ Créer le groupe</Button>
    </form>
  </Section>
</Page>

{#if editing}<PlayerEditor person={editing} onclose={() => (editing = null)} />{/if}
