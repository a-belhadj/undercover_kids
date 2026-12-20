<script lang="ts">
  import Page from '../ui/Page.svelte'
  import Button from '../ui/Button.svelte'
  import Avatar from '../ui/Avatar.svelte'
  import { resolveGroupMembers } from '../lib/resolveGroupMembers'
  import { addGroup, settings } from '../state/settings.svelte'
  import { go } from '../state/nav.svelte'

  let name = $state('')
  const create = () => {
    if (!name.trim()) return
    const g = addGroup(name, [])
    name = ''
    go('group', g.id)
  }
</script>

<Page title="Joueurs">
  <p class="help">Les joueurs vivent dans des groupes : la famille, la classe, les copains… Crée un groupe, puis ajoute-y des joueurs.</p>
  {#each settings.groups as g (g.id)}
    <button class="row" onclick={() => go('group', g.id)}>
      <b>{g.name}</b>
      <span class="faces">
        {#each resolveGroupMembers(g.playerIds, settings.roster) as m (m.id)}
          <Avatar emoji={m.avatarEmoji} color={m.avatarColor} size={32} />
        {:else}
          <small>Aucun joueur</small>
        {/each}
      </span>
    </button>
  {/each}

  <h2>Nouveau groupe</h2>
  <form onsubmit={(e) => { e.preventDefault(); create() }}>
    <input bind:value={name} maxlength={20} placeholder="Nom du groupe" aria-label="Nom du groupe" />
    <Button onclick={create} disabled={!name.trim()}>＋ Créer le groupe</Button>
  </form>
</Page>

<style>
  .help, small { font-weight: 600; font-size: 13px; color: var(--muted); }
  .row { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; background: var(--card); border-radius: 20px; padding: 12px 14px; box-shadow: 0 3px 0 #e4dcc8; text-align: left; font-size: 18px; }
  .faces { display: flex; gap: 4px; flex-wrap: wrap; }
  h2 { font-size: 20px; font-weight: 900; margin-top: 8px; }
  form { display: flex; flex-direction: column; gap: 12px; }
  input { border: 3px solid #e4dcc8; border-radius: 18px; padding: 12px 14px; font-size: 20px; font-weight: 800; background: #fff; }
</style>
