<script lang="ts">
  import Page from '../ui/Page.svelte'
  import PairRow from '../ui/PairRow.svelte'
  import Section from '../ui/Section.svelte'
  import Segmented from '../ui/Segmented.svelte'
  import ShareCode from '../ui/ShareCode.svelte'
  import Toggle from '../ui/Toggle.svelte'
  import { CATEGORIES, emojiPairs } from '../data/emojiPairs'
  import { decodePairConfig, encodePairConfig } from '../lib/pairConfig'
  import { setPairsEnabled, settings } from '../state/settings.svelte'

  let category = $state<string>(CATEGORIES[0].id)

  const disabled = $derived(new Set(settings.disabledPairIds))
  const pairs = $derived(emojiPairs.filter((p) => p.category === category))
  const allOn = $derived(pairs.every((p) => !disabled.has(p.id)))

  const importCode = (code: string) => {
    const result = decodePairConfig(code)
    if (result) settings.disabledPairIds = [...result]
    return result !== null
  }
</script>

<Page title="Paires">
  {#snippet extra()}{emojiPairs.length - disabled.size}/{emojiPairs.length}{/snippet}

  <Segmented scroll label="Catégorie" bind:value={category} options={CATEGORIES.map((c) => ({ value: c.id, label: `${c.icon} ${c.label}` }))} />
  <Toggle label="Toute la catégorie" help="Décoche les paires que tu ne veux pas dans le jeu : elles ne seront jamais tirées." checked={allOn} onchange={() => setPairsEnabled(pairs.map((p) => p.id), !allOn)} />
  {#each pairs as p (p.id)}
    <PairRow pair={p} enabled={!disabled.has(p.id)} ontoggle={() => setPairsEnabled([p.id], disabled.has(p.id))} />
  {/each}

  <Section title="Partager" help="Envoie ton code pour retrouver les mêmes paires sur un autre téléphone : colle-le là-bas puis « Importer ».">
    <ShareCode exportCode={() => encodePairConfig(disabled)} {importCode} />
  </Section>
</Page>
