<script lang="ts">
  let { checked = $bindable(false), label, help }: { checked?: boolean; label: string; help?: string } = $props()
</script>

<label class="row">
  <span>{label}{#if help}<small>{help}</small>{/if}</span>
  <input type="checkbox" role="switch" bind:checked />
  <i aria-hidden="true"></i>
</label>

<style>
  .row { display: flex; align-items: center; gap: 12px; background: var(--card); border-radius: 20px; padding: 14px 16px; font-weight: 800; box-shadow: 0 3px 0 #e4dcc8; }
  span { flex: 1; }
  small { display: block; font-weight: 600; font-size: 13px; color: var(--muted); margin-top: 2px; }
  input { position: absolute; opacity: 0; pointer-events: none; }
  i { width: 52px; height: 30px; border-radius: 99px; background: #d6d0e6; position: relative; flex: none; transition: background 0.15s; }
  i::after { content: ''; position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: transform 0.15s; }
  input:checked + i { background: var(--mint); }
  input:checked + i::after { transform: translateX(22px); }
  input:focus-visible + i { outline: 3px solid var(--violet); }
</style>
