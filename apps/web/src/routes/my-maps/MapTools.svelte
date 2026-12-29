<script lang="ts">
  import ToolIcon from './ToolIcon.svelte'
  import { categories } from './atlas'
  import { statuses } from './narrative'
  import type { Editor } from './editor.svelte'
  let { editor, fr }: { editor: Editor; fr: boolean } = $props()
  let story = $derived(editor.catalogue)
  let labels = $derived(statuses(fr))
  let pins = $derived(editor.plan.layers.filter((_, i) => editor.visible(i)).flatMap((l) => l.pins))
  let chapters = $derived(
    [...new Set(pins.map((p) => p.chapter ?? editor.plan.chapter).filter(Boolean))].sort(
      (a, b) => a - b,
    ),
  )
  function reset() {
    editor.pick(-1)
    editor.clearFilters()
  }
</script>

{#if editor.items.multiple}
  <div class="bulk">
    <button onclick={() => editor.items.clear()}
      ><ToolIcon name="close" />{fr ? 'Annuler' : 'Cancel'}</button
    >
    <button
      disabled={!editor.items.rows.length}
      onclick={(e) => (editor.items.popup = { x: e.clientX, y: e.clientY })}
      >{editor.items.rows.length} · Actions <ToolIcon name="more" /></button
    >
  </div>
{:else}
  <div class="tools-row">
    <details class:active={editor.filtering}>
      <summary
        ><ToolIcon name="filter" size={16} />{fr ? 'Filtres' : 'Filters'}{editor.filtering
          ? ' · ' + pins.filter((p) => editor.allowed(p)).length
          : ''}</summary
      >
      <div class="criteria">
        <select
          aria-label={fr ? 'Filtrer par personnage' : 'Filter by character'}
          bind:value={editor.filters.character}
          onchange={() => editor.pick(-1)}
        >
          <option value="">{fr ? 'Tous les personnages' : 'All characters'}</option>
          {#each story.characters.filter( (c) => pins.some((p) => p.character === c.id) ) as c (c.id)}<option
              value={c.id}>{c.name}</option
            >{/each}
        </select>
        <select
          aria-label={fr ? 'Filtrer par faction' : 'Filter by faction'}
          bind:value={editor.filters.faction}
          onchange={() => editor.pick(-1)}
        >
          <option value="">{fr ? 'Toutes les factions' : 'All factions'}</option>
          {#each story.factions.filter( (g) => pins.some((p) => p.faction === g.id) ) as g (g.id)}<option
              value={g.id}>{g.name}</option
            >{/each}
        </select>
        <select
          aria-label={fr ? 'Filtrer par chapitre' : 'Filter by chapter'}
          bind:value={editor.filters.chapter}
          onchange={() => editor.pick(-1)}
        >
          <option value={0}>{fr ? 'Tous les chapitres' : 'All chapters'}</option>
          {#each chapters as ch (ch)}<option value={ch}>Ch. {ch}</option>{/each}
        </select>
        <select
          aria-label={fr ? 'Filtrer par statut' : 'Filter by status'}
          bind:value={editor.filters.status}
          onchange={() => editor.pick(-1)}
        >
          <option value="">{fr ? 'Tous les statuts' : 'All statuses'}</option>
          {#each categories as c (c)}<option value={c}>{labels[c]}</option>{/each}
        </select>
        <button onclick={reset}>{fr ? 'Réinitialiser les filtres' : 'Reset filters'}</button>
      </div>
    </details>
    {#if !editor.viewing}
      <button onclick={() => editor.items.start()}
        ><ToolIcon name="check" size={16} />{fr ? 'Sélection' : 'Select'}</button
      >
    {/if}
    <button
      disabled={!editor.visible(editor.active) || !editor.layer.pins.some((p) => editor.allowed(p))}
      onclick={() => (editor.table = true)}
      ><ToolIcon name="table" size={16} />{fr ? 'Tableau' : 'Table'}</button
    >
  </div>
{/if}

<style>
  .tools-row,
  .bulk {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 4px;
    padding: 0 12px 6px;
    position: relative;
  }
  .tools-row:has(details[open]) {
    padding-bottom: 141px;
  }
  .tools-row summary,
  .tools-row button,
  .bulk button {
    font-size: 0.77rem;
    min-height: 34px;
    padding: 0 5px;
    color: #b9cfd6;
    display: flex;
    gap: 5px;
  }
  .tools-row .active summary,
  .tools-row details[open] summary,
  .bulk button:last-child {
    color: var(--gold);
  }
  .criteria {
    position: absolute;
    inset: 38px 12px auto;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 7px;
  }
  select {
    min-width: 0;
    background: #112732;
    color: white;
    border: 1px solid #385360;
    border-radius: 5px;
    font: inherit;
    font-size: 0.79rem;
    padding: 8px 3px;
  }
  .criteria button {
    grid-column: span 2;
    color: var(--gold);
  }
</style>
