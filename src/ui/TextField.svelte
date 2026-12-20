<script lang="ts">
  interface Props {
    value: string
    label: string
    placeholder?: string
    maxlength?: number
  }
  let { value = $bindable(), label, placeholder = label, maxlength }: Props = $props()
</script>

<input bind:value {maxlength} {placeholder} aria-label={label} />

<style>
  input { flex: 1; min-width: 0; border: 3px solid var(--edge); border-radius: 18px; padding: 12px 14px; font-size: 20px; font-weight: 800; background: #fff; }
</style>
