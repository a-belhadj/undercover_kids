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

<div class="player">
  <Card dim={out}>
    {#if order !== undefined}<span class="order">{order}</span>{/if}
    <Avatar emoji={player.avatarEmoji} color={player.avatarColor} size={44} />
    <span class={['name', { out }]}>{player.name}</span>
    <span class="extra">{@render children?.()}</span>
  </Card>
</div>

<style>
  .order { width: 24px; text-align: center; color: var(--muted); font-size: 18px; }
  /* prénom long sur petit écran : la carte et le rôle passent à la ligne au lieu de déborder */
  .player > :global(.card) { flex-wrap: wrap; column-gap: 8px; }
  .name { flex: 1 1 min-content; min-width: 0; overflow-wrap: break-word; font-size: 18px; }
  .extra { display: flex; align-items: center; gap: 12px; margin-left: auto; }
  .out { text-decoration: line-through; }
</style>
