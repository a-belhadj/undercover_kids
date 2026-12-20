<script lang="ts">
  import Button from '../ui/Button.svelte'
  import Card from '../ui/Card.svelte'
  import Centered from '../ui/Centered.svelte'
  import Grid from '../ui/Grid.svelte'
  import Logo from '../ui/Logo.svelte'
  import { go, type Screen } from '../state/nav.svelte'

  const tiles: { screen: Screen; emoji: string; label: string }[] = [
    { screen: 'groups', emoji: '👨‍👩‍👧', label: 'Joueurs' },
    { screen: 'pairs', emoji: '🃏', label: 'Paires' },
    { screen: 'rules', emoji: '⚙️', label: 'Règles' },
  ]
</script>

<Centered>
  <Logo />
  <Button onclick={() => go('setup')}>▶ Jouer</Button>
  <Button variant="ink" onclick={() => go('duo')}>👯 Jouer à deux</Button>
  <Grid>
    {#each tiles as t (t.screen)}
      <Card as="button" tile onclick={() => go(t.screen)}><span class="emoji">{t.emoji}</span>{t.label}</Card>
    {/each}
  </Grid>
</Centered>

<style>
  .emoji { font-size: 44px; }
</style>
