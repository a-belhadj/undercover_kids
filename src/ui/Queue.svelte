<script lang="ts">
  import Avatar from './Avatar.svelte'
  import type { RosterPlayer } from '../types/game'

  interface Props {
    players: RosterPlayer[]
    done: number[]
    current: number
    onpick: (index: number) => void
  }
  let { players, done, current, onpick }: Props = $props()
</script>

<div class="queue">
  {#each players as p, i (i)}
    <button class={{ current: i === current, done: done.includes(i) }} aria-label={p.name} disabled={done.includes(i)} onclick={() => onpick(i)}>
      <Avatar emoji={p.avatarEmoji} color={p.avatarColor} size={40} />
      {#if done.includes(i)}<span class="check">✓</span>{/if}
    </button>
  {/each}
</div>

<style>
  .queue { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
  button { position: relative; border-radius: 50%; border: 3px solid transparent; padding: 0; background: none; }
  .current { border-color: var(--ink); }
  .done { opacity: 0.45; }
  .check { position: absolute; right: -4px; bottom: -4px; background: var(--mint); color: #fff; width: 18px; height: 18px; border-radius: 50%; font-size: 12px; display: grid; place-items: center; }
</style>
