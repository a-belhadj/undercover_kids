<script lang="ts">
  import Button from './Button.svelte'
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
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
    <path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" />
  </svg>
  Partager
</Button>
<TextField bind:value={code} label="Code de configuration" placeholder="Coller un code" />
<Button small onclick={apply} disabled={!code.trim()}>Importer</Button>
{#if message}<p role="status">{message}</p>{/if}

<style>
  svg { vertical-align: -4px; margin-right: 6px; }
  p { color: var(--violet); font-weight: 800; }
</style>
