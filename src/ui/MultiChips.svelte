<script lang="ts">
  interface Props {
    options: { value: string; label: string }[]
    selected: string[]
    label: string
    ontoggle: (value: string) => void
  }
  let { options, selected, label, ontoggle }: Props = $props()
</script>

<div class="chips" role="group" aria-label={label}>
  {#each options as o (o.value)}
    <button class={{ on: selected.includes(o.value) }} aria-pressed={selected.includes(o.value)} onclick={() => ontoggle(o.value)}>{o.label}</button>
  {/each}
</div>

<style>
  .chips { display: flex; flex-wrap: wrap; gap: 8px; }
  button { padding: 8px 14px; border-radius: 99px; background: #fff; font-weight: 800; box-shadow: var(--lift); }
  .on { background: var(--ink); color: #fff; }
</style>
