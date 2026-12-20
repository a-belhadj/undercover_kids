<script lang="ts">
  interface Props {
    options: { value: string; label: string; disabled?: boolean }[]
    value: string
    label: string
  }
  let { options, value = $bindable(), label }: Props = $props()
</script>

<div class="seg" role="radiogroup" aria-label={label}>
  {#each options as o (o.value)}
    <button role="radio" aria-checked={o.value === value} disabled={o.disabled} class={{ on: o.value === value }} onclick={() => (value = o.value)}>{o.label}</button>
  {/each}
</div>

<style>
  .seg { display: flex; flex-wrap: wrap; gap: 8px; flex: none; }
  button { flex: 1 1 40%; padding: 12px 6px; border-radius: 16px; background: #fff; font-weight: 800; box-shadow: var(--lift); }
  button:disabled { opacity: 0.4; }
  .on { background: var(--ink); color: #fff; }
</style>
