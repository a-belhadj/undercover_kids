<script lang="ts">
  import Page from '../ui/Page.svelte'
  import Button from '../ui/Button.svelte'
  import Help from '../ui/Help.svelte'
  import PersonRow from '../ui/PersonRow.svelte'
  import PlayerPicker from '../ui/PlayerPicker.svelte'
  import PlayerEditor from '../ui/PlayerEditor.svelte'
  import AddPlayer from '../ui/AddPlayer.svelte'
  import type { RosterPlayer } from '../types/game'
  import { resolveGroupMembers } from '../lib/resolveGroupMembers'
  import { addPlayer, removeGroup, settings } from '../state/settings.svelte'
  import { back, nav } from '../state/nav.svelte'

  let editing = $state<RosterPlayer | null>(null)
  const group = $derived(settings.groups.find((g) => g.id === nav.groupId))
  const members = $derived(group ? resolveGroupMembers(group.playerIds, settings.roster) : [])

  const others = $derived(settings.roster.filter((p) => !group?.playerIds.includes(p.id)))
  const leave = (id: string) => group && (group.playerIds = group.playerIds.filter((x) => x !== id))
  const add = (name: string, emoji: string, color: string) => group?.playerIds.push(addPlayer(name, emoji, color).id)
  const del = () => {
    if (group) removeGroup(group.id)
    back()
  }
</script>

<Page title={group?.name ?? 'Groupe'}>
  {#each members as p (p.id)}
    <PersonRow person={p} onedit={() => (editing = p)} onremove={() => leave(p.id)} />
  {:else}
    <Help>Aucun joueur. Il en faut au moins 3 pour jouer.</Help>
  {/each}

  <AddPlayer onadd={add} />

  {#if others.length}
    <Help>Ou touche un joueur déjà créé pour l'ajouter à ce groupe.</Help>
    <PlayerPicker players={others} bind:selected={() => [], (ids) => group?.playerIds.push(...ids)} />
  {/if}

  <Button variant="danger" small onclick={del}>🗑️ Supprimer le groupe</Button>
</Page>

{#if editing}<PlayerEditor person={editing} onclose={() => (editing = null)} />{/if}
