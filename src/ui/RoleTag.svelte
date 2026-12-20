<script lang="ts">
  import { ROLE_LABELS } from '../lib/roleLabels'
  import type { Role } from '../types/game'

  let { role }: { role: Role } = $props()
</script>

<span class={['tag', role]}>{ROLE_LABELS[role]}</span>

<style>
  .tag { padding: 4px 12px; border-radius: 99px; color: #fff; font-size: 14px; font-weight: 900; }
  .civil { background: var(--mint); }
  .undercover { background: var(--coral); }
  .mrwhite { background: var(--violet); }
</style>
