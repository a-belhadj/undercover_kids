<script lang="ts">
  import OptionRow from './OptionRow.svelte'

  interface Props {
    checked?: boolean
    label: string
    help?: string
    onchange?: () => void
  }
  let { checked = $bindable(false), label, help, onchange }: Props = $props()
</script>

<OptionRow {label} {help} as="label">
  <span class="switch">
    <input type="checkbox" role="switch" bind:checked {onchange} />
    <i aria-hidden="true"></i>
  </span>
</OptionRow>

<style>
  /* bloc conteneur de la case cachée : sinon elle se positionne par rapport à la page et l'élargit */
  .switch { position: relative; display: flex; flex: none; }
  input { position: absolute; opacity: 0; pointer-events: none; }
  i { width: 52px; height: 30px; border-radius: 99px; background: var(--track); position: relative; flex: none; transition: background 0.15s; }
  i::after { content: ''; position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: transform 0.15s; }
  input:checked + i { background: var(--mint); }
  input:checked + i::after { transform: translateX(22px); }
  input:focus-visible + i { outline: 3px solid var(--violet); }
</style>
