<script lang="ts">
  import { onMount } from 'svelte'
  import type { Atlas } from '../types'
  import type { Viewer } from '../viewer'
  import Editor from './Editor.svelte'
  import { read, write, changed } from './book'
  import { labels, kinds, places, type Note } from './model'
  import { pack, unpack, maxBytes } from './exchange'
  import { draft } from './draft'
  export let atlas: Atlas
  export let viewer: Viewer | undefined
  export let locate: (id: string) => void
  const tr = (en: string, fr: string) => (atlas.fr ? fr : en)
  const names = places(atlas),
    titles = labels(atlas.fr)
  let book: ReturnType<typeof read> = { notes: [], raw: null }
  let pending: Note[] = [],
    filter = '',
    status = '',
    editing: Note | undefined,
    active: Note | undefined
  function clear() {
    if (active) viewer?.compare()
    active = undefined
  }
  function refresh() {
    clear()
    try {
      book = read(atlas)
      status = ''
    } catch {
      status = tr('Notebook unavailable', 'Carnet indisponible')
    }
  }
  onMount(() => {
    refresh()
    window.addEventListener(changed, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      clear()
      window.removeEventListener(changed, refresh)
      window.removeEventListener('storage', refresh)
    }
  })
  function commit(next: Note[]) {
    try {
      write(atlas, book, next)
      pending = []
      editing = undefined
      status = tr('Saved', 'Enregistré')
    } catch {
      status = tr(
        'Storage full or stale. Reopen this panel.',
        'Stockage plein ou modifié. Rouvre ce panneau.',
      )
    }
  }
  async function preview(file?: File) {
    pending = []
    if (!file) return
    try {
      if (file.size > maxBytes) throw Error('Size')
      pending = unpack(atlas, await file.text())
      status = ''
    } catch {
      status = tr('Invalid file or different edition', 'Fichier invalide ou autre édition')
    }
  }
  function show(n: Note) {
    if (!viewer || !n.point) return
    const pin = atlas.pins.find((p) => p.id === n.place)
    viewer.compare({
      point: n.point,
      origin: pin?.survey?.precision === 'unknown' ? undefined : pin?.at,
    })
    viewer.flyTo(n.point, Math.min(pin?.zoom ?? 5, 12))
    active = n
  }
</script>

<details>
  <summary>{tr('Community notebook', 'Carnet communautaire')} · {book.notes.length}</summary>
  <p>
    {tr(
      'Stored on this browser for this edition only. Add notes on place cards.',
      'Carnet local propre à cette édition. Ajoute des notes depuis les fiches des lieux.',
    )} · {atlas.limit ?? tr('Full', 'Intégrale')}
  </p>
  <select aria-label={tr('Filter', 'Filtrer')} bind:value={filter}
    ><option value="">{tr('All', 'Tout')}</option>{#each kinds as k (k)}<option value={k}
        >{titles[k]}</option
      >{/each}</select
  >
  {#if active}<button on:click={clear}>{tr('Remove gold ring', 'Retirer le cercle doré')}</button
    >{/if}
  {#each book.notes.filter((n) => !filter || n.kind === filter) as n (JSON.stringify(n))}
    <article>
      <button on:click={() => locate(n.place)}>{names.get(n.place)}</button> · {titles[n.kind]}
      {n.chapter ? 'Ch. ' + n.chapter : ''}
      <p>{n.text}</p>
      {#if n.point}<button disabled={!viewer} on:click={() => show(n)}
          >{tr('Compare', 'Comparer')} · {n.point.join(', ')}</button
        >{/if}
      <button on:click={() => (editing = editing === n ? undefined : n)}
        >{editing === n ? tr('Cancel', 'Annuler') : tr('Edit', 'Modifier')}</button
      >
      <button
        on:click={() => {
          if (window.confirm(tr('Delete this note?', 'Supprimer cette note ?')))
            commit(book.notes.filter((item) => item !== n))
        }}>{tr('Delete', 'Supprimer')}</button
      >
      {#if editing === n}<Editor
          {atlas}
          id={n.place}
          original={n}
          done={() => (editing = undefined)}
        />{/if}
      {#if n.kind !== 'annotation'}<details>
          <summary>{tr('Submit a proposal', 'Soumettre une proposition')}</summary>
          <p>
            {tr(
              'Opening sends this text to GitHub. Posting is public. Remove spoilers and personal details.',
              'Ouvrir transmet le texte à GitHub. La publication est publique. Retire spoilers et données personnelles.',
            )}
          </p>
          {#if draft(atlas, n).length < 7500}<a
              href={draft(atlas, n)}
              target="_blank"
              rel="noreferrer noopener">{tr('Review on GitHub', 'Relire sur GitHub')} ↗</a
            >{:else}{tr('Shorten the proposal', 'Raccourcis la proposition')}{/if}
        </details>{/if}
    </article>
  {/each}
  {#if book.notes.some((n) => n.kind !== 'annotation')}<a
      download="hunter-earth-proposals.json"
      href={'data:application/json;charset=utf-8,' + encodeURIComponent(pack(atlas, book.notes))}
      >{tr(
        'Export all proposals except private notes',
        'Exporter toutes les propositions hors notes privées',
      )} · JSON</a
    >{/if}
  <p>
    {tr(
      'Only open trusted files. Free text may contain spoilers.',
      'Ouvre uniquement les fichiers de confiance. Le texte peut contenir des spoilers.',
    )}
  </p>
  <label
    >{tr('Import proposals', 'Importer des propositions')}<input
      type="file"
      accept=".json"
      on:change={(e) => {
        preview(e.currentTarget.files?.[0])
        e.currentTarget.value = ''
      }}
    /></label
  >
  {#each pending as n (JSON.stringify(n))}<article>
      {names.get(n.place)} · {titles[n.kind]} · {n.chapter ?? ''}
      {n.point?.join(', ') ?? ''}
      <p>{n.text}</p>
    </article>{/each}
  {#if pending.length}<button on:click={() => commit([...book.notes, ...pending])}
      >{tr('Merge unique proposals', 'Fusionner sans doublons')}</button
    ><button on:click={() => (pending = [])}>{tr('Cancel', 'Annuler')}</button>{/if}
  <p role="status">{status}</p>
</details>

<style>
  details {
    margin: 0.65rem 0;
  }
  summary {
    cursor: pointer;
    color: #a6e6db;
  }
  article {
    border-top: 1px solid #345360;
    margin: 0.6rem 0;
    padding: 0.6rem 0;
    overflow-wrap: anywhere;
  }
  p {
    white-space: pre-wrap;
    font-size: 0.86rem;
  }
  a {
    color: #ffd182;
  }
  input {
    max-width: 100%;
  }
</style>
