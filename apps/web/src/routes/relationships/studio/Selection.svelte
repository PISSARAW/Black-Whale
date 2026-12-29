<script lang="ts">
  import type { Editor } from './editor.svelte'
  import { inks, type Piece } from './document'
  import { anchorable } from './connectors'
  import Tool from './Tool.svelte'
  let {
    edit: e,
    fr,
    inspect,
  }: { edit: Editor; fr: boolean; inspect: (i: Piece) => void } = $props()
  const one = $derived(e.picked.length === 1 ? e.picked[0] : undefined)
  const locked = $derived(e.picked.some((i) => i.locked))
  const grouped = $derived(
    e.picked[0]?.group && e.picked.every((i) => i.group === e.picked[0].group),
  )
  const action = $derived(
    one?.kind === 'file'
      ? fr
        ? 'Télécharger'
        : 'Download'
      : one?.ref
        ? fr
          ? 'Source'
          : 'Source'
        : fr
          ? 'Modifier'
          : 'Edit',
  )
</script>

{#if e.picked.length}
  <div class="studio-strip selection">
    {#if one && (!e.readOnly || one.ref || one.media) && !['arrow', 'pen', 'image'].includes(one.kind)}
      <button class="edit-word" onclick={() => inspect(one!)}>{action}</button>
    {/if}
    {#if !e.readOnly}
      {#each inks as ink, index (ink)}
        <button
          class="ink"
          style:--paint={ink}
          aria-label={(fr ? 'Couleur ' : 'Colour ') + (1 + index)}
          aria-pressed={e.picked.every((i) => i.color === index)}
          onclick={() => {
            e.color = index
            e.update((i) => ({ ...i, color: index }))
          }}
        ></button>
      {/each}
      <i></i>
      {#if e.picked.length === 2 && e.picked.every(anchorable)}
        <button class="edit-word" onclick={() => e.join()}>{fr ? 'Relier' : 'Connect'}</button>
      {/if}
      {#if one?.startId || one?.endId}
        <button
          class="edit-word"
          onclick={() => e.update((i) => ({ ...i, startId: undefined, endId: undefined }))}
          >{fr ? 'Détacher' : 'Detach'}</button
        >
      {/if}
      {#if e.picked.length > 1}
        <button
          class="tool"
          aria-pressed={!!grouped}
          aria-label={grouped ? (fr ? 'Dissocier' : 'Ungroup') : fr ? 'Grouper' : 'Group'}
          title={grouped ? (fr ? 'Dissocier' : 'Ungroup') : fr ? 'Grouper' : 'Group'}
          onclick={() => e.group()}><Tool name="group" /></button
        >
        <button
          class="tool"
          title={fr ? 'Aligner verticalement' : 'Align vertically'}
          aria-label={fr ? 'Aligner verticalement' : 'Align vertically'}
          onclick={() => e.align(true)}><Tool name="align" /></button
        >
        <button
          class="tool"
          title={fr ? 'Aligner horizontalement' : 'Align horizontally'}
          aria-label={fr ? 'Aligner horizontalement' : 'Align horizontally'}
          onclick={() => e.align(false)}><Tool name="vAlign" /></button
        >
      {/if}
      <button
        class="tool"
        aria-label={fr ? 'Dupliquer la sélection' : 'Duplicate selection'}
        title={fr ? 'Dupliquer la sélection' : 'Duplicate selection'}
        onclick={() => e.copy()}><Tool name="copy" /></button
      >
      <button
        class="tool"
        aria-pressed={locked}
        aria-label={fr ? 'Verrouiller' : 'Lock'}
        title={fr ? 'Verrouiller' : 'Lock'}
        onclick={() => e.update((i) => ({ ...i, locked: !locked }), true)}
        ><Tool name="lock" /></button
      >
      <button
        class="tool"
        disabled={locked}
        title={fr ? 'Supprimer la sélection' : 'Delete selection'}
        aria-label={fr ? 'Supprimer la sélection' : 'Delete selection'}
        onclick={() => e.erase()}><Tool name="trash" /></button
      >
    {/if}
  </div>
{/if}
