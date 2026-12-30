<script lang="ts">
  import type { Editor } from './editor.svelte'
  import { colors } from './atlas'
  import type { Rule } from './properties'
  let { editor, fr }: { editor: Editor; fr: boolean } = $props()
  const rule = $derived(editor.layer.rule)
  const format = $derived(editor.plan.formats?.[rule?.column ?? ''])
  function set(patch: Partial<Rule>) {
    editor.condition = null
    editor.patchLayer({
      style: undefined,
      rule: {
        column: '',
        value: '',
        color: (editor.layer.color + 1) % colors.length,
        op: 'group',
        ...rule,
        ...patch,
      },
    })
  }
</script>

{#if editor.plan.columns?.length}
  <label
    >{fr ? 'Couleur selon la colonne' : 'Colour by column'}
    <select
      value={rule?.column ?? ''}
      onchange={(e) =>
        e.currentTarget.value
          ? set({ column: e.currentTarget.value, op: 'group', value: '' })
          : editor.patchLayer({ rule: undefined })}
    >
      <option value="">{fr ? 'Aucune' : 'None'}</option>
      {#each editor.plan.columns as col (col)}<option value={col}>{col}</option>{/each}
    </select></label
  >
  {#if rule}
    <div>
      <select
        aria-label="Condition"
        value={rule.op}
        onchange={(e) => set({ op: e.currentTarget.value as Rule['op'] })}
      >
        <option value="group">{fr ? 'Par valeur' : 'By value'}</option><option value="is">=</option>
        {#if format?.kind === 'number' || format?.kind === 'date'}<option value="above">≥</option
          ><option value="below">≤</option>{/if}
      </select>
      {#if rule.op !== 'group'}
        <input
          type={format?.kind === 'number' ? 'number' : format?.kind === 'date' ? 'date' : 'text'}
          maxlength="240"
          aria-label={fr ? 'Valeur de référence' : 'Reference value'}
          value={rule.value}
          onchange={(e) => set({ value: e.currentTarget.value })}
        />
        <select
          aria-label={fr ? 'Couleur de la règle' : 'Rule colour'}
          style:color={colors[rule.color]}
          value={rule.color}
          onchange={(e) => set({ color: Number(e.currentTarget.value) })}
          >{#each colors as c, i (c)}<option value={i} style:color={c}>● {i + 1}</option
            >{/each}</select
        >
      {/if}
    </div>
  {/if}
{/if}

<style>
  label {
    display: block;
    color: var(--quiet);
    font-size: 0.8rem;
    margin-block: 6px;
  }
  div {
    display: flex;
    gap: 6px;
  }
  select,
  input {
    font: inherit;
    border: 1px solid #385360;
    background: #091b23;
    color: white;
    border-radius: 4px;
    padding: 6px;
    min-width: 0;
    max-width: 100%;
  }
  label select {
    display: block;
    width: 100%;
    margin-top: 4px;
  }
  input {
    flex: 1;
  }
</style>
