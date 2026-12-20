<script lang="ts">
  import Button from '../ui/Button.svelte'
  import { go, type Screen } from '../state/nav.svelte'

  const tiles: { screen: Screen; emoji: string; label: string }[] = [
    { screen: 'groups', emoji: '👨‍👩‍👧', label: 'Joueurs' },
    { screen: 'pairs', emoji: '🃏', label: 'Paires' },
    { screen: 'rules', emoji: '⚙️', label: 'Règles' },
  ]
</script>

<main>
  <div class="logo"><span>🕵️</span><b>Undercover Kids</b></div>
  <Button onclick={() => {}} disabled>▶ Jouer</Button>
  <div class="tiles">
    {#each tiles as t (t.screen)}
      <button class="tile" onclick={() => go(t.screen)}><span>{t.emoji}</span>{t.label}</button>
    {/each}
  </div>
</main>

<style>
  main { max-width: 480px; margin: 0 auto; height: 100%; padding: 28px 20px; display: flex; flex-direction: column; gap: 20px; justify-content: center; }
  .logo { text-align: center; }
  .logo span { font-size: 64px; display: block; }
  .logo b { font-size: 30px; font-weight: 900; }
  .tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .tile { background: var(--card); border-radius: 26px; padding: 18px 10px; font-weight: 800; font-size: 18px; box-shadow: 0 5px 0 #e4dcc8; }
  .tile span { display: block; font-size: 44px; margin-bottom: 4px; }
  .tile:active { transform: translateY(4px); box-shadow: none; }
</style>
