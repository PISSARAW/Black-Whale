<script lang="ts">
  import ColumnFormat from './ColumnFormat.svelte'
  import { changeColumn } from './columns'
  import { maxColumns } from './details'
  import type { Editor } from './editor.svelte'
  import ToolIcon from './ToolIcon.svelte'
  let {
    editor,
    fr,
    choices,
    hidden = $bindable(),
  }: { editor: Editor; fr: boolean; choices: string[]; hidden: string[] } = $props()
  let columns = $derived(editor.plan.columns ?? [])
  let title = $state('')
  let error = $state('')
  function apply(index: number, value: string | null) {
    if (
      value === null &&
      !confirm(
        fr
          ? 'Supprimer cette colonne et ses valeurs dans tous les calques ?'
          : 'Delete this column and its values in every layer?',
      )
    )
      return
    try {
      editor.condition = null
      editor.edit(changeColumn(editor.plan, index, value))
      title = error = ''
    } catch {
      error = fr
        ? 'Choisis un nom unique de 1 à 36 caractères.'
        : 'Choose a unique name of 1–36 characters.'
    }
  }
  function move(index: number, delta: number) {
    const next = columns.slice()
    next.splice(index + delta, 0, next.splice(index, 1)[0])
    editor.edit({ columns: next })
  }
</script>

<details>
  <summary><ToolIcon name="table" />{fr ? 'Colonnes' : 'Columns'}</summary>
  <div>
    {#each choices as key (key)}
      <label
        ><input
          type="checkbox"
          checked={!hidden.includes(key)}
          onchange={(e) =>
            (hidden = e.currentTarget.checked ? hidden.filter((c) => c !== key) : [...hidden, key])}
        />{key}</label
      >
    {/each}
  </div>
  {#if !editor.viewing}
    <section>
      {#each columns as col, i (col)}
        <div>
          <input
            aria-label={(fr ? 'Renommer ' : 'Rename ') + col}
            maxlength="36"
            value={col}
            onchange={(e) => apply(i, e.currentTarget.value)}
          />
          <ColumnFormat {editor} {fr} {col} />
          <button
            aria-label={(fr ? 'Déplacer à gauche · ' : 'Move left · ') + col}
            disabled={!i}
            onclick={() => move(i, -1)}>←</button
          >
          <button
            aria-label={(fr ? 'Déplacer à droite · ' : 'Move right · ') + col}
            disabled={i === columns.length - 1}
            onclick={() => move(i, 1)}>→</button
          >
          <button
            aria-label={(fr ? 'Supprimer · ' : 'Delete · ') + col}
            onclick={() => apply(i, null)}><ToolIcon name="delete" /></button
          >
        </div>
      {/each}
      {#if columns.length < maxColumns}
        <form
          onsubmit={(e) => {
            e.preventDefault()
            apply(columns.length, title)
          }}
        >
          <input
            aria-label={fr ? 'Nouvelle colonne' : 'New column'}
            maxlength="36"
            bind:value={title}
            placeholder={fr ? 'Nouvelle colonne' : 'New column'}
          />
          <button disabled={!title.trim()}><ToolIcon name="plus" />{fr ? 'Ajouter' : 'Add'}</button>
        </form>
      {/if}
      {#if error}<small role="alert">{error}</small>{/if}
    </section>
  {/if}
</details>

<style>
  details {
    margin-bottom: 8px;
    font-size: 0.84rem;
    max-height: 30dvh;
    overflow: auto;
  }
  summary,
  button,
  div,
  form,
  label {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
  }
  div {
    flex-wrap: wrap;
  }
  summary,
  button {
    justify-content: flex-start;
    color: var(--gold);
    min-width: 36px;
    justify-content: center;
  }
  summary {
    width: fit-content;
  }
  label {
    margin-inline-end: 12px;
  }
  section {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 18px;
  }
  input:not([type='checkbox']) {
    background: #091b23;
    color: white;
    border: 1px solid #39525d;
    border-radius: 4px;
    padding: 7px;
    min-width: 0;
    width: 145px;
    font: inherit;
  }
</style>
