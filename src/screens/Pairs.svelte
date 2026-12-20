<script lang="ts">
  import Page from '../ui/Page.svelte'
  import Button from '../ui/Button.svelte'
  import { CATEGORIES, emojiPairs } from '../data/emojiPairs'
  import { decodePairConfig, encodePairConfig } from '../lib/pairConfig'
  import { isImageUrl } from '../lib/isImageUrl'
  import { setPairsEnabled, settings } from '../state/settings.svelte'

  let category = $state<string>(CATEGORIES[0].id)
  let code = $state('')
  let message = $state('')

  const disabled = $derived(new Set(settings.disabledPairIds))
  const pairs = $derived(emojiPairs.filter((p) => p.category === category))
  const allOn = $derived(pairs.every((p) => !disabled.has(p.id)))

  const share = async () => {
    code = encodePairConfig(disabled)
    try {
      await navigator.clipboard.writeText(code)
      message = 'Code copié'
    } catch {
      message = 'Copie le code ci-dessous'
    }
  }
  const apply = () => {
    const result = decodePairConfig(code)
    if (result) settings.disabledPairIds = [...result]
    message = result ? 'Configuration importée' : 'Code invalide'
  }
</script>

<Page title="Paires">
  {#snippet extra()}{emojiPairs.length - disabled.size}/{emojiPairs.length}{/snippet}

  <div class="chips">
    {#each CATEGORIES as c (c.id)}
      <button class={['chip', { on: c.id === category }]} onclick={() => (category = c.id)}>{c.icon} {c.label}</button>
    {/each}
  </div>
  <p class="help">Décoche les paires que tu ne veux pas dans le jeu. Elles ne seront jamais tirées.</p>
  <label class="all">
    <input type="checkbox" checked={allOn} onchange={() => setPairsEnabled(pairs.map((p) => p.id), !allOn)} />
    Toute la catégorie
  </label>

  {#each pairs as p (p.id)}
    <label class={['pair', { off: disabled.has(p.id) }]}>
      {#each [p.civil, p.undercover] as v (v)}
        {#if isImageUrl(v)}<img src={v} alt="" />{:else}<span class="em">{v}</span>{/if}
      {/each}
      <span class="lbl">{p.civilLabel} vs {p.undercoverLabel}</span>
      <input type="checkbox" checked={!disabled.has(p.id)} onchange={() => setPairsEnabled([p.id], disabled.has(p.id))} aria-label="{p.civilLabel} vs {p.undercoverLabel}" />
    </label>
  {/each}

  <h2>Partager</h2>
  <p class="help">Copie ton code pour retrouver les mêmes paires sur un autre téléphone : colle-le là-bas puis « Importer ».</p>
  <div class="share">
    <Button small variant="ink" onclick={share}>Copier mon code</Button>
    <input bind:value={code} placeholder="Coller un code" aria-label="Code de configuration" />
    <Button small onclick={apply} disabled={!code.trim()}>Importer</Button>
  </div>
  {#if message}<p class="msg" role="status">{message}</p>{/if}
</Page>

<style>
  .help { font-weight: 600; font-size: 13px; color: var(--muted); }
  .chips { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 6px; flex: none; }
  .chip { padding: 8px 14px; border-radius: 99px; background: #fff; font-weight: 800; white-space: nowrap; box-shadow: 0 3px 0 #e4dcc8; }
  .chip.on { background: var(--ink); color: #fff; }
  .all { font-weight: 800; color: var(--muted); display: flex; align-items: center; gap: 8px; }
  .pair { display: flex; align-items: center; gap: 10px; background: #fff; border-radius: 20px; padding: 10px 14px; box-shadow: 0 3px 0 #e4dcc8; }
  .pair.off { opacity: 0.55; }
  .em { font-size: 30px; }
  img { width: 32px; height: 32px; object-fit: contain; }
  .lbl { flex: 1; font-weight: 800; font-size: 15px; }
  input[type='checkbox'] { width: 24px; height: 24px; accent-color: var(--mint); }
  h2 { font-size: 20px; font-weight: 900; margin-top: 12px; }
  .share { display: flex; flex-direction: column; gap: 8px; align-items: stretch; }
  .share input { border: 3px solid #e4dcc8; border-radius: 14px; padding: 10px; font-weight: 700; background: #fff; }
  .msg { color: var(--violet); font-weight: 800; }
</style>
