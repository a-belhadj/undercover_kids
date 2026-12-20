<script lang="ts">
  import Avatar from './Avatar.svelte'
  import IconButton from './IconButton.svelte'
  import type { RosterPlayer } from '../types/game'

  let { person, onedit, onremove }: { person: RosterPlayer; onedit: () => void; onremove?: () => void } = $props()
</script>

<div class="row">
  <Avatar emoji={person.avatarEmoji} color={person.avatarColor} size={32} />
  <span class="name">{person.name}</span>
  <IconButton label="Modifier {person.name}" onclick={onedit}>✏️</IconButton>
  {#if onremove}<IconButton label="Supprimer {person.name}" onclick={onremove}>🗑️</IconButton>{/if}
</div>

<style>
  .row { display: flex; align-items: center; gap: 10px; padding: 4px 8px; border-radius: 14px; background: var(--card); font-weight: 800; box-shadow: var(--lift); }
  .name { flex: 1; font-size: 16px; }
</style>
