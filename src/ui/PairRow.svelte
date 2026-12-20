<script lang="ts">
  import Card from './Card.svelte'
  import Glyph from './Glyph.svelte'
  import type { EmojiPair } from '../types/game'

  interface Props {
    pair: EmojiPair
    enabled: boolean
    ontoggle: () => void
  }
  let { pair, enabled, ontoggle }: Props = $props()
  const name = $derived(`${pair.civilLabel} vs ${pair.undercoverLabel}`)
</script>

<Card as="label" dim={!enabled}>
  <Glyph value={pair.civil} />
  <Glyph value={pair.undercover} />
  <span class="name">{name}</span>
  <input type="checkbox" checked={enabled} onchange={ontoggle} aria-label={name} />
</Card>

<style>
  .name { flex: 1; font-size: 15px; }
  input { width: 24px; height: 24px; accent-color: var(--mint); }
</style>
