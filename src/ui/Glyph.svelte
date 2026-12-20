<script lang="ts">
  import { isImageUrl } from '../lib/isImageUrl'

  interface Props {
    /** Un emoji ou l'URL d'une image. */
    value: string
    size?: number
    fit?: 'contain' | 'cover'
  }
  let { value, size = 32, fit = 'contain' }: Props = $props()
</script>

<span class="glyph" style="--s:{size}px">
  {#if isImageUrl(value)}<img src={value} alt="" draggable="false" style="object-fit:{fit}" />{:else}{value}{/if}
</span>

<style>
  .glyph { width: var(--s); height: var(--s); display: inline-grid; vertical-align: middle; place-items: center; font-size: calc(var(--s) * 0.9); line-height: 1; flex: none; }
  img { width: 100%; height: 100%; }
</style>
