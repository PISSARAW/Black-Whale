<script lang="ts">
  import { onMount } from 'svelte'
  import { deckName, layerName, categories, type Pin } from './atlas'
  import { statuses } from './narrative'
  import ToolIcon from './ToolIcon.svelte'
  import type { Editor } from './editor.svelte'
  let { editor, fr }: { editor: Editor; fr: boolean } = $props()
  let dialog: HTMLDialogElement
  let story = $derived(editor.catalogue)
  let labels = $derived(statuses(fr))
  function name(pin: Pin) {
    return story.characters.find((c) => c.id === pin.character)?.name ?? '—'
  }
  onMount(() => {
    dialog.showModal()
    return () => dialog.close()
  })
</script>

<dialog bind:this={dialog} aria-labelledby="data-title" onclose={() => (editor.table = false)}>
  <header>
    <h2 id="data-title">
      {fr ? 'Tableau des repères' : 'Pin table'} · {layerName(editor.layer, editor.active, fr)}
    </h2>
    <button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => dialog.close()}
      ><ToolIcon name="close" /></button
    >
  </header>
  <div>
    <table>
      <thead
        ><tr
          ><th>{fr ? 'Pont' : 'Deck'}</th><th>{fr ? 'Repère' : 'Pin'}</th><th
            >{fr ? 'Personnage' : 'Character'}</th
          ><th>Faction</th><th>Ch.</th><th>{fr ? 'Statut' : 'Status'}</th><th>Notes</th></tr
        ></thead
      >
      <tbody>
        {#each editor.layer.pins as pin, i (i)}
          {#if editor.allowed(pin)}
            <tr>
              <td
                ><button
                  onclick={() => {
                    dialog.close()
                    editor.pick(i)
                  }}>{deckName(pin.deck)} ↗</button
                ></td
              >
              <td
                ><input
                  aria-label={(fr ? 'Repère ' : 'Pin ') + (i + 1)}
                  maxlength="60"
                  readonly={editor.viewing}
                  value={pin.label}
                  oninput={(e) => editor.changePin(i, { label: e.currentTarget.value }, 'name' + i)}
                  onblur={editor.endField}
                /></td
              >
              <td>{name(pin)}</td><td
                >{story.factions.find((f) => f.id === pin.faction)?.name ?? '—'}</td
              >
              <td>{pin.chapter ?? editor.plan.chapter}</td>
              <td
                ><select
                  disabled={editor.viewing}
                  aria-label={(fr ? 'Statut ' : 'Status ') + (i + 1)}
                  value={pin.status ?? ''}
                  onchange={(e) =>
                    editor.changePin(i, {
                      status: categories.find((c) => c === e.currentTarget.value),
                    })}
                >
                  <option value="">—</option>
                  {#each categories as c (c)}<option value={c}>{labels[c]}</option>{/each}
                </select></td
              >
              <td
                ><textarea
                  rows="2"
                  maxlength="240"
                  aria-label={'Notes ' + (i + 1)}
                  readonly={editor.viewing}
                  value={pin.note}
                  oninput={(e) => editor.changePin(i, { note: e.currentTarget.value }, 'note' + i)}
                  onblur={editor.endField}></textarea></td
              >
            </tr>
          {/if}
        {/each}
      </tbody>
    </table>
  </div>
</dialog>

<style>
  dialog {
    position: fixed;
    inset: 0;
    margin: auto;
    padding: 16px;
    border: 1px solid #3c5863;
    border-radius: 10px;
    background: #10252e;
    color: #eef6f4;
    max-width: 95vw;
    width: 1050px;
  }
  dialog::backdrop {
    background: #010809aa;
  }
  div {
    max-height: 67dvh;
    overflow: auto;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  h2 {
    font-size: 1.08rem;
    overflow-wrap: anywhere;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.82rem;
  }
  th {
    position: sticky;
    top: 0;
    background: #183743;
    text-align: left;
  }
  th,
  td {
    padding: 7px;
    border: 1px solid #314854;
  }
  input,
  textarea,
  select {
    background: #091b23;
    color: white;
    border: 1px solid #39525d;
    border-radius: 4px;
    padding: 7px;
    font: inherit;
  }
  input,
  textarea {
    width: 180px;
  }
  button {
    color: var(--gold);
    white-space: nowrap;
    min-width: 38px;
    min-height: 36px;
  }
</style>
