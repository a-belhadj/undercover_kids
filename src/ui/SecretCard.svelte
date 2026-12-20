<script lang="ts">
  import CardFace from './CardFace.svelte'
  import RoleTag from './RoleTag.svelte'
  import type { PairDisplayMode, Player } from '../types/game'

  interface Props {
    player: Player
    mode: PairDisplayMode
    /** Mode facile : affiche aussi le rôle. */
    easy: boolean
    /** Carte vue : le doigt a glissé sur « J'ai vu » (ou appui sur ce bouton après avoir vu). */
    onconfirm: () => void
    /** Appelé dès que la carte est montrée. */
    onseen?: () => void
  }
  let { player, mode, easy, onconfirm, onseen }: Props = $props()

  let held = $state(false)
  let over = $state(false)
  let seen = $state(false)
  let zone: HTMLElement

  const inZone = (e: PointerEvent) => {
    const r = zone.getBoundingClientRect()
    const m = 16 // marge de tolérance autour de la zone, pour les gros doigts
    return e.clientX >= r.left - m && e.clientX <= r.right + m && e.clientY >= r.top - m && e.clientY <= r.bottom + m
  }
  const down = (e: PointerEvent) => {
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    held = true
    seen = true
    onseen?.()
  }
  const move = (e: PointerEvent) => held && (over = inZone(e))
  const up = (e: PointerEvent) => {
    const drop = held && inZone(e)
    held = over = false
    if (drop) onconfirm()
  }
</script>

<button
  class={['card', { held }]}
  aria-label="Maintiens pour voir ta carte"
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={() => (held = over = false)}
  oncontextmenu={(e) => e.preventDefault()}
>
  {#if held}
    <CardFace emoji={player.emoji} label={player.emojiLabel} {mode} size={96} />
    {#if easy}<RoleTag role={player.role} />{/if}
  {:else}
    <span class="hint">👆</span>
    <b>Maintiens pour voir</b>
  {/if}
</button>

<button bind:this={zone} class={['zone', { over }]} disabled={!seen} onclick={onconfirm}>
  {#if over}✅ Relâche !{:else if held}<span class="arrow">👇</span> Glisse ici quand tu as vu{:else if seen}✅ J'ai vu{:else}Puis glisse ici{/if}
</button>

<style>
  .card { width: 100%; flex: 1 1 0; min-height: 80px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; border-radius: 32px; background: var(--violet); color: #fff; font-size: 24px; box-shadow: 0 8px 0 var(--violet-deep); touch-action: none; user-select: none; -webkit-touch-callout: none; }
  .held { background: #fff; color: var(--ink); box-shadow: 0 8px 0 var(--edge); }
  .hint { font-size: 72px; }
  .zone { width: 100%; flex: none; padding: 16px; border-radius: 24px; background: var(--mint); color: #fff; font-size: 22px; font-weight: 900; box-shadow: 0 6px 0 var(--ink); user-select: none; }
  .zone:disabled { background: var(--track); box-shadow: none; opacity: 0.6; }
  .held ~ .zone:not(.over) { animation: pulse 0.9s ease-in-out infinite; }
  .arrow { display: inline-block; animation: bob 0.6s ease-in-out infinite alternate; }
  @keyframes pulse { 50% { transform: scale(1.03); } }
  @keyframes bob { to { transform: translateY(5px); } }
  .over { transform: scale(1.06); background: var(--ink); }
</style>
