<script lang="ts">
  import Button from './Button.svelte'
  import IconButton from './IconButton.svelte'
  import Overlay from './Overlay.svelte'
  import PlayerForm from './PlayerForm.svelte'

  let { onadd }: { onadd: (name: string, emoji: string, color: string) => void } = $props()
  let open = $state(false)
</script>

<Button small variant="ink" onclick={() => (open = true)}>＋ Ajouter un joueur</Button>

{#if open}
  <Overlay native onclose={() => (open = false)}>
    <header>
      <span>Nouveau joueur</span>
      <IconButton round label="Fermer" onclick={() => (open = false)}>✕</IconButton>
    </header>
    <PlayerForm {onadd} />
  </Overlay>
{/if}

<style>
  header { display: flex; align-items: center; justify-content: space-between; width: 100%; }
</style>
