<script lang="ts">
  import { nav } from './state/nav.svelte'
  import Home from './screens/Home.svelte'
  import Group from './screens/Group.svelte'
  import Groups from './screens/Groups.svelte'
  import Pairs from './screens/Pairs.svelte'
  import Rules from './screens/Rules.svelte'
</script>

{#if nav.screen === 'groups'}<Groups />
{:else if nav.screen === 'group'}<Group />
{:else if nav.screen === 'pairs'}<Pairs />
{:else if nav.screen === 'rules'}<Rules />
{:else}<Home />{/if}
