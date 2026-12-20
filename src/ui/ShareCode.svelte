<script lang="ts">
  import Button from './Button.svelte'
  import ShareIcon from './ShareIcon.svelte'
  import TextField from './TextField.svelte'

  interface Props {
    /** Code à copier. */
    exportCode: () => string
    /** Applique un code collé ; false s'il est invalide. */
    importCode: (code: string) => boolean
  }
  let { exportCode, importCode }: Props = $props()

  let code = $state('')
  let message = $state('')

  // Feuille de partage native du téléphone ; à défaut (ordinateur), copie dans le presse-papiers.
  const share = async () => {
    code = exportCode()
    try {
      if (navigator.share) await navigator.share({ title: 'Undercover Kids', text: code })
      else {
        await navigator.clipboard.writeText(code)
        message = 'Code copié'
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') message = 'Copie le code ci-dessous'
    }
  }
  const apply = () => (message = importCode(code) ? 'Configuration importée' : 'Code invalide')
</script>

<Button small variant="ink" onclick={share}>
  <ShareIcon label />
  Partager
</Button>
<TextField bind:value={code} label="Code de configuration" placeholder="Coller un code" />
<Button small onclick={apply} disabled={!code.trim()}>📥 Importer</Button>
{#if message}<p role="status">{message}</p>{/if}

<style>
  p { color: var(--violet); font-weight: 800; }
</style>
