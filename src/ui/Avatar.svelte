<script lang="ts">
  import Glyph from './Glyph.svelte'
  import { isImageUrl } from '../lib/isImageUrl'

  let { emoji, color, size = 48 }: { emoji: string; color: string; size?: number } = $props()
</script>

<span class="avatar" style="--s:{size}px; background:{color}">
  <Glyph value={emoji} size={isImageUrl(emoji) ? size : size * 0.64} fit="cover" />
</span>

<style>
  .avatar { width: var(--s); height: var(--s); border-radius: 50%; display: grid; place-items: center; flex: none; overflow: hidden; }
</style>
