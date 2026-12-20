<script lang="ts">
  import Card from './Card.svelte'
  import Avatar from './Avatar.svelte'
  import IconButton from './IconButton.svelte'
  import type { RosterPlayer } from '../types/game'

  let { person, onremove }: { person: RosterPlayer; onremove: () => void } = $props()
</script>

<Card>
  <Avatar emoji={person.avatarEmoji} color={person.avatarColor} />
  <span class="name">{person.name}</span>
  <IconButton label="Supprimer {person.name}" onclick={onremove}>🗑️</IconButton>
</Card>

<style>
  .name { flex: 1; font-size: 18px; }
</style>
