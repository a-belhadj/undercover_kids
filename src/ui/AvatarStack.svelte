<script lang="ts">
  import Avatar from './Avatar.svelte'
  import Help from './Help.svelte'
  import type { RosterPlayer } from '../types/game'

  let { people, size = 32, empty = '' }: { people: RosterPlayer[]; size?: number; empty?: string } = $props()
</script>

<span class="stack">
  {#each people as p (p.id)}
    <Avatar emoji={p.avatarEmoji} color={p.avatarColor} {size} />
  {:else}
    {#if empty}<Help>{empty}</Help>{/if}
  {/each}
</span>

<style>
  .stack { display: flex; gap: 4px; flex-wrap: wrap; }
</style>
