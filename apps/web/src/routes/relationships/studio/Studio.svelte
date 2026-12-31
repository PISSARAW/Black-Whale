<script lang="ts">
  import { onMount, tick, untrack } from 'svelte'
  import { locale, link } from '$lib/i18n'
  import type { RecordNode } from '../atlas/graph'
  import { findNodes, indexGraph, type Graph } from '../atlas/graph'
  import { Editor } from './editor.svelte'
  import { observeBoardPage } from './live'
  import { Gestures } from './gestures.svelte'
  import { tools, evidence, piece, type Tool as Mode, type Piece, type Snapshot } from './document'
  import { messages, toolsText } from './labels'
  import Drawing from './Drawing.svelte'
  import Scenes from './Scenes.svelte'
  import Overlays from './Overlays.svelte'
  import Presence from './Presence.svelte'
  import Selection from './Selection.svelte'
  import Sharing from './Sharing.svelte'
  import Tool from './Tool.svelte'
  import Icon from '../Icon.svelte'
  import './studio.css'

  let {
    chapter,
    pins,
    visit,
    returnLocal,
    consumed,
  }: {
    chapter: number
    pins: RecordNode[]
    visit: (id: string) => void
    returnLocal: () => void
    consumed: () => void
  } = $props()
  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Sans titre' : 'Untitled')
  const e = untrack(() => new Editor(title, chapter))
  const g = new Gestures(e)
  let sharing: Sharing
  let upload = $state<HTMLInputElement>()
  let dialog: HTMLDialogElement
  let draft = $state('')
  let selected = $state<Piece>()
  let popup = $state<'new' | 'rename' | 'edit' | 'note' | 'text' | 'delete' | 'source'>('new')
  let menu = $state<'boards' | 'layers' | 'export'>()
  let graph = $state.raw<Graph>()
  let failed = $state(false)
  const w = $derived(toolsText[$locale])
  const main = $derived(e.active?.access?.role)
  const local = $derived(!main || main === 'owner')
  const danger = $derived(e.status !== 'ready' && e.status !== 'saving')
  const message = $derived(
    e.status !== 'ready'
      ? messages[$locale][e.status]
      : e.readOnly
        ? messages[$locale].readonly
        : e.shared
          ? fr
            ? 'Synchronisé'
            : 'Synced'
          : messages[$locale].ready,
  )
  const name = $derived(
    popup === 'new' ? (fr ? 'Nouveau tableau' : 'New board') : fr ? 'Nom du tableau' : 'Board name',
  )
  const matches = $derived(graph ? findNodes(graph, draft).slice(0, 35) : [])
  let exportBusy = $state(false)
  onMount(() => {
    const stopObserving = observeBoardPage(e)
    void e.start(pins).then(consumed)
    let step = 0
    const poll = setInterval(() => {
      if (!document.hidden && (!e.live.connected || e.status !== 'ready' || ++step % 8 === 0))
        void e.sync()
    }, 1500)
    return () => {
      stopObserving()
      clearInterval(poll)
      e.stop()
    }
  })
  function toggle(value: typeof menu) {
    menu = menu === value ? undefined : value
  }
  function openBoard(board: Snapshot) {
    menu = undefined
    returnLocal()
    e.open(board)
  }
  async function loadSources() {
    graph = undefined
    failed = false
    const board = e.active?.id
    try {
      const res = await fetch($link('/relationships/atlas?chapter=' + e.doc!.chapter))
      if (!res.ok) throw Error()
      const next = indexGraph(await res.json())
      if (e.active?.id === board) graph = next
    } catch {
      failed = true
    }
  }
  async function prompt(kind: typeof popup, item?: Piece) {
    popup = kind
    selected = item
    menu = undefined
    draft = item?.text ?? (kind === 'rename' ? e.doc!.name : '')
    if (kind === 'source') void loadSources()
    dialog.showModal()
    await tick()
    dialog.querySelector<HTMLInputElement | HTMLTextAreaElement>('input,textarea')?.select()
  }
  function saveInput() {
    const text = draft.trim()
    if (popup === 'new') {
      returnLocal()
      e.create(text)
    }
    if (popup === 'rename') e.commit(e.items, text)
    if (popup === 'edit' && selected) e.write(selected, text)
    if (popup === 'delete') void e.remove()
    if (popup === 'text' || popup === 'note') {
      g.add(
        piece(popup, g.center, {
          text,
          h: popup === 'text' ? 72 : 128,
          color: popup === 'text' ? 0 : 5,
        }),
      )
    }
    dialog.close()
  }
  function tool(mode: Mode) {
    menu = undefined
    e.selected = []
    if (mode === 'note' || mode === 'text') {
      void prompt(mode)
      return
    }
    e.tool = mode
  }
  async function inspect(item: Piece) {
    if (item.ref) {
      visit(item.ref)
      return
    }
    if (item.kind === 'file') {
      await (await import('./media')).downloadFile(item)
      return
    }
    if (e.readOnly || item.locked || ['image', 'arrow', 'pen'].includes(item.kind)) return
    await prompt('edit', item)
  }
  async function attach(file?: File) {
    if (!file || e.readOnly) return
    const id = e.active?.id
    try {
      const item = await (await import('./media')).attachment(file)
      if (e.active?.id === id) g.add(piece(item.kind!, g.center, item))
    } catch {
      e.status = 'invalid'
    }
    if (upload) upload.value = ''
  }
  async function download(pdf: boolean) {
    if (!g.svg || !e.doc) return
    menu = undefined
    exportBusy = true
    try {
      await (await import('./media')).render(g.svg, e.doc, pdf)
    } catch {
      e.status = 'invalid'
    } finally {
      exportBusy = false
    }
  }
  function keys(ev: KeyboardEvent) {
    if (document.querySelector('dialog[open]') || ev.target instanceof HTMLInputElement) return
    if (ev.key === 'Escape') {
      menu = undefined
      e.selected = []
      e.tool = 'move'
      ev.preventDefault()
      return
    }
    if (!e.active || e.readOnly || e.dragging) return
    if (ev.key === 'Delete' || ev.key === 'Backspace') {
      ev.preventDefault()
      e.erase()
      return
    }
    shortcuts(ev)
  }
  function shortcuts(ev: KeyboardEvent) {
    if (!ev.metaKey && !ev.ctrlKey) return
    const actions: Record<string, () => void> = {
      a: () => (e.selected = e.items.map((i) => i.id)),
      z: () => e.undo(ev.shiftKey),
      y: () => e.undo(true),
      d: () => e.copy(),
      g: () => e.group(),
    }
    const action = actions[ev.key.toLowerCase()]
    if (action) {
      ev.preventDefault()
      action()
    }
  }
</script>

<svelte:window onkeydown={keys} />
<section class="studio" class:presenting={g.presenting} aria-label={fr ? 'Tableaux' : 'Boards'}>
  {#if !e.doc}
    <div class="studio-wait" role="status">
      {message}{#if e.status === 'denied'}<button
          onclick={() => {
            returnLocal()
            e.create(title)
          }}>{fr ? 'Créer un tableau privé' : 'Create private board'}</button
        >{/if}
    </div>
  {:else}
    <header class="studio-head">
      <button class="board-title" onclick={() => toggle('boards')} aria-expanded={menu === 'boards'}
        ><Icon name="board" /><strong>{e.doc.name}</strong><Icon name="down" size={14} /></button
      >
      <span class="sync" class:danger role="status">{message}</span>
      {#if e.peers.length}<Presence peers={e.peers} {g} {fr} />{/if}
      <div class="studio-actions">
        {#key e.active?.id}<Scenes {g} {fr} close={() => (menu = undefined)} />{/key}
        {#if !e.readOnly}
          <button
            class="tool"
            aria-label={fr ? 'Annuler' : 'Undo'}
            title={fr ? 'Annuler' : 'Undo'}
            disabled={!e.past.length}
            onclick={() => e.undo()}><Tool name="undo" /></button
          >
          <button
            class="tool"
            aria-label={fr ? 'Rétablir' : 'Redo'}
            title={fr ? 'Rétablir' : 'Redo'}
            disabled={!e.future.length}
            onclick={() => e.undo(true)}><Tool name="redo" /></button
          >
        {/if}
        <button
          class="tool"
          title={fr ? 'Calques' : 'Layers'}
          aria-label={fr ? 'Calques' : 'Layers'}
          aria-pressed={menu === 'layers'}
          onclick={() => toggle('layers')}><Tool name="layer" /></button
        >
        <button
          class="tool"
          disabled={exportBusy}
          title={fr ? 'Exporter' : 'Export'}
          aria-label={fr ? 'Exporter' : 'Export'}
          onclick={() => toggle('export')}><Tool name="more" /></button
        >
        {#if local}<button
            class="collab"
            aria-label={fr ? 'Partager le tableau' : 'Share board'}
            onclick={() => sharing.open()}
            ><Tool name="share" /><span>{fr ? 'Partager' : 'Share'}</span></button
          >{/if}
      </div>
    </header>
    <div
      class="studio-paper"
      role="presentation"
      ondragover={(ev) => ev.preventDefault()}
      ondrop={(ev) => {
        ev.preventDefault()
        void attach(ev.dataTransfer?.files[0])
      }}
    >
      {#key e.active?.id}<Drawing gestures={g} {inspect} {fr} />{/key}
      {#if !e.items.length && !g.busy}
        <div class="starter">
          {#if !e.readOnly}<button onclick={() => prompt('source')}
              ><Icon name="plus" />{fr ? 'Ajouter une source' : 'Add a source'}</button
            >
            <p>
              {fr
                ? 'ou déposez une image, un PDF ou un fichier texte'
                : 'or drop an image, PDF or text file'}
            </p>{:else}{fr ? 'Tableau vide' : 'Empty board'}{/if}
        </div>
      {/if}
      <Overlays {g} {fr} />
      <Selection edit={e} {fr} {inspect} />
      <div class="studio-strip magnify">
        <button
          class="tool"
          aria-label={fr ? 'Réduire' : 'Zoom out'}
          onclick={() => g.camera.scale(1 / 1.2)}><Icon name="minus" /></button
        >
        <button onclick={() => g.fit()} title={fr ? 'Tout afficher' : 'Fit all'}
          >{Math.round(g.camera.zoom * 100)} %</button
        >
        <button
          class="tool"
          aria-label={fr ? 'Agrandir' : 'Zoom in'}
          onclick={() => g.camera.scale(1.2)}><Icon name="plus" /></button
        >
      </div>
      {#if !e.readOnly}
        <div class="studio-strip palette">
          {#each tools as mode (mode)}
            <button
              class="tool"
              title={w[mode]}
              aria-label={w[mode]}
              aria-pressed={e.tool === mode}
              onclick={() => tool(mode)}><Tool name={mode} /></button
            >
          {/each}
          <i></i>
          <button
            class="tool"
            title={fr ? 'Ajouter une source' : 'Add a source'}
            aria-label={fr ? 'Épingler une source' : 'Pin a source'}
            onclick={() => prompt('source')}><Icon name="book" /></button
          >
          <button
            class="tool"
            aria-label={fr ? 'Importer une pièce jointe' : 'Import attachment'}
            title={fr ? 'Image, PDF ou texte (300 Ko)' : 'Image, PDF or text (300 KB)'}
            onclick={() => upload?.click()}><Tool name="upload" /></button
          >
          <input
            type="file"
            hidden
            bind:this={upload}
            accept="image/png,image/jpeg,image/webp,application/pdf,text/plain"
            onchange={() => attach(upload?.files?.[0])}
          />
        </div>
      {/if}
      {#if menu}
        <button
          class="studio-away"
          aria-label={fr ? 'Fermer' : 'Close'}
          onclick={() => (menu = undefined)}
        ></button>
        <div class="studio-menu" class:shelf={menu === 'boards'}>
          {#if menu === 'boards'}
            <button onclick={() => prompt('new')}
              ><Icon name="plus" />{fr ? 'Nouveau tableau' : 'New board'}</button
            >
            {#if !e.readOnly}<button onclick={() => prompt('rename')}
                >{fr ? 'Renommer' : 'Rename'}</button
              >{/if}
            <button
              onclick={() => {
                returnLocal()
                e.duplicate()
                menu = undefined
              }}>{fr ? 'Dupliquer sur cet appareil' : 'Duplicate on device'}</button
            >
            {#if !e.shared}<button class="danger" onclick={() => prompt('delete')}
                >{fr ? 'Supprimer ce tableau' : 'Delete this board'}</button
              >{/if}
            <h3>{fr ? 'Mes tableaux' : 'My boards'}</h3>
            {#each e.boards as b (b.id)}
              <button
                aria-current={e.active?.id === b.id ? 'true' : undefined}
                onclick={() => openBoard(b)}
                ><Icon name={b.access ? 'link' : 'board'} /><span>{b.doc.name}</span><small
                  >Ch. {b.doc.chapter}</small
                ></button
              >
            {/each}
          {:else if menu === 'layers'}
            <h3>{fr ? 'Calques' : 'Layers'} · {e.items.length}</h3>
            {#if e.editable.length && !e.readOnly}
              <button onclick={() => e.layer(true)}
                >{fr ? 'Au premier plan' : 'Bring to front'}</button
              >
              <button onclick={() => e.layer(false)}
                >{fr ? 'À l’arrière-plan' : 'Send to back'}</button
              >
            {/if}
            <button onclick={() => (e.multi = !e.multi)} aria-pressed={e.multi}
              >{fr ? 'Sélection multiple' : 'Multiselect'}{e.multi ? ' ✓' : ''}</button
            >
            {#each [...e.items].reverse() as i (i.id)}
              <button
                aria-pressed={e.selected.includes(i.id)}
                onclick={() => {
                  e.select(i.id, e.multi)
                  if (!e.multi) menu = undefined
                }}
                >{#if i.locked}<Tool name="lock" />{/if}<span>{i.text || w[i.kind]}</span></button
              >
            {/each}
          {:else}
            <button disabled={!e.items.length} onclick={() => download(false)}
              >{fr ? 'Exporter en PNG' : 'Export PNG'}</button
            >
            <button disabled={!e.items.length} onclick={() => download(true)}
              >{fr ? 'Exporter en PDF' : 'Export PDF'}</button
            >
          {/if}
        </div>
      {/if}
    </div>
  {/if}
  <Sharing edit={e} {fr} bind:this={sharing} />
  <dialog class="studio-pop" bind:this={dialog}>
    <form
      onsubmit={(ev) => {
        ev.preventDefault()
        if (popup !== 'source') saveInput()
      }}
    >
      {#if popup === 'source'}
        <h2>{fr ? 'Épingler une source' : 'Pin a source'}</h2>
        <input
          type="search"
          aria-label={fr ? 'Rechercher une source' : 'Find a source'}
          placeholder={fr ? 'Personnage, lieu, scène, Nen…' : 'Character, place, scene, Nen…'}
          bind:value={draft}
        />
        <div class="source-list">
          {#each matches as n (n.id)}
            <button
              type="button"
              onclick={() => {
                g.add(evidence([n], g.center)[0])
                dialog.close()
              }}>{n.name} {n.chapter ? ' · Ch. ' + n.chapter : ''}</button
            >
          {:else}<p>
              {failed
                ? fr
                  ? 'Archives indisponibles'
                  : 'Archive unavailable'
                : graph
                  ? fr
                    ? 'Aucun résultat'
                    : 'No results'
                  : '…'}
            </p>{/each}
        </div>
      {:else if popup === 'delete'}<h2>{fr ? 'Supprimer ce tableau ?' : 'Delete this board?'}</h2>
        <p>{e.doc?.name}</p>
      {:else if popup === 'new' || popup === 'rename'}<label
          >{name}<input required maxlength="96" bind:value={draft} /></label
        >
      {:else}<label
          >{popup === 'edit' ? (fr ? 'Modifier le texte' : 'Edit text') : w[popup]}<textarea
            rows="5"
            maxlength="1600"
            bind:value={draft}></textarea></label
        >
      {/if}
      <div class="actions">
        <button type="button" onclick={() => dialog.close()}>{fr ? 'Fermer' : 'Close'}</button>
        {#if popup !== 'source'}<button
            class="primary"
            type="submit"
            disabled={!draft.trim() && popup !== 'delete'}
            >{popup === 'delete'
              ? fr
                ? 'Supprimer'
                : 'Delete'
              : fr
                ? 'Enregistrer'
                : 'Save'}</button
          >{/if}
      </div>
    </form>
  </dialog>
</section>
