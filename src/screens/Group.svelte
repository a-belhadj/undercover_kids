<script lang="ts">
  import Page from '../ui/Page.svelte'
  import Button from '../ui/Button.svelte'
  import Help from '../ui/Help.svelte'
  import PersonRow from '../ui/PersonRow.svelte'
  import PlayerEditor from '../ui/PlayerEditor.svelte'
  import PlayerForm from '../ui/PlayerForm.svelte'
  import Section from '../ui/Section.svelte'
  import type { RosterPlayer } from '../types/game'
  import { resolveGroupMembers } from '../lib/resolveGroupMembers'
  import { addPlayer, removeGroup, removePlayer, settings } from '../state/settings.svelte'
  import { back, nav } from '../state/nav.svelte'

  let editing = $state<RosterPlayer | null>(null)
  const group = $derived(settings.groups.find((g) => g.id === nav.groupId))
  const members = $derived(group ? resolveGroupMembers(group.playerIds, settings.roster) : [])

  const add = (name: string, emoji: string, color: string) => group?.playerIds.push(addPlayer(name, emoji, color).id)
  const del = () => {
    if (group) removeGroup(group.id)
    back()
  }
</script>

<Page title={group?.name ?? 'Groupe'}>
  {#each members as p (p.id)}
    <PersonRow person={p} onedit={() => (editing = p)} onremove={() => removePlayer(p.id)} />
  {:else}
    <Help>Aucun joueur. Il en faut au moins 3 pour jouer.</Help>
  {/each}

  <Section title="Nouveau joueur" help="Choisis un prénom, un animal ou un héros, puis une couleur.">
    <PlayerForm onadd={add} />
  </Section>

  <Button variant="danger" small onclick={del}>🗑️ Supprimer le groupe</Button>
</Page>

{#if editing}<PlayerEditor person={editing} onclose={() => (editing = null)} />{/if}
