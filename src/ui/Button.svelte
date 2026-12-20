<script lang="ts">
  import type { Snippet } from 'svelte'

  interface Props {
    onclick: () => void
    variant?: 'primary' | 'ink' | 'danger'
    small?: boolean
    disabled?: boolean
    children: Snippet
  }
  let { onclick, variant = 'primary', small = false, disabled = false, children }: Props = $props()
</script>

<button class={['btn', variant, { small }]} {onclick} {disabled}>{@render children()}</button>

<style>
  .btn { border-radius: 22px; padding: 16px; font-size: 22px; font-weight: 900; color: #fff; width: 100%; }
  .btn.small { font-size: 16px; padding: 10px 14px; border-radius: 16px; width: auto; }
  .primary { background: var(--violet); box-shadow: 0 6px 0 var(--violet-deep); }
  .ink { background: var(--ink); box-shadow: 0 6px 0 var(--ink-deep); }
  .danger { background: var(--coral); box-shadow: 0 6px 0 var(--coral-deep); }
  .btn:active:not(:disabled) { transform: translateY(4px); box-shadow: none; }
  .btn:disabled { opacity: 0.4; }
</style>
