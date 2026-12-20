<script lang="ts">
  /** Icône placée devant un texte : léger décalage. */
  let { label = false }: { label?: boolean } = $props()
</script>

<svg class={{ label }} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
  <path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" />
</svg>

<style>
  .label { vertical-align: -4px; margin-right: 6px; }
</style>
