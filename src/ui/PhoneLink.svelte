<script lang="ts">
  import { renderSVG } from 'uqr'
  import Button from './Button.svelte'
  import Help from './Help.svelte'
  import Overlay from './Overlay.svelte'
  import ShareIcon from './ShareIcon.svelte'

  let { name, link, ondone }: { name: string; link: string; ondone: () => void } = $props()

  let message = $state('')
  const src = $derived(`data:image/svg+xml;utf8,${encodeURIComponent(renderSVG(link, { border: 2 }))}`)

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: `Carte de ${name}`, url: link })
      else {
        await navigator.clipboard.writeText(link)
        message = 'Lien copié'
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') message = 'Partage impossible, scanne le QR code'
    }
  }
</script>

<!-- pas de fermeture par un appui à côté : le lien ne peut pas être réaffiché -->
<Overlay onclose={() => {}}>
  <p>{name}, scanne avec ton téléphone</p>
  <img {src} alt="QR code de {name}" />
  <Button small variant="ink" onclick={share}><ShareIcon label /> Partager</Button>
  {#if message}<p role="status">{message}</p>{/if}
  <Help>Une fois fermé, ce QR code ne pourra plus être affiché.</Help>
  <Button onclick={ondone}>✅ C'est fait</Button>
</Overlay>

<style>
  img { width: min(280px, 100%, 40dvh); aspect-ratio: 1; border-radius: 16px; }
</style>
