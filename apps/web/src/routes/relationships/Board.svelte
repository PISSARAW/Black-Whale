<script lang="ts">
  import './board.css'
  import { tick, untrack } from 'svelte'
  import { t, locale } from '$lib/i18n'
  import { words } from './copy'
  import { Camera } from './camera.svelte'
  import { framing, readSheet, type Sheet } from './geometry'
  import {
    collapse,
    kinds,
    network,
    organisation,
    type Faction,
    type Point,
    type Tie,
    type Item,
    type Kind,
  } from './model'
  import Icon from './Icon.svelte'
  import Panel from './chronology/Panel.svelte'
  import Comparison from './Comparison.svelte'
  import type { Archive, Select, Period } from './model'
  import Diagram from './Diagram.svelte'

  let {
    active,
    factions,
    ties,
    tree,
    chapter,
    choose,
    detail,
    selected,
    person,
    filter,
    changeFilter,
    openTree,
    data,
    select,
    compare,
    period,
    register,
    changeRegister,
    against,
  }: {
    active: Faction
    factions: Faction[]
    ties: Tie[]
    tree: boolean
    chapter: number
    choose: (item: Item) => void
    detail: (tie: Tie) => void
    selected: string
    person?: string
    filter: Kind | 'all'
    changeFilter: (f: Kind | 'all') => void
    data: Archive
    select: Select
    period: Period
    register: string
    changeRegister: (value: string) => void
    compare: (id?: string) => void
    against?: Faction
    openTree: () => void
  } = $props()
  const w = $derived(words[$locale])
  const labels = $derived({ ...$t.factions.relationTypes, recruitment: w.recruitment })
  let width = $state(0),
    height = $state(0)
  const fr = $derived($locale === 'fr')
  const modes = $derived([
    { id: '', label: fr ? 'Hiérarchie' : 'Hierarchy' },
    { id: 'influence', label: fr ? 'Influences' : 'Influences' },
    { id: 'history', label: fr ? 'Évolution' : 'Changes' },
  ])
  const mode = $derived(tree ? (modes.find((m) => m.id === register) ?? modes[0]) : modes[0])
  const narrow = $derived(width > 0 && width < 530)
  let folded = $state<string[]>([])
  const full = $derived(
    tree ? organisation(active, narrow) : network(active, factions, { ties, narrow }),
  )
  const original = $derived(tree ? collapse(full, folded) : full)
  function toggle(id: string) {
    folded = folded.includes(id) ? folded.filter((i) => i !== id) : [...folded, id]
  }
  function reveal(item: Item) {
    // Pan only as far as necessary, keeping the rest of the chain in view.
    const delta = (pos: number, limit: number) => Math.max(-limit, Math.min(limit, pos)) - pos
    const { zoom, pan } = camera
    const x = delta(item.x * zoom + pan.x, Math.max(0, width / 2 - 111 * zoom - 6))
    const y = delta(item.y * zoom + pan.y, Math.max(0, height / 2 - 46 * zoom - 48))
    if (x || y) camera.pan = { x: pan.x + x, y: pan.y + y }
  }
  $effect(() => {
    const focused = person
    if (!tree || !focused) return
    const node = full.items.find((i) => i.person?.id === focused)
    if (!node) return
    untrack(() => {
      if (!original.items.some((i) => i.id === node.id)) folded = []
      void tick().then(() => {
        const item = diagram.items.find((i) => i.id === node.id)
        if (!item || !width) return
        reveal(item)
      })
    })
  })
  const storage = $derived(['bw-factions-v1', active.id, chapter, tree, narrow, filter].join('.'))
  let storageWarning = $state(false)
  let sheet = $state<Sheet>({ offsets: {}, notes: [] })
  let editor: HTMLDialogElement
  let input: HTMLTextAreaElement
  let draft = $state('')
  let editing = $state('')
  const camera = new Camera({ onMove: move, onEnd: save, fit })
  const diagram = $derived({
    lines: original.lines,
    items: original.items.map((item) => {
      const delta = sheet.offsets[item.id]
      return delta ? { ...item, x: item.x + delta.x, y: item.y + delta.y } : item
    }),
  })

  $effect(() => {
    folded = []
    storageWarning = false
    draft = ''
    editing = ''
    sheet = readSheet(storage)
  })

  $effect(() => {
    if (width && height && original) {
      untrack(() => fit(false))
    }
  })

  function fit(all = true) {
    const points: Point[] = [...diagram.items, ...sheet.notes]
    const frame = framing(points, { x: width, y: height }, tree)
    const minimum = tree ? (narrow ? 0.72 : 0.85) : 0
    if (!all && frame.zoom < minimum) {
      const top = Math.min(...diagram.items.map((item) => item.y))
      camera.centre(minimum, -height / 2 + 90 - top * minimum)
    } else {
      camera.centre(frame.zoom)
      camera.pan = { x: frame.x, y: frame.y }
    }
  }
  function move(id: string, delta: Point) {
    const note = sheet.notes.find((n) => n.id === id)
    const point = note ?? sheet.offsets[id] ?? { x: 0, y: 0 }
    point.x += delta.x
    point.y += delta.y
    if (!note) sheet.offsets[id] = point
  }
  function save() {
    try {
      localStorage.setItem(storage, JSON.stringify(sheet))
    } catch {
      storageWarning = true
    }
  }
  function reset() {
    sheet.offsets = {}
    save()
    fit()
  }
  async function edit(id = '') {
    editing = id
    draft = sheet.notes.find((n) => n.id === id)?.text ?? ''
    editor.showModal()
    await tick()
    input.focus()
  }
  function updateNote(remove = false) {
    const previous = sheet.notes.find((n) => n.id === editing)
    if (remove) sheet.notes = sheet.notes.filter((n) => n.id !== editing)
    else if (previous) previous.text = draft.trim()
    else
      sheet.notes.push({
        id: 'note-' + Date.now(),
        text: draft.trim(),
        x: (width * 0.18 - camera.pan.x) / camera.zoom,
        y: (-height * 0.19 - camera.pan.y) / camera.zoom,
      })
    save()
    editor.close()
  }
</script>

<section
  class="board"
  aria-label={tree ? w.tree : w.map}
  aria-busy={!width || !height}
  bind:clientWidth={width}
  bind:clientHeight={height}
>
  <!-- The graph is a keyboard-operated application with pan and zoom commands. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
  <div
    class="paper"
    inert={!!mode.id || !!against}
    role="application"
    aria-label={w.guide}
    tabindex="0"
    class:moving={camera.moving}
    style:background-position={camera.pan.x + 'px ' + camera.pan.y + 'px'}
    style:background-size={22 * camera.zoom + 'px ' + 22 * camera.zoom + 'px'}
    onpointerdown={(e) => camera.down(e)}
    onpointermove={(e) => camera.move(e)}
    onpointerup={(e) => camera.up(e)}
    onpointercancel={(e) => camera.up(e)}
    onclickcapture={(e) => camera.capture(e)}
    onkeydown={(e) => camera.key(e)}
    onwheel={(e) => camera.wheel(e)}
  >
    <div
      class="world"
      style:--read={Math.max(1, Math.min(tree ? 1.08 : 1.29, 1 / camera.zoom))}
      style:transform={'translate(' +
        camera.pan.x +
        'px,' +
        camera.pan.y +
        'px) scale(' +
        camera.zoom +
        ')'}
    >
      <Diagram
        {diagram}
        {folded}
        {toggle}
        branches={full.lines}
        {tree}
        {person}
        {selected}
        {choose}
        {detail}
      />
      {#each sheet.notes as note (note.id)}
        <button
          data-move={note.id}
          class="note"
          style:left={note.x + 'px'}
          style:top={note.y + 'px'}
          onclick={() => edit(note.id)}>{note.text}</button
        >
      {/each}
    </div>
  </div>
  {#if !tree}
    <label class="picker bar">
      <Icon name="filter" size={16} />
      <span>{filter === 'all' ? w.filters : labels[filter]}</span><Icon name="down" size={15} />
      <select
        aria-label={$t.factions.filterConnections}
        value={filter}
        onchange={(e) => changeFilter(e.currentTarget.value as Kind | 'all')}
      >
        <option value="all">{w.filters}</option>
        {#each kinds as kind (kind)}<option value={kind}>{labels[kind]}</option>{/each}
      </select>
    </label>
  {:else}
    {#if mode.id && !against}<Panel {period} {data} {active} {select} mode={mode.id} />{/if}
    <Comparison {data} {active} {against} {select} pick={compare} />
    {#if !against}
      <label class="picker bar tree">
        <Icon name="tree" size={16} /><span>{mode.label}</span><Icon name="down" size={14} />
        <select
          aria-label={fr ? 'Vue de l’organigramme' : 'Organisation view'}
          value={mode.id}
          onchange={(ev) => changeRegister(ev.currentTarget.value)}
        >
          {#each modes as item (item.id)}<option value={item.id}>{item.label}</option>{/each}
        </select>
      </label>
    {/if}
  {/if}
  {#if !tree && !diagram.lines.length}
    <div class="unlinked">
      {filter === 'all' ? w.empty : w.filtered}
      {#if filter !== 'all'}
        <button onclick={() => changeFilter('all')}>{$t.common.resetFilters}</button>
      {:else if active.members.length}
        <button onclick={openTree}>{w.tree} · {active.members.length}</button>
      {/if}
    </div>
  {/if}
  {#if storageWarning}<p role="status" class="warning">{w.storageWarning}</p>{/if}
  {#if !mode.id && !against}
    <div class="zoom bar">
      <button
        class="tool"
        title={w.zoomOut}
        aria-label={w.zoomOut}
        onclick={() => camera.scale(1 / 1.2)}><Icon name="minus" /></button
      >
      <button class="value" aria-label={w.fit} title={w.fit} onclick={() => fit(false)}
        >{Math.round(camera.zoom * 100)} %</button
      >
      <button class="tool" title={w.zoomIn} aria-label={w.zoomIn} onclick={() => camera.scale(1.2)}
        ><Icon name="plus" /></button
      >
      <i></i>
      <button class="tool" title={w.fitAll} aria-label={w.fitAll} onclick={() => fit()}
        ><Icon name="fit" /></button
      >
    </div>
    <div class="tools bar">
      {#if tree && folded.length}<button class="unfold" onclick={() => (folded = [])}
          >{$locale === 'fr' ? 'Tout déplier' : 'Expand all'}</button
        >{/if}
      {#if Object.keys(sheet.offsets).length}
        <button class="tool" title={w.reset} aria-label={w.reset} onclick={reset}
          ><Icon name="reset" /></button
        >
      {/if}
      <button class="tool" title={w.addNote} aria-label={w.addNote} onclick={() => edit()}
        ><Icon name="note" size={19} /></button
      >
    </div>
  {/if}
</section>
<dialog class="sheet-popup" bind:this={editor} aria-label={w.note}>
  <form
    onsubmit={(e) => {
      e.preventDefault()
      updateNote()
    }}
  >
    <label for="faction-note">{w.note}</label>
    <textarea id="faction-note" bind:this={input} maxlength="280" rows="5" bind:value={draft}
    ></textarea>
    <p>{w.local}</p>
    <div>
      {#if editing}<button type="button" class="delete" onclick={() => updateNote(true)}
          >{w.delete}</button
        >{/if}
      <button type="button" onclick={() => editor.close()}>{w.clear}</button>
      <button type="submit" disabled={!draft.trim()}>{w.save}</button>
    </div>
  </form>
</dialog>
