<script lang="ts">
  import ToolIcon from './ToolIcon.svelte'
  import type { Editor } from './editor.svelte'
  import { minimum, type Tool } from './atlas'
  let { editor, fr, masked }: { editor: Editor; fr: boolean; masked: boolean } = $props()
  let expanded = $state(false)
  const tools: Tool[] = ['select', 'pin', 'line', 'arrow', 'zone']
  const labels = $derived(
    fr
      ? ['Sélectionner', 'Repère', 'Ligne', 'Flèche', 'Zone']
      : ['Select', 'Pin', 'Line', 'Arrow', 'Area'],
  )
  function route() {
    editor.use('pin')
    editor.patchLayer({ mode: editor.layer.mode === 'ship' ? 'direct' : 'ship', visible: true })
    editor.reveal()
  }
</script>

<div
  class="history tools"
  class:expanded
  role="group"
  aria-label={fr ? 'Outils de dessin' : 'Drawing tools'}
>
  {#each tools as tool, i (tool)}
    <button
      class:extra={i > 1}
      aria-pressed={editor.tool === tool}
      disabled={!!editor.draft.length}
      aria-label={labels[i]}
      title={labels[i]}
      onclick={() => {
        editor.use(tool)
        expanded = false
      }}><ToolIcon name={tool} /></button
    >
  {/each}
  <button
    class="draw"
    aria-label={fr ? 'Outils de dessin' : 'Drawing tools'}
    aria-expanded={expanded}
    aria-pressed={!!editor.shape}
    onclick={() => (expanded = !expanded)}><ToolIcon name={editor.shape ?? 'edit'} /></button
  >
  <button
    aria-label={fr ? 'Itinéraire Ship' : 'Ship directions'}
    title={fr ? 'Itinéraire Ship' : 'Ship directions'}
    aria-pressed={editor.layer.mode === 'ship'}
    disabled={masked || !!editor.draft.length}
    onclick={route}><ToolIcon name="route" /></button
  >
  <button
    aria-label={fr ? 'Annuler' : 'Undo'}
    title={fr ? 'Annuler (Ctrl+Z)' : 'Undo (Ctrl+Z)'}
    disabled={!editor.draft.length && !editor.past.length}
    onclick={() => editor.undo()}><ToolIcon name="undo" /></button
  >
  <button
    aria-label={fr ? 'Rétablir' : 'Redo'}
    title={fr ? 'Rétablir (Ctrl+Y)' : 'Redo (Ctrl+Y)'}
    disabled={!!editor.draft.length || !editor.future.length}
    onclick={() => editor.redo()}><ToolIcon name="redo" /></button
  >
</div>
{#if editor.shape}
  <div class="drawing-actions">
    <span
      >{labels[tools.indexOf(editor.shape)]} · {editor.draft.length} / {minimum(editor.shape)}
      points min.</span
    >
    <button onclick={() => editor.use('pin')}>{fr ? 'Annuler le dessin' : 'Cancel drawing'}</button>
    <button class="gold" disabled={!editor.canFinish} onclick={() => editor.finish()}
      >{fr ? 'Terminer' : 'Finish'}</button
    >
  </div>
{/if}

<style>
  .history.tools {
    flex-shrink: 0;
  }
  .history.tools button {
    border-left: 0;
    width: 38px;
    height: 36px;
  }
  .history.tools .draw {
    display: none;
  }
  .history.tools button:nth-child(8) {
    border-left: 1px solid #38515d;
  }
  .history.tools button[aria-pressed='true'] {
    color: var(--gold);
    background: #30434a;
  }
  .drawing-actions {
    display: flex;
    align-items: center;
    gap: 12px;
    background: #102732;
    border: 1px solid #375563;
    border-radius: 8px;
    position: absolute;
    bottom: 10px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 4;
    padding: 4px 8px 4px 14px;
    white-space: nowrap;
    font-size: 0.81rem;
  }
  .drawing-actions button {
    min-height: 34px;
  }
  @media (max-width: 780px) {
    .history.tools .draw {
      display: flex;
    }
    .history.tools:not(.expanded) .extra {
      display: none;
    }
    .history.tools:not(.expanded) {
      width: 258px;
    }
    .history.tools.expanded button:not(.extra, .draw) {
      display: none;
    }
    .history.tools.expanded {
      width: 192px;
    }
    .history.tools {
      margin: auto;
      max-width: 100%;
      width: 320px;
    }
    .history.tools button {
      flex: 1;
      min-width: 0;
      height: 36px;
    }
    .drawing-actions {
      font-size: 0.73rem;
      gap: 7px;
      bottom: 4px;
      width: calc(100% - 12px);
      justify-content: space-between;
      padding: 3px 6px;
      white-space: normal;
    }
  }
</style>
