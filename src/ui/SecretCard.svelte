<script lang="ts">
  import CardFace from './CardFace.svelte'
  import RoleTag from './RoleTag.svelte'
  import type { PairDisplayMode, Player } from '../types/game'

  interface Props {
    player: Pick<Player, 'emoji' | 'emojiLabel' | 'role'>
    mode: PairDisplayMode
    /** Mode facile : affiche aussi le rôle. */
    easy: boolean
    /** Appui sur « J'ai vu », possible une fois la carte soulevée à moitié. */
    onconfirm: () => void
    /** Appelé dès que la carte est vue (soulevée à moitié). */
    onseen?: () => void
  }
  let { player, mode, easy, onconfirm, onseen }: Props = $props()

  let height = $state(0)
  let lift = $state(0) // hauteur dont le cache est soulevé, en px
  let dragging = $state(false)
  let seen = $state(false)
  let startY = 0

  const setLift = (px: number) => {
    lift = Math.max(0, Math.min(px, height))
    if (!seen && lift > height / 2) {
      seen = true
      navigator.vibrate?.(15)
      onseen?.()
    }
  }
  const down = (e: PointerEvent) => {
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    dragging = true
    startY = e.clientY
  }
  const move = (e: PointerEvent) => dragging && setLift(startY - e.clientY)
  const drop = () => {
    dragging = false
    lift = 0
  }
  // Clavier : maintenir Espace/Entrée soulève tout le cache, relâcher le referme.
  const keydown = (e: KeyboardEvent) => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    if (!e.repeat) setLift(height)
  }
  const keyup = (e: KeyboardEvent) => (e.key === ' ' || e.key === 'Enter') && drop()
</script>

<button
  class="card"
  bind:clientHeight={height}
  aria-label="Glisse vers le haut pour voir ta carte"
  onpointerdown={down}
  onpointermove={move}
  onpointerup={drop}
  onpointercancel={drop}
  onkeydown={keydown}
  onkeyup={keyup}
  oncontextmenu={(e) => e.preventDefault()}
>
  <!-- le secret n'existe dans le DOM que pendant qu'on soulève le cache -->
  {#if lift > 0}
    <span class="secret">
      <CardFace emoji={player.emoji} label={player.emojiLabel} {mode} size={96} />
      {#if easy}<RoleTag role={player.role} />{/if}
    </span>
  {/if}
  <span class={['cover', { dragging }]} style:transform="translateY({-lift}px)">
    <span class="hint">👆</span>
    <b>Glisse vers le haut</b>
  </span>
</button>

<button class="done" disabled={!seen} onclick={onconfirm}>{seen ? "✅ J'ai vu" : 'Soulève la carte pour la voir'}</button>

<style>
  .card { position: relative; overflow: hidden; width: 100%; flex: 1 1 0; min-height: 80px; border-radius: 32px; background: #fff; color: var(--ink); font-size: 24px; touch-action: none; user-select: none; -webkit-touch-callout: none; }
  .secret, .cover { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; }
  .cover { background: var(--violet); color: #fff; border-radius: 32px; transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1); }
  .cover.dragging { transition: none; }
  .hint { font-size: 72px; animation: rise 0.9s ease-in-out infinite alternate; }
  .done { width: 100%; flex: none; padding: 16px; border-radius: 24px; background: var(--mint); color: #fff; font-size: 22px; font-weight: 900; box-shadow: 0 6px 0 var(--ink); user-select: none; }
  .done:disabled { background: var(--track); box-shadow: none; opacity: 0.6; }
  @keyframes rise { to { transform: translateY(-8px); } }
  @media (prefers-reduced-motion: reduce) {
    .cover { transition: none; }
    .hint { animation: none; }
  }
</style>
