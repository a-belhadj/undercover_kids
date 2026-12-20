<script lang="ts">
  let { kind }: { kind: 'close' | 'back' } = $props()
</script>

<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d={kind === 'close' ? 'M6 6l12 12M18 6L6 18' : 'M15 5l-7 7 7 7'} />
</svg>
