<script lang="ts">
  import Help from '../ui/Help.svelte'
  import IconButton from '../ui/IconButton.svelte'
  import Overlay from '../ui/Overlay.svelte'
  import ShareIcon from '../ui/ShareIcon.svelte'
  import Page from '../ui/Page.svelte'
  import PairRow from '../ui/PairRow.svelte'
  import Segmented from '../ui/Segmented.svelte'
  import ShareCode from '../ui/ShareCode.svelte'
  import Toggle from '../ui/Toggle.svelte'
  import { CATEGORIES, emojiPairs } from '../data/emojiPairs'
  import { decodePairConfig, encodePairConfig } from '../lib/pairConfig'
  import { setPairsEnabled, settings } from '../state/settings.svelte'

  let category = $state<string>(CATEGORIES[0].id)

  const disabled = $derived(new Set(settings.disabledPairIds))
  const byCategory = $derived(
    CATEGORIES.map((c) => {
      const pairs = emojiPairs.filter((p) => p.category === c.id)
      const on = pairs.filter((p) => !disabled.has(p.id)).length
      return { ...c, pairs, on, allOn: on === pairs.length }
    }),
  )

  let sharing = $state(false)
  let track = $state<HTMLElement>()
  const trackIndex = () => Math.round(track!.scrollLeft / track!.clientWidth)

  // Swipe → pastille ; le clic sur une pastille → saut du rail (sans effet pendant un swipe : l'index est déjà bon).
  const onscroll = () => {
    const c = CATEGORIES[trackIndex()]
    if (c) category = c.id
  }
  $effect(() => {
    const i = CATEGORIES.findIndex((c) => c.id === category)
    if (track && trackIndex() !== i) track.scrollTo({ left: i * track.clientWidth })
  })

  const importCode = (code: string) => {
    const result = decodePairConfig(code)
    if (result) settings.disabledPairIds = [...result]
    return result !== null
  }
</script>

<Page title="Paires">
  {#snippet extra()}{emojiPairs.length - disabled.size}/{emojiPairs.length}
    <IconButton label="Partager" onclick={() => (sharing = true)}><ShareIcon /></IconButton>
  {/snippet}

  <Segmented scroll label="Catégorie" bind:value={category} options={byCategory.map((c) => ({ value: c.id, label: `${c.icon} ${c.label} ${c.on}/${c.pairs.length}` }))} />
  <div class="track" bind:this={track} {onscroll}>
    {#each byCategory as c (c.id)}
      <div class="pane">
        <Help>Décoche les paires que tu ne veux pas dans le jeu : elles ne seront jamais tirées.</Help>
        <Toggle label="Toute la catégorie" checked={c.allOn} onchange={() => setPairsEnabled(c.pairs.map((p) => p.id), !c.allOn)} />
        {#each c.pairs as p (p.id)}
          <PairRow pair={p} enabled={!disabled.has(p.id)} ontoggle={() => setPairsEnabled([p.id], disabled.has(p.id))} />
        {/each}
      </div>
    {/each}
  </div>
</Page>

{#if sharing}
  <Overlay native onclose={() => (sharing = false)}>
    <h2>Partager</h2>
    <Help>Envoie ton code pour retrouver les mêmes paires sur un autre téléphone : colle-le là-bas puis « Importer ».</Help>
    <ShareCode exportCode={() => encodePairConfig(disabled)} {importCode} />
  </Overlay>
{/if}

<style>
  .track { flex: 1; min-height: 0; margin: 0 -20px -28px; display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
  .pane { overscroll-behavior-x: auto; flex: 0 0 100%; scroll-snap-align: start; scroll-snap-stop: always; overflow-y: auto; padding: 0 20px 48px; display: flex; flex-direction: column; gap: 12px; }
</style>
