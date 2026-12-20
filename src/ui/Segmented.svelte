<script lang="ts">
  interface Props {
    options: { value: string; label: string; disabled?: boolean }[]
    value: string
    label: string
    /** Défile horizontalement au lieu de se partager la largeur (nombreuses options). */
    scroll?: boolean
  }
  let { options, value = $bindable(), label, scroll = false }: Props = $props()
  let root = $state<HTMLElement>()

  // La pastille active reste centrée (utile quand un swipe change la valeur).
  $effect(() => {
    if (scroll && value) root?.querySelector('.on')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
  })
</script>

<div bind:this={root} class={['seg', { scroll }]} role="radiogroup" aria-label={label}>
  {#each options as o (o.value)}
    <button role="radio" aria-checked={o.value === value} disabled={o.disabled} class={{ on: o.value === value }} onclick={() => (value = o.value)}>{o.label}</button>
  {/each}
</div>

<style>
  .seg { display: flex; flex-wrap: wrap; gap: 8px; flex: none; }
  button { flex: 1 1 40%; padding: 12px 6px; border-radius: 16px; background: #fff; font-weight: 800; box-shadow: var(--lift); }
  button:disabled { opacity: 0.4; }
  .on { background: var(--ink); color: #fff; }
  .scroll { flex-wrap: nowrap; overflow-x: auto; padding-bottom: 6px; scroll-snap-type: x mandatory; scroll-padding-inline: 4px; }
  .scroll button { flex: none; padding: 8px 14px; border-radius: 99px; white-space: nowrap; scroll-snap-align: center; }
</style>
