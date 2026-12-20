<script lang="ts">
  import Avatar from './Avatar.svelte'
  import type { RosterPlayer } from '../types/game'

  interface Props {
    players: RosterPlayer[]
    selected: string[]
  }
  let { players, selected = $bindable() }: Props = $props()

  const toggle = (id: string) => (selected = selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])
</script>

<div class="picks">
  {#each players as p (p.id)}
    <button class={{ on: selected.includes(p.id) }} aria-pressed={selected.includes(p.id)} onclick={() => toggle(p.id)}>
      <Avatar emoji={p.avatarEmoji} color={p.avatarColor} size={52} />
      <span>{p.name}</span>
    </button>
  {/each}
</div>

<style>
  .picks { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  button { background: #fff; border: 3px solid transparent; border-radius: 18px; padding: 8px 2px; display: flex; flex-direction: column; align-items: center; gap: 4px; font-weight: 800; font-size: 13px; }
  .on { border-color: var(--mint); background: var(--mint-soft); }
</style>
