<script lang="ts">
  import CardFace from './CardFace.svelte'
  import RoleTag from './RoleTag.svelte'
  import type { PairDisplayMode, Player } from '../types/game'

  interface Props {
    player: Player
    mode: PairDisplayMode
    /** Mode facile : affiche aussi le rôle. */
    easy: boolean
    /** Appelé quand la carte est vue (première pression). */
    onseen?: () => void
  }
  let { player, mode, easy, onseen }: Props = $props()

  let held = $state(false)
  const show = () => {
    held = true
    onseen?.()
  }
  const hide = () => (held = false)
</script>

<button
  class={['card', { held }]}
  aria-label="Maintiens pour voir ta carte"
  onpointerdown={show}
  onpointerup={hide}
  onpointercancel={hide}
  onpointerleave={hide}
  onkeydown={(e) => (e.key === ' ' || e.key === 'Enter') && show()}
  onkeyup={hide}
  oncontextmenu={(e) => e.preventDefault()}
>
  {#if held}
    <CardFace emoji={player.emoji} label={player.emojiLabel} {mode} size={120} />
    {#if easy}<RoleTag role={player.role} />{/if}
  {:else}
    <span class="hint">👆</span>
    <b>Maintiens pour voir</b>
  {/if}
</button>

<style>
  .card { width: 100%; min-height: 280px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; border-radius: 32px; background: var(--violet); color: #fff; font-size: 24px; box-shadow: 0 8px 0 var(--violet-deep); touch-action: none; user-select: none; -webkit-touch-callout: none; }
  .held { background: #fff; color: var(--ink); box-shadow: 0 8px 0 var(--edge); }
  .hint { font-size: 72px; }
</style>
