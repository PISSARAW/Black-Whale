<script lang="ts">
  import type { Editor } from './editor.svelte'
  import type { Pin } from './atlas'
  let { editor, pin, i, col }: { editor: Editor; pin: Pin; i: number; col: string } = $props()
  let format = $derived(editor.plan.formats?.[col])
  let label = $derived(col + ' ' + (i + 1))
  let value = $derived(pin.fields?.[col] ?? '')
  function set(next: string) {
    editor.changePin(i, { fields: { ...pin.fields, [col]: next } }, 'field' + i + ':' + col)
  }
</script>

{#if format?.kind === 'choice'}
  <select
    aria-label={label}
    disabled={editor.viewing}
    {value}
    onchange={(e) => set(e.currentTarget.value)}
    onblur={editor.endField}
  >
    <option value="">—</option>
    {#each format.values ?? [] as option (option)}<option value={option}>{option}</option>{/each}
  </select>
{:else}
  <input
    aria-label={label}
    type={format?.kind ?? 'text'}
    step={format?.kind === 'number' ? 'any' : undefined}
    maxlength="240"
    readonly={editor.viewing}
    {value}
    oninput={(e) => {
      if (e.currentTarget.validity.valid) set(e.currentTarget.value)
    }}
    onblur={editor.endField}
  />
{/if}

<style>
  input,
  select {
    width: 172px;
    padding: 7px;
    background: #091b23;
    color: white;
    border: 1px solid #39525d;
    border-radius: 4px;
    font: inherit;
    color-scheme: dark;
  }
</style>
