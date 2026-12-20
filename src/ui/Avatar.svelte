<script lang="ts">
  import { isImageUrl } from '../lib/isImageUrl'

  let { emoji, color, size = 48 }: { emoji: string; color: string; size?: number } = $props()
</script>

<span class="avatar" style="--s:{size}px; background:{color}">
  {#if isImageUrl(emoji)}<img src={emoji} alt="" draggable="false" />{:else}{emoji}{/if}
</span>

<style>
  .avatar { width: var(--s); height: var(--s); border-radius: 50%; display: grid; place-items: center; font-size: calc(var(--s) * 0.58); flex: none; overflow: hidden; }
  img { width: 100%; height: 100%; object-fit: cover; }
</style>
