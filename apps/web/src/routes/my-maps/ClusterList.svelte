<script lang="ts">
  import { onMount } from 'svelte'
  import { colors, layerName } from './atlas'
  import { markerColor } from './narrative'
  import { pinCaption, type Group } from './cartography'
  import type { Editor } from './editor.svelte'
  import ToolIcon from './ToolIcon.svelte'
  let {
    group,
    editor,
    fr,
    zoom,
    close,
  }: { group: Group; editor: Editor; fr: boolean; zoom: () => void; close: () => void } = $props()
  let dialog: HTMLDialogElement
  onMount(() => {
    dialog.showModal()
    return () => dialog.close()
  })
</script>

<dialog bind:this={dialog} onclose={close} aria-labelledby="nearby-title">
  <header>
    <h2 id="nearby-title">{group.members.length} {fr ? 'repères proches' : 'nearby pins'}</h2>
    <button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => dialog.close()}
      ><ToolIcon name="close" /></button
    >
  </header>
  <section>
    {#each group.members as mark (mark.layer + '-' + mark.index)}
      {@const layer = editor.plan.layers[mark.layer]}
      <button
        class="member"
        onclick={() => {
          editor.items.choose({ kind: 'pin', index: mark.index }, mark.layer)
          dialog.close()
        }}
      >
        <b style:background={colors[markerColor(layer, mark.pin)]}>{mark.index + 1}</b>
        <span
          >{pinCaption(mark, editor, fr)}<small
            >{layerName(layer, mark.layer, fr)} · Ch. {editor.dateOf(mark.pin)}</small
          ></span
        ><ToolIcon name="arrow" /></button
      >
    {/each}
  </section>
  <button
    class="zoom-group"
    onclick={() => {
      zoom()
      dialog.close()
    }}><ToolIcon name="plus" />{fr ? 'Agrandir cette zone' : 'Zoom to area'}</button
  >
</dialog>

<style>
  dialog {
    width: min(360px, calc(100vw - 24px));
    margin: auto;
    inset: 0;
    padding: 0 12px;
    color: #eff5f5;
    background: #10242e;
    border: 1px solid #47616b;
    border-radius: 12px;
    box-shadow: 0 12px 50px #0007;
  }
  dialog::backdrop {
    background: #01080966;
  }
  header,
  .member {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 4px 5px;
  }
  h2 {
    font-size: 1rem;
  }
  section {
    max-height: min(50dvh, 370px);
    overflow: auto;
  }
  button {
    height: 44px;
    min-width: 40px;
  }
  .member {
    width: 100%;
    height: auto;
    min-height: 56px;
    border-block-start: 1px solid var(--rule);
    text-align: left;
  }
  b {
    width: 27px;
    height: 27px;
    border-radius: 50%;
    color: #0a1a22;
    display: grid;
    place-items: center;
  }
  span {
    flex: 1;
    overflow-wrap: anywhere;
  }
  small {
    display: block;
    color: var(--quiet);
  }
  .zoom-group {
    color: var(--gold);
    gap: 8px;
    width: 100%;
    border-top: 1px solid var(--rule);
  }
</style>
