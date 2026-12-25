<script lang="ts">
  import { nav } from './state/nav.svelte'
  import { game, party } from './state/game.svelte'
  import { join } from './state/join.svelte'
  import Join from './screens/Join.svelte'
  import Setup from './screens/Setup.svelte'
  import Reveal from './screens/Reveal.svelte'
  import Discussion from './screens/Discussion.svelte'
  import Result from './screens/Result.svelte'
  import Home from './screens/Home.svelte'
  import Group from './screens/Group.svelte'
  import Groups from './screens/Groups.svelte'
  import Pairs from './screens/Pairs.svelte'
  import Duo from './screens/Duo.svelte'
  import DuoDiscussion from './screens/DuoDiscussion.svelte'
  import DuoResult from './screens/DuoResult.svelte'
  import Rules from './screens/Rules.svelte'
</script>

{#if join.active}<Join />
{:else if game.phase !== 'home'}
  <!-- recréé à chaque manche : rien de la précédente (cartes affichées, réponse en cours) ne reste à l'écran -->
  {#key party.round}
    {#if game.phase === 'reveal'}<Reveal />
    {:else if game.phase === 'discussion'}{#if game.duo}<DuoDiscussion />{:else}<Discussion />{/if}
    {:else if game.duo}<DuoResult />{:else}<Result />{/if}
  {/key}
{:else if nav.screen === 'setup'}<Setup />
{:else if nav.screen === 'groups'}<Groups />
{:else if nav.screen === 'group'}<Group />
{:else if nav.screen === 'pairs'}<Pairs />
{:else if nav.screen === 'duo'}<Duo />
{:else if nav.screen === 'rules'}<Rules />
{:else}<Home />{/if}
