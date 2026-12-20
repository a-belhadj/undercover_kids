<script lang="ts">
  import OptionRow from './OptionRow.svelte'

  interface Props {
    value: number
    label: string
    help?: string
    min?: number
    max?: number
  }
  let { value = $bindable(), label, help, min = 0, max = Infinity }: Props = $props()
</script>

<OptionRow {label} {help}>
  <button onclick={() => (value = Math.max(min, value - 1))} aria-label="Moins de {label}">−</button>
  <b>{value}</b>
  <button onclick={() => (value = Math.min(max, value + 1))} aria-label="Plus de {label}">＋</button>
</OptionRow>

<style>
  button { width: 40px; height: 40px; border-radius: 50%; background: var(--violet); color: #fff; font-size: 22px; font-weight: 900; }
  b { min-width: 24px; text-align: center; font-size: 22px; }
</style>
