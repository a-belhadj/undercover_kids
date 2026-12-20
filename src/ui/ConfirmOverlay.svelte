<script lang="ts">
  import Button from './Button.svelte'
  import Overlay from './Overlay.svelte'

  interface Props {
    message: string
    icon?: string
    confirmLabel: string
    danger?: boolean
    onconfirm: () => void
    oncancel: () => void
  }
  let { message, icon = '❓', confirmLabel, danger = false, onconfirm, oncancel }: Props = $props()
</script>

<Overlay onclose={oncancel}>
  <p>{message}</p>
  <span class="icon">{icon}</span>
  <Button variant={danger ? 'danger' : 'primary'} onclick={onconfirm}>{confirmLabel}</Button>
  <Button variant="ink" small onclick={oncancel}>↩️ Annuler</Button>
</Overlay>

<style>
  .icon { font-size: 64px; }
</style>
