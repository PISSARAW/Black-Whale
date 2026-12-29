<script lang="ts">
  import { onMount } from 'svelte'
  import { deckName, layerName, categories, type Pin } from './atlas'
  import { statuses } from './narrative'
  import ColumnManager from './ColumnManager.svelte'
  import ToolIcon from './ToolIcon.svelte'
  import type { Editor } from './editor.svelte'
  let { editor, fr }: { editor: Editor; fr: boolean } = $props()
  let dialog: HTMLDialogElement
  let story = $derived(editor.catalogue)
  let labels = $derived(statuses(fr))
  function name(pin: Pin) {
    return story.characters.find((c) => c.id === pin.character)?.name ?? '—'
  }
  let hidden = $state<string[]>([])
  let keys = $derived(
    fr
      ? ['Personnage', 'Faction', 'Événement', 'Révélation', 'Statut', 'Notes']
      : ['Character', 'Faction', 'Event', 'Reveal', 'Status', 'Notes'],
  )
  let order = $state(-1)
  let sign = $state(1)
  let titles = $derived([
    fr ? 'Pont' : 'Deck',
    fr ? 'Repère' : 'Pin',
    ...keys,
    ...(editor.plan.columns ?? []),
  ])
  function show(i: number) {
    return i < 2 || i >= 8 || !hidden.includes(keys[i - 2])
  }
  function faction(pin: Pin) {
    return story.factions.find((f) => f.id === pin.faction)?.name ?? '—'
  }
  function cell(p: Pin) {
    return (
      [
        deckName(p.deck),
        p.label,
        name(p),
        faction(p),
        editor.dateOf(p),
        p.chapter ?? editor.plan.chapter,
        p.status ? labels[p.status] : '',
        p.note,
      ][order] ??
      p.fields?.[titles[order]] ??
      ''
    )
  }
  let rows = $derived.by(() => {
    const list = editor.layer.pins
      .map((pin, i) => ({ pin, i }))
      .filter((row) => editor.allowed(row.pin))
    if (order < 0) return list
    const collator = new Intl.Collator(fr ? 'fr' : 'en', { numeric: true })
    return list.sort((a, b) => sign * collator.compare(String(cell(a.pin)), String(cell(b.pin))))
  })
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
  <ColumnManager {editor} {fr} choices={keys} bind:hidden />
  <div>
    <table>
      <thead
        ><tr>
          {#each titles as title, i (i)}
            {#if show(i)}<th
                aria-sort={order === i ? (sign === 1 ? 'ascending' : 'descending') : 'none'}
                ><button
                  onclick={() => {
                    sign = i === order ? -sign : 1
                    order = i
                  }}>{title} {order === i ? (sign === 1 ? '↑' : '↓') : ''}</button
                ></th
              >{/if}
          {/each}
        </tr></thead
      >
      <tbody>
        {#each rows as { pin, i } (i)}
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
            {#if show(2)}<td>{name(pin)}</td>{/if}
            {#if show(3)}<td>{faction(pin)}</td>{/if}
            {#if show(4)}<td>{editor.dateOf(pin)}</td>{/if}
            {#if show(5)}<td>{pin.chapter ?? editor.plan.chapter}</td>{/if}
            {#if show(6)}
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
            {/if}{#if show(7)}<td
                ><textarea
                  rows="2"
                  maxlength="240"
                  aria-label={'Notes ' + (i + 1)}
                  readonly={editor.viewing}
                  value={pin.note}
                  oninput={(e) => editor.changePin(i, { note: e.currentTarget.value }, 'note' + i)}
                  onblur={editor.endField}></textarea></td
              >
            {/if}
            {#each editor.plan.columns ?? [] as col (col)}
              <td
                ><input
                  aria-label={col + ' ' + (i + 1)}
                  maxlength="240"
                  readonly={editor.viewing}
                  value={pin.fields?.[col] ?? ''}
                  oninput={(e) =>
                    editor.changePin(
                      i,
                      { fields: { ...pin.fields, [col]: e.currentTarget.value } },
                      'field' + i + ':' + col,
                    )}
                  onblur={editor.endField}
                /></td
              >
            {/each}
          </tr>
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
  dialog:has(:global(details[open])) > div {
    max-height: 43dvh;
  }
  dialog::backdrop {
    background: #010809aa;
  }
  div {
    max-height: 65dvh;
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
