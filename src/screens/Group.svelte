<script lang="ts">
  import Page from '../ui/Page.svelte'
  import Button from '../ui/Button.svelte'
  import Avatar from '../ui/Avatar.svelte'
  import { resolveGroupMembers } from '../lib/resolveGroupMembers'
  import { AVATAR_COLORS, AVATAR_EMOJIS } from '../types/game'
  import { addPlayer, removeGroup, removePlayer, settings } from '../state/settings.svelte'
  import { back, nav } from '../state/nav.svelte'

  const MAX_NAME = 15
  const group = $derived(settings.groups.find((g) => g.id === nav.groupId))
  const members = $derived(group ? resolveGroupMembers(group.playerIds, settings.roster) : [])

  let name = $state('')
  let emoji = $state(AVATAR_EMOJIS[0])
  let color = $state<string>(AVATAR_COLORS[0])

  const add = () => {
    if (!group || !name.trim()) return
    group.playerIds.push(addPlayer(name, emoji, color).id)
    name = ''
    // avatar et couleur suivants : évite des joueurs identiques
    const next = <T,>(list: readonly T[], cur: T) => list[(list.indexOf(cur) + 1) % list.length]
    emoji = next(AVATAR_EMOJIS, emoji)
    color = next(AVATAR_COLORS, color)
  }
  const del = () => {
    if (!group) return
    removeGroup(group.id)
    back()
  }
</script>

<Page title={group?.name ?? 'Groupe'}>
  {#each members as p (p.id)}
    <div class="row">
      <Avatar emoji={p.avatarEmoji} color={p.avatarColor} />
      <span class="name">{p.name}</span>
      <button class="del" aria-label="Supprimer {p.name}" onclick={() => removePlayer(p.id)}>🗑️</button>
    </div>
  {:else}
    <p class="help">Aucun joueur. Il en faut au moins 3 pour jouer.</p>
  {/each}

  <h2>Nouveau joueur</h2>
  <p class="help">Choisis un prénom, un animal ou un héros, puis une couleur.</p>
  <form class="add" onsubmit={(e) => { e.preventDefault(); add() }}>
    <div class="top">
      <Avatar {emoji} {color} size={56} />
      <input bind:value={name} maxlength={MAX_NAME} placeholder="Prénom" aria-label="Prénom" />
    </div>
    <div class="grid" role="radiogroup" aria-label="Avatar">
      {#each AVATAR_EMOJIS as e (e)}
        <button type="button" class={['pick', { on: e === emoji }]} onclick={() => (emoji = e)} aria-label="Avatar">
          <Avatar emoji={e} color="transparent" size={40} />
        </button>
      {/each}
    </div>
    <div class="grid" role="radiogroup" aria-label="Couleur">
      {#each AVATAR_COLORS as c (c)}
        <button type="button" class={['swatch', { on: c === color }]} style="background:{c}" onclick={() => (color = c)} aria-label="Couleur {c}"></button>
      {/each}
    </div>
    <Button onclick={add} disabled={!name.trim()}>＋ Ajouter</Button>
  </form>

  <Button variant="danger" small onclick={del}>🗑️ Supprimer le groupe</Button>
</Page>

<style>
  .row { display: flex; align-items: center; gap: 12px; background: var(--card); border-radius: 20px; padding: 10px 14px; box-shadow: 0 3px 0 #e4dcc8; }
  .name { flex: 1; font-weight: 800; font-size: 18px; }
  .del { background: none; font-size: 22px; padding: 6px; }
  .help { font-weight: 600; font-size: 13px; color: var(--muted); }
  h2 { font-size: 20px; font-weight: 900; margin-top: 8px; }
  .add { display: flex; flex-direction: column; gap: 12px; }
  .top { display: flex; align-items: center; gap: 12px; }
  input { flex: 1; min-width: 0; border: 3px solid #e4dcc8; border-radius: 18px; padding: 12px 14px; font-size: 20px; font-weight: 800; background: #fff; }
  .grid { display: flex; flex-wrap: wrap; gap: 6px; }
  .pick, .swatch { border-radius: 50%; border: 3px solid transparent; background: #fff; padding: 0; }
  .swatch { width: 36px; height: 36px; }
  .on { border-color: var(--ink); }
</style>
