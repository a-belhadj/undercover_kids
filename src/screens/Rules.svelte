<script lang="ts">
  import Page from '../ui/Page.svelte'
  import Toggle from '../ui/Toggle.svelte'
  import { settings } from '../state/settings.svelte'
  import type { PairDisplayMode } from '../types/game'

  const modes: { value: PairDisplayMode; label: string }[] = [
    { value: 'both', label: 'Image + mot' },
    { value: 'icon', label: 'Image' },
    { value: 'text', label: 'Mot' },
  ]
  const manualSplit = $derived(settings.undercoverEnabled && settings.mrWhiteEnabled && !settings.randomSplit)
  const step = (key: 'intrusCount' | 'undercoverCount' | 'mrWhiteCount', d: number) => {
    settings[key] = Math.max(key === 'intrusCount' ? 1 : 0, settings[key] + d)
  }
</script>

{#snippet counter(label: string, key: 'intrusCount' | 'undercoverCount' | 'mrWhiteCount', help: string)}
  <div class="count">
    <span>{label}<small>{help}</small></span>
    <button onclick={() => step(key, -1)} aria-label="Moins de {label}">−</button>
    <b>{settings[key]}</b>
    <button onclick={() => step(key, 1)} aria-label="Plus de {label}">＋</button>
  </div>
{/snippet}

<Page title="Règles">
  <h2>Intrus</h2>
  <Toggle label="🕵️ Undercover" help="Reçoit une carte presque pareille aux autres, sans le savoir." bind:checked={settings.undercoverEnabled} />
  <Toggle label="🎭 Mr White" help="Ne reçoit aucune carte : il doit deviner en écoutant les autres." bind:checked={settings.mrWhiteEnabled} />
  {@render counter('Intrus au total', 'intrusCount', 'Combien de joueurs ont une carte différente.')}
  {#if settings.undercoverEnabled && settings.mrWhiteEnabled}
    <Toggle label="🎲 Répartition au hasard" help="Le nombre d'Undercover et de Mr White est tiré au sort." bind:checked={settings.randomSplit} />
  {/if}
  {#if manualSplit}
    {@render counter('Undercover', 'undercoverCount', 'Nombre d\'Undercover parmi les intrus.')}
    {@render counter('Mr White', 'mrWhiteCount', 'Nombre de Mr White parmi les intrus.')}
  {/if}
  <Toggle label="Mr White ne commence jamais" help="Il ne parle jamais en premier, sinon il serait vite repéré." bind:checked={settings.mrWhiteCannotStart} />

  <h2>Jeu</h2>
  <Toggle label="Mode facile (affiche le rôle)" help="Chaque carte indique aussi le rôle du joueur." bind:checked={settings.easyMode} />
  <p class="help">Ce que les joueurs voient sur leur carte : l'image, le mot, ou les deux.</p>
  <div class="modes" role="radiogroup" aria-label="Affichage des cartes">
    {#each modes as m (m.value)}
      <button class={{ on: settings.pairDisplayMode === m.value }} onclick={() => (settings.pairDisplayMode = m.value)}>{m.label}</button>
    {/each}
  </div>

  <h2>Anti-triche</h2>
  <Toggle label="Revoir sa carte" help="Un joueur peut regarder sa carte une nouvelle fois pendant la discussion." bind:checked={settings.antiCheat.allowPeek} />
  <Toggle label="Alarme quand on revoit" help="Une alarme sonne quand quelqu'un revoit sa carte." bind:checked={settings.antiCheat.peekAlarm} />
  <Toggle label="Tout afficher" help="Permet de montrer toutes les cartes pendant la discussion." bind:checked={settings.antiCheat.allowShowAll} />
  <Toggle label="Alarme quand on affiche tout" help="Une alarme sonne quand toutes les cartes sont montrées." bind:checked={settings.antiCheat.showAllAlarm} />
</Page>

<style>
  h2 { font-size: 20px; font-weight: 900; margin-top: 8px; }
  .count { display: flex; align-items: center; gap: 12px; background: var(--card); border-radius: 20px; padding: 10px 16px; font-weight: 800; box-shadow: 0 3px 0 #e4dcc8; }
  .count span { flex: 1; }
  .count :global(small) { display: block; font-weight: 600; font-size: 13px; color: var(--muted); }
  .help { font-weight: 600; font-size: 13px; color: var(--muted); margin-bottom: -4px; }
  .count button { width: 40px; height: 40px; border-radius: 50%; background: var(--violet); color: #fff; font-size: 22px; font-weight: 900; }
  .count b { min-width: 24px; text-align: center; font-size: 22px; }
  .modes { display: flex; gap: 8px; }
  .modes button { flex: 1; padding: 12px 6px; border-radius: 16px; background: #fff; font-weight: 800; box-shadow: 0 3px 0 #e4dcc8; }
  .modes .on { background: var(--ink); color: #fff; }
</style>
