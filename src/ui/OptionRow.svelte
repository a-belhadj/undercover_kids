<script lang="ts">
  import type { Snippet } from 'svelte'
  import Card from './Card.svelte'
  import Help from './Help.svelte'

  interface Props {
    label: string
    help?: string
    /** `label` quand la rangée entière est cliquable (interrupteur), `div` sinon. */
    as?: 'div' | 'label'
    children: Snippet
  }
  let { label, help, as = 'div', children }: Props = $props()
</script>

<Card {as}>
  <span class="text">{label}{#if help}<Help>{help}</Help>{/if}</span>
  {@render children()}
</Card>

<style>
  .text { flex: 1; }
</style>
