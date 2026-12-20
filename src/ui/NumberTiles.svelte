<script lang="ts">
  import Glyph from './Glyph.svelte'

  interface Props {
    label: string
    /** Emoji ou image affichés devant la rangée. */
    icon: string
    values: number[]
    value: number
    onselect: (n: number) => void
  }
  let { label, icon, values, value, onselect }: Props = $props()
</script>

<div class="row">
  <span class="name"><Glyph value={icon} size={26} />{label}</span>
  <div class="tiles" role="radiogroup" aria-label={label}>
    {#each values as n (n)}
      <button role="radio" aria-checked={n === value} class={{ on: n === value }} onclick={() => onselect(n)}>{n}</button>
    {/each}
  </div>
</div>

<style>
  .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; border-radius: var(--radius); background: #fff; box-shadow: var(--lift); }
  .name { display: flex; align-items: center; gap: 8px; font-weight: 800; font-size: 15px; text-align: left; }
  .tiles { display: flex; gap: 6px; flex: none; }
  button { width: 40px; height: 44px; border-radius: 14px; background: var(--bg); border: 3px solid transparent; font-size: 20px; font-weight: 900; }
  .on { background: var(--mint-soft); border-color: var(--mint); }
</style>
