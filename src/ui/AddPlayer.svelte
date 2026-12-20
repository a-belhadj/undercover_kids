<script lang="ts">
  import Button from './Button.svelte'
  import Overlay from './Overlay.svelte'
  import PlayerForm from './PlayerForm.svelte'

  let { onadd }: { onadd: (name: string, emoji: string, color: string) => void } = $props()
  let open = $state(false)
</script>

<Button small variant="ink" onclick={() => (open = true)}>＋ Ajouter un joueur</Button>

{#if open}
  <Overlay native onclose={() => (open = false)}>
    <p>Nouveau joueur</p>
    <PlayerForm {onadd} />
    <Button variant="ink" small onclick={() => (open = false)}>✅ Terminé</Button>
  </Overlay>
{/if}
