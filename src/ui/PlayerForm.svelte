<script lang="ts">
  import Avatar from './Avatar.svelte'
  import Button from './Button.svelte'
  import ChoiceGrid from './ChoiceGrid.svelte'
  import TextField from './TextField.svelte'
  import { next } from '../lib/cycle'
  import { AVATAR_COLORS, AVATAR_EMOJIS } from '../types/game'

  const MAX_NAME = 15
  let { onadd }: { onadd: (name: string, emoji: string, color: string) => void } = $props()

  let name = $state('')
  let emoji = $state(AVATAR_EMOJIS[0])
  let color = $state<string>(AVATAR_COLORS[0])

  const add = () => {
    if (!name.trim()) return
    onadd(name, emoji, color)
    name = ''
    // avatar et couleur suivants : évite des joueurs identiques
    emoji = next(AVATAR_EMOJIS, emoji)
    color = next(AVATAR_COLORS, color)
  }
</script>

<form onsubmit={(e) => { e.preventDefault(); add() }}>
  <div class="top">
    <Avatar {emoji} {color} size={56} />
    <TextField bind:value={name} label="Prénom" maxlength={MAX_NAME} />
  </div>
  <ChoiceGrid items={AVATAR_EMOJIS} bind:value={emoji} label="Avatar">
    {#snippet item(e)}<Avatar emoji={e} color="transparent" size={40} />{/snippet}
  </ChoiceGrid>
  <ChoiceGrid items={AVATAR_COLORS} bind:value={color} label="Couleur">
    {#snippet item(c)}<span class="swatch" style="background:{c}"></span>{/snippet}
  </ChoiceGrid>
  <Button onclick={add} disabled={!name.trim()}>＋ Ajouter</Button>
</form>

<style>
  .top { display: flex; align-items: center; gap: 12px; }
  .swatch { width: 30px; height: 30px; border-radius: 50%; }
</style>
