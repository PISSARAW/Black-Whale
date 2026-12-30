<script lang="ts">
  import type { Editor } from './editor.svelte'
  import { choices, formatsFor, type Format } from './properties'
  let { editor, fr, col }: { editor: Editor; fr: boolean; col: string } = $props()
  const format = $derived(editor.plan.formats?.[col])
  let error = $state('')
  function chooseList() {
    const initial = editor.plan.layers.flatMap((l) =>
      l.pins.map((p) => p.fields?.[col]).filter(Boolean),
    )
    return prompt(
      fr ? 'Valeurs séparées par |' : 'Values separated by |',
      format?.values?.join(' | ') ?? [...new Set(initial)].join(' | '),
    )
  }
  function apply(select: HTMLSelectElement) {
    const formats = { ...editor.plan.formats }
    const kind = select.value as Format['kind'] | 'text'
    error = ''
    try {
      if (kind === 'text') delete formats[col]
      else if (kind === 'choice') {
        const text = chooseList()
        if (text === null) return
        formats[col] = { kind, values: choices(text) }
      } else formats[col] = { kind }
      editor.edit({ formats: formatsFor(editor.plan, formats) })
    } catch {
      error = fr ? 'Valeurs incompatibles avec ce format.' : 'Values do not match this format.'
    } finally {
      select.value = editor.plan.formats?.[col]?.kind ?? 'text'
    }
  }
</script>

<select
  aria-label={(fr ? 'Type de ' : 'Type of ') + col}
  value={format?.kind ?? 'text'}
  onchange={(e) => apply(e.currentTarget)}
>
  <option value="text">{fr ? 'Texte' : 'Text'}</option><option value="number"
    >{fr ? 'Nombre' : 'Number'}</option
  ><option value="date">Date</option><option value="choice">{fr ? 'Liste' : 'List'}</option>
</select>
{#if format?.kind === 'choice'}<button
    onclick={(e) => apply(e.currentTarget.previousElementSibling as HTMLSelectElement)}
    >{fr ? 'Valeurs' : 'Values'}</button
  >{/if}
{#if error}<small role="alert">{error}</small>{/if}

<style>
  select {
    background: #091b23;
    color: white;
    border: 1px solid #39525d;
    border-radius: 4px;
    font: inherit;
    padding: 7px;
  }
  small {
    color: #ffb1ad;
  }
  button {
    color: var(--gold);
  }
</style>
