<script lang="ts">
  import type { Snippet } from 'svelte'
  import Avatar from './Avatar.svelte'
  import Card from './Card.svelte'
  import type { RosterPlayer } from '../types/game'

  interface Props {
    player: Pick<RosterPlayer, 'name' | 'avatarEmoji' | 'avatarColor'>
    order?: number
    /** Joueur éliminé : nom barré, rangée atténuée. */
    out?: boolean
    children?: Snippet
  }
  let { player, order, out = false, children }: Props = $props()
</script>

<Card dim={out}>
  {#if order !== undefined}<span class="order">{order}</span>{/if}
  <Avatar emoji={player.avatarEmoji} color={player.avatarColor} size={44} />
  <span class={['name', { out }]}>{player.name}</span>
  {@render children?.()}
</Card>

<style>
  .order { width: 24px; text-align: center; color: var(--muted); font-size: 18px; }
  .name { flex: 1; font-size: 18px; }
  .out { text-decoration: line-through; }
</style>
