<script lang="ts">
  import { onMount } from 'svelte'
  import ToolIcon from './ToolIcon.svelte'
  import { layerName } from './atlas'
  import type { Editor } from './editor.svelte'
  let { editor, fr }: { editor: Editor; fr: boolean } = $props()
  const items = $derived(editor.items)
  let dialog: HTMLDialogElement
  onMount(() => {
    const at = items.popup!
    dialog.showModal()
    const r = dialog.getBoundingClientRect()
    dialog.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, at.x)) + 'px'
    dialog.style.top = Math.max(8, Math.min(innerHeight - r.height - 8, at.y)) + 'px'
    return () => dialog.close()
  })
</script>

<dialog
  bind:this={dialog}
  onclose={() => items.close()}
  aria-label={fr ? 'Actions de la sélection' : 'Selection actions'}
  onpointerdown={(e) => {
    if (e.target === dialog) dialog.close()
  }}
>
  <div>
    <header>
      <strong
        >{items.rows.length} {fr ? 'élément' : 'item'}{items.rows.length > 1 ? 's' : ''}</strong
      >
      <button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => dialog.close()}
        ><ToolIcon name="close" /></button
      >
    </header>
    {#if items.rows.length === 1}
      <button
        onclick={() => {
          const row = items.rows[0]
          items.clear()
          items.choose(row, editor.active)
        }}><ToolIcon name="edit" />{fr ? 'Modifier' : 'Edit'}</button
      >
    {/if}
    <button disabled={!items.fits(editor.active)} onclick={() => items.transfer(editor.active)}
      ><ToolIcon name="copy" />{fr ? 'Dupliquer la sélection' : 'Duplicate selection'}</button
    >
    <button
      onclick={() => {
        items.multiple = true
        items.popup = null
        editor.reveal()
      }}><ToolIcon name="check" />{fr ? 'Sélection multiple' : 'Select multiple'}</button
    >
    {#if editor.plan.layers.length > 1}
      <small>{fr ? 'Déplacer vers' : 'Move to'}</small>
      {#each editor.plan.layers as layer, i (i)}
        {#if i !== editor.active}
          <button disabled={!items.fits(i)} onclick={() => items.transfer(i)}
            ><ToolIcon name="arrow" />{layerName(layer, i, fr)}{!items.fits(i)
              ? fr
                ? ' (plein)'
                : ' (full)'
              : ''}</button
          >
        {/if}
      {/each}
    {/if}
    <button class="remove" onclick={() => items.transfer(null)}
      ><ToolIcon name="delete" />{fr ? 'Retirer la sélection' : 'Remove selection'}</button
    >
  </div>
</dialog>

<style>
  dialog {
    position: fixed;
    inset: auto;
    margin: 0;
    padding: 0;
    border: 1px solid #3c5863;
    border-radius: 10px;
    background: #10252e;
    color: #eef6f4;
    width: min(255px, calc(100vw - 16px));
    max-height: 80dvh;
    box-shadow: 0 12px 40px #0009;
  }
  dialog::backdrop {
    background: #01080933;
  }
  div {
    padding: 6px;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-left: 9px;
  }
  header button {
    width: 36px;
  }
  button {
    justify-content: flex-start;
    gap: 10px;
    width: 100%;
    padding: 5px 10px;
    overflow-wrap: anywhere;
    min-height: 38px;
    text-align: left;
    font-size: 0.84rem;
  }
  .remove {
    color: #ffaaa7;
    border-top: 1px solid var(--rule);
  }
  small {
    display: block;
    padding: 9px;
    color: var(--quiet);
    border-top: 1px solid var(--rule);
  }
</style>
