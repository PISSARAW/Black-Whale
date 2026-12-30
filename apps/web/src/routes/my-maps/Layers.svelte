<script lang="ts">
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import ToolIcon from './ToolIcon.svelte'
  import ColorRule from './ColorRule.svelte'
  import Palette from './Palette.svelte'
  import { colors, layerName, maxLayers, firstDeck } from './atlas'
  import type { Editor } from './editor.svelte'
  let { editor, fr }: { editor: Editor; fr: boolean } = $props()
  let editing = $state(false)
  let target = $state(-1)
  $effect(() => {
    if (editor.selected >= 0 || editor.drawing >= 0 || editor.shape || editor.viewing)
      editing = false
  })
  let layers = $derived(editor.plan.layers)
  let layer = $derived(editor.layer)
  let placeholder = $derived((fr ? 'Calque ' : 'Layer ') + (editor.active + 1))
  function select(i: number) {
    editing = false
    if (!editor.visible(i)) editor.toggle(i)
    else editor.activate(i)
    editor.browse(firstDeck(editor.layer) ?? editor.deck)
  }
  function remove() {
    if (
      confirm(fr ? 'Supprimer ce calque et son contenu ?' : 'Delete this layer and its contents?')
    ) {
      editor.deleteLayer()
      editing = false
    }
  }
</script>

<svelte:window ondragend={() => (target = -1)} />
<section class="layers" aria-label={fr ? 'Calques' : 'Layers'}>
  <div class="top">
    <h2><ShipIcon name="layers" />{fr ? 'Calques' : 'Layers'}</h2>
    {#if !editor.viewing}
      <button
        class="add"
        disabled={layers.length >= maxLayers || !!editor.draft.length}
        onclick={() => {
          editor.addLayer()
          editing = true
        }}><ToolIcon name="plus" size={16} />{fr ? 'Ajouter un calque' : 'Add layer'}</button
      >
    {/if}
  </div>
  {#each layers as row, i (i)}
    {@const name = layerName(row, i, fr)}
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      ondragover={(e) => {
        const drag = editor.items.drag
        if (!drag || drag.layer === i) return
        e.preventDefault()
        target = i
      }}
      ondragleave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) target = -1
      }}
      ondrop={(e) => {
        target = -1
        editor.items.drop(e, i)
      }}
      class:destination={target === i}
      class="layer"
      class:current={i === editor.active}
      style:--paint={colors[row.color]}
    >
      <button
        class="visible"
        aria-label={(editor.visible(i) ? (fr ? 'Masquer ' : 'Hide ') : fr ? 'Afficher ' : 'Show ') +
          name}
        disabled={!!editor.draft.length}
        aria-pressed={editor.visible(i)}
        onclick={() => {
          editor.toggle(i)
          editing = false
        }}
      >
        <ToolIcon name={editor.visible(i) ? 'eye' : 'hidden'} size={17} />
      </button>
      <button
        draggable={!editor.viewing && !editor.draft.length}
        ondragstart={(e) => editor.items.begin(e, { layer: i })}
        ondragend={() => (editor.items.drag = null)}
        class="choose"
        aria-pressed={i === editor.active}
        disabled={!!editor.draft.length}
        onclick={() => select(i)}
      >
        <i></i><span>{name}</span><small>{row.pins.length + row.drawings.length}</small>
      </button>
      {#if !editor.viewing}
        <button
          aria-label={(fr ? 'Modifier ' : 'Edit ') + name}
          disabled={!!editor.draft.length}
          aria-expanded={editing && i === editor.active}
          onclick={() => {
            editing = !editing || i !== editor.active
            editor.activate(i)
          }}><ToolIcon name="more" /></button
        >
      {/if}
    </div>
    {#if i === editor.active && editing && !editor.viewing}
      <div class="properties">
        <input
          aria-label={fr ? 'Nom du calque' : 'Layer name'}
          {placeholder}
          maxlength="60"
          value={layer.name}
          oninput={(e) => editor.patchLayer({ name: e.currentTarget.value }, 'layer')}
          onblur={editor.endField}
        />
        <label
          >{fr ? 'Couleur des repères' : 'Marker colours'}
          <select
            value={layer.style ?? ''}
            onchange={(e) =>
              editor.patchLayer({
                rule: undefined,
                style: (e.currentTarget.value as 'status' | 'faction') || undefined,
              })}
          >
            <option value="">{fr ? 'Individuelle' : 'Individual'}</option>
            <option value="status">{fr ? 'Par statut' : 'By status'}</option>
            <option value="faction">{fr ? 'Par faction' : 'By faction'}</option>
          </select>
        </label>
        <ColorRule {editor} {fr} />
        <Palette
          {fr}
          color={layer.color}
          icon={layer.icon}
          change={(patch) => editor.restyle(patch)}
        />
        <div class="controls">
          <button
            aria-label={fr ? 'Monter le calque' : 'Move layer up'}
            disabled={!i}
            onclick={() => editor.moveLayer(-1)}><ToolIcon name="up" /></button
          >
          <button
            aria-label={fr ? 'Descendre le calque' : 'Move layer down'}
            disabled={i === layers.length - 1}
            onclick={() => editor.moveLayer(1)}><ToolIcon name="down" /></button
          >
          <button
            aria-label={fr ? 'Dupliquer le calque' : 'Duplicate layer'}
            disabled={layers.length >= maxLayers}
            onclick={() => editor.addLayer(true)}><ToolIcon name="copy" /></button
          >
          <button
            aria-label={fr ? 'Supprimer le calque' : 'Delete layer'}
            disabled={layers.length === 1}
            onclick={remove}><ToolIcon name="delete" /></button
          >
          <button class="done" onclick={() => (editing = false)}>{fr ? 'Terminé' : 'Done'}</button>
        </div>
      </div>
    {/if}
  {/each}
</section>

<style>
  .properties label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    color: var(--quiet);
    font-size: 0.78rem;
    margin-block: 7px;
  }
  .properties select {
    background: #091b23;
    color: white;
    border: 1px solid #385360;
    border-radius: 5px;
    font: inherit;
    padding: 5px;
  }
  .choose[draggable='true'] {
    cursor: grab;
  }
  .layers {
    padding: 0 12px 12px;
    border-top: 1px solid var(--rule);
  }
  .top,
  .layer,
  .controls,
  .top h2 {
    display: flex;
    align-items: center;
  }
  .top {
    justify-content: space-between;
    padding-inline: 5px;
    height: 46px;
  }
  .top h2 {
    font-size: 0.92rem;
    gap: 8px;
  }
  .top .add {
    gap: 4px;
    color: var(--gold);
    font-size: 0.79rem;
    min-height: 38px;
  }
  .layer {
    border-radius: 6px;
    min-height: 38px;
    border-left: 3px solid transparent;
  }
  .layer.current {
    background: #19333e;
    border-left-color: var(--paint);
  }
  .layer.destination {
    outline: 2px solid var(--paint);
    outline-offset: -2px;
    background: #20404b;
  }
  .layer button,
  .controls button {
    width: 36px;
    height: 38px;
    flex-shrink: 0;
    color: #bdcfd5;
  }
  .layer .choose {
    flex: 1;
    min-width: 0;
    gap: 8px;
    justify-content: flex-start;
    font-size: 0.86rem;
    color: #f2f6f5;
  }
  .choose i {
    flex-shrink: 0;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--paint);
  }
  .choose span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .choose small {
    margin-left: auto;
    color: var(--quiet);
    padding-right: 7px;
  }
  .layer:has(.visible[aria-pressed='false']) .choose {
    opacity: 0.55;
  }
  .properties {
    background: #122831;
    padding: 10px 12px 4px;
    border-radius: 0 0 6px 6px;
  }
  .properties input {
    padding: 8px 10px;
    width: 100%;
    border: 1px solid #45636d;
    border-radius: 5px;
    background: #0b1b22;
    color: white;
    font-size: 1rem;
  }
  .controls .done {
    margin-left: auto;
    color: var(--gold);
    width: auto;
    padding-inline: 8px;
  }
</style>
