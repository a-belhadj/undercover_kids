<script lang="ts">
  import Card from './Card.svelte'
  import Avatar from './Avatar.svelte'
  import IconButton from './IconButton.svelte'
  import type { RosterPlayer } from '../types/game'

  let { person, onedit, onremove }: { person: RosterPlayer; onedit: () => void; onremove?: () => void } = $props()
</script>

<Card>
  <Avatar emoji={person.avatarEmoji} color={person.avatarColor} />
  <span class="name">{person.name}</span>
  <IconButton label="Modifier {person.name}" onclick={onedit}>✏️</IconButton>
  {#if onremove}<IconButton label="Supprimer {person.name}" onclick={onremove}>🗑️</IconButton>{/if}
</Card>

<style>
  .name { flex: 1; font-size: 18px; }
</style>
