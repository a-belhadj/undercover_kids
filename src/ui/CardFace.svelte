<script lang="ts">
  import Glyph from './Glyph.svelte'
  import { MR_WHITE_ICON } from '../lib/roleLabels'
  import type { PairDisplayMode } from '../types/game'

  interface Props {
    /** `null` pour Mr White, qui n'a pas de carte. */
    emoji: string | null
    label: string | null
    mode: PairDisplayMode
    size?: number
  }
  let { emoji, label, mode, size = 96 }: Props = $props()
</script>

<span class="face">
  {#if emoji === null}
    <Glyph value={MR_WHITE_ICON} {size} />
  {:else}
    {#if mode !== 'text'}<Glyph value={emoji} {size} />{/if}
    {#if mode !== 'icon' && label}<b style="font-size:{Math.max(14, size / 4)}px">{label}</b>{/if}
  {/if}
</span>

<style>
  .face { display: inline-flex; flex-direction: column; align-items: center; gap: 4px; }
</style>
