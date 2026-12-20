<script lang="ts">
  import Help from '../ui/Help.svelte'
  import IconButton from '../ui/IconButton.svelte'
  import Overlay from '../ui/Overlay.svelte'
  import ShareIcon from '../ui/ShareIcon.svelte'
  import Page from '../ui/Page.svelte'
  import PairRow from '../ui/PairRow.svelte'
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

  const current = $derived(byCategory.find((c) => c.id === category)!)

  let sharing = $state(false)
  let track = $state<HTMLElement>()
  const trackIndex = () => Math.round(track!.scrollLeft / track!.clientWidth)

  // Swipe → catégorie active ; le clic sur une icône → saut du rail (sans effet pendant un swipe : l'index est déjà bon).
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

  <nav class="cats" aria-label="Catégories">
    {#each byCategory as k (k.id)}
      <button class={{ on: k.id === category }} aria-label={k.label} aria-current={k.id === category} onclick={() => (category = k.id)}>{k.icon}</button>
    {/each}
  </nav>
  <h2>{current.icon} {current.label} <span>{current.on}/{current.pairs.length}</span></h2>
  <div class="track" bind:this={track} {onscroll}>
    {#each byCategory as c (c.id)}
      <div class="pane">
        <Help>Décoche les paires que tu ne veux pas dans le jeu : elles ne seront jamais tirées.</Help>
        <Toggle label="✅ Toute la catégorie" checked={c.allOn} onchange={() => setPairsEnabled(c.pairs.map((p) => p.id), !c.allOn)} />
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
  .cats { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
  .cats button { padding: 8px 0; border-radius: 14px; background: #fff; font-size: 20px; box-shadow: var(--lift); }
  .cats .on { background: var(--ink); }
  h2 { font-size: 22px; font-weight: 900; }
  h2 span { color: var(--muted); font-size: 16px; margin-left: 6px; }
</style>
