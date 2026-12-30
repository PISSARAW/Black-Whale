<script lang="ts">
  import { tick, untrack } from 'svelte'
  import { MAP_ASSETS } from '$lib/map/mapAssetRegistry'
  import { labelVisibility } from '$lib/components/map/planLabels'
  import { t } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import ToolIcon from './ToolIcon.svelte'
  import { decks, deckName, type Deck } from './atlas'
  import DrawingTools from './DrawingTools.svelte'
  import Ink from './Ink.svelte'
  import { sequence } from './chronology'
  import { replay } from './playback'
  import Investigation from './Investigation.svelte'
  import Timeline from './Timeline.svelte'
  import Movement from './Movement.svelte'
  import Cartography from './Cartography.svelte'
  import ClusterList from './ClusterList.svelte'
  import Callout from './Callout.svelte'
  import { cluster, type Group } from './cartography'
  import './bases.css'
  import type { Route, planner } from './routing'
  import {
    centre,
    coordinates,
    gestures,
    home,
    pan,
    paperWidth,
    zoom,
    type Point,
    type Handle,
  } from './camera'
  import type { Editor } from './editor.svelte'
  import { compactLabels } from './labels'
  import type { Place } from './places'
  import './chart.css'

  let {
    editor,
    fr,
    masked,
    places,
    limit,
    routes,
    navigation,
  }: {
    editor: Editor
    fr: boolean
    masked: boolean
    places: Place[]
    limit: () => void
    routes: Route[]
    navigation: ReturnType<typeof planner>
  } = $props()
  const room = $derived(navigation.room)
  const scene = $derived(
    editor.time === null
      ? null
      : replay(
          sequence(editor).events,
          { time: editor.time, compare: editor.compare },
          navigation.leg,
        ),
  )
  let deck = $derived(editor.deck)
  let Asset = $derived(MAP_ASSETS[deck])
  let width = $state(0),
    height = $state(0)
  let frame = $derived({ width, height })
  let viewport: HTMLDivElement
  let paper: HTMLDivElement
  let deckBar: HTMLElement
  let view = $state.raw(home)
  let preview = $state.raw<(Point & Handle) | null>(null)
  let size = $derived(paperWidth(frame) * view.scale)
  let distance = $derived([100, 50, 20, 10, 5, 2, 1].find((m) => (m * size) / 350 <= 80))
  let pins = $derived(
    editor.plan.layers.map((l, i) =>
      i === editor.active && preview && !preview.vertex
        ? l.pins.map((p, j) => (j === preview?.index ? { ...p, x: preview.x, y: preview.y } : p))
        : l.pins,
    ),
  )
  let visible = $derived(
    pins.flatMap((rows, l) =>
      editor.visible(l) ? rows.filter((p) => p.deck === deck && editor.allowed(p)) : [],
    ),
  )
  let nearby = $state.raw<Group | null>(null)
  const layout = $derived(
    cluster(
      pins.flatMap((rows, layer) =>
        editor.visible(layer)
          ? rows.flatMap((pin, index) =>
              pin.deck === deck && editor.allowed(pin) ? [{ pin, index, layer }] : [],
            )
          : [],
      ),
      size,
    ),
  )
  function focusGroup(group: Group) {
    const scale = Math.min(6, view.scale * 2)
    view = centre(frame, { ...view, scale }, group)
  }
  let ink = $derived(
    visible.map((p) => p.x + ',' + p.y).join('|') + editor.plan.layers.map((l) => l.mode).join('|'),
  )
  let compact = $derived(size < 590)
  let signs = $derived(
    compact && !masked
      ? compactLabels(
          places.filter((p) => p.deck === deck),
          visible,
          size,
        )
      : [],
  )
  let title = $derived(($t.ship.tiers as Record<Deck, { title: string }>)[deck].title)
  let prefix = $derived(fr ? 'Pont' : 'Deck')

  $effect(() => {
    const next = deck
    view = home
    void tick().then(() => {
      const active = deckBar?.querySelector<HTMLElement>('[data-deck="' + next + '"]')
      if (active)
        deckBar.scrollLeft = active.offsetLeft + active.offsetWidth / 2 - deckBar.clientWidth / 2
    })
  })
  $effect(() => {
    const point = editor.focus
    const box = frame
    const current = untrack(() => view)
    view = point && point.deck === deck ? centre(box, current, point) : pan(box, current)
  })
  $effect(() => {
    void ink
    void editor.base
    const ratio = size / 1000
    if (!ratio || masked || compact || !deck) return
    const id = requestAnimationFrame(() => {
      const svg = paper?.querySelector<SVGSVGElement>('.underlay > svg')
      if (svg) labelVisibility(svg, ratio)
    })
    return () => cancelAnimationFrame(id)
  })
  function scale(factor: number, at?: Point) {
    const rect = viewport.getBoundingClientRect()
    const anchor = at
      ? { x: at.x - rect.left - width / 2, y: at.y - rect.top - height / 2 }
      : { x: 0, y: 0 }
    view = pan(frame, zoom(view, view.scale * factor, anchor))
  }
  function offset(delta: Point) {
    view = pan(frame, { scale: view.scale, x: view.x + delta.x, y: view.y + delta.y })
  }
  function wheel(node: HTMLElement) {
    function scroll(e: WheelEvent) {
      if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      e.preventDefault()
      scale(e.deltaY < 0 ? 1.2 : 1 / 1.2, { x: e.clientX, y: e.clientY })
    }
    node.addEventListener('wheel', scroll, { passive: false })
    return { destroy: () => node.removeEventListener('wheel', scroll) }
  }
  function snap(point: Point) {
    const at = { ...point, deck }
    const match = editor.layer.mode === 'ship' ? room(at) : null
    return match ? { x: match.x, y: match.y, deck, space: match.space } : at
  }
  function place(event: MouseEvent) {
    if (editor.items.multiple) return
    const box = viewport.getBoundingClientRect()
    const at = event.detail
      ? { x: event.clientX, y: event.clientY }
      : { x: box.x + width / 2, y: box.y + height / 2 }
    const point = { ...coordinates(paper.getBoundingClientRect(), at), deck }
    addAt(point)
  }
  function addAt(point: Point & { deck: Deck }) {
    if (editor.time !== null) {
      editor.pick(-1)
      return
    }
    const match =
      editor.layer.mode === 'ship' && editor.tool === 'pin' && !editor.moving ? room(point) : null
    if (match) {
      if (!editor.locate({ ...match, label: fr ? match.nameFr : match.name, index: -1 })) limit()
    } else if (!editor.place(editor.moving ? snap(point) : point)) limit()
  }
  function key(event: KeyboardEvent) {
    const controls: Record<string, () => void> = {
      ArrowUp: () => offset({ x: 0, y: 50 }),
      ArrowDown: () => offset({ x: 0, y: -50 }),
      ArrowLeft: () => offset({ x: 50, y: 0 }),
      ArrowRight: () => offset({ x: -50, y: 0 }),
      '+': () => scale(1.4),
      '-': () => scale(1 / 1.4),
      '0': () => (view = home),
    }
    if (!Object.hasOwn(controls, event.key)) return
    event.preventDefault()
    controls[event.key]()
  }
  const pointer = {
    offset,
    scale,
    preview: (handle: Handle | null, at: Point | null) =>
      (preview = at && handle ? { ...at, ...handle } : null),
    drop: ({ vertex, index }: Handle, at: Point) =>
      vertex ? editor.moveVertex(index, at) : editor.drag(index, snap(at)),
  }
</script>

<section class="chart" aria-label={fr ? 'Plan du navire' : 'Ship plan'}>
  <nav class="decks" bind:this={deckBar} aria-label={$t.ship.decksNavLabel}>
    <strong><ShipIcon name="layers" />{fr ? 'Ponts' : 'Decks'}</strong>
    {#each decks as d (d)}
      {@const marked = editor.plan.layers.some(
        (l, i) =>
          editor.visible(i) &&
          (l.pins.some((p) => p.deck === d && editor.allowed(p)) ||
            l.drawings.some((a) => a.deck === d) ||
            (!editor.filtering && routes[i].legs.some((leg) => leg.decks.includes(d)))),
      )}
      <button
        data-deck={d}
        disabled={!!editor.draft.length && deck !== d}
        aria-pressed={deck === d}
        class:marked
        title={masked
          ? prefix + ' ' + deckName(d)
          : ($t.ship.tiers as Record<Deck, { title: string }>)[d].title}
        onclick={() => editor.browse(d)}>{deckName(d)}</button
      >
    {/each}
  </nav>
  <div
    class="chart-body"
    class:reviewing={editor.time !== null}
    data-base={editor.base}
    class:sketch={!!editor.shape}
  >
    {#if editor.base === 'technical'}
      <div class="registration" aria-hidden="true">
        <span>BW / {deckName(deck)}</span><i></i><i></i><i></i>
      </div>
    {/if}
    <div class="chart-head" class:reading={editor.viewing || editor.time !== null}>
      <div>
        <span>{prefix} {deckName(deck)}</span>
        {#if !masked}<h2>{title}</h2>{/if}
      </div>
      {#if !editor.viewing && editor.time === null}<DrawingTools {editor} {fr} {masked} />{/if}
    </div>
    <div
      class="viewport"
      bind:this={viewport}
      bind:clientWidth={width}
      bind:clientHeight={height}
      use:wheel
    >
      <div
        class="paper drawing"
        data-base={editor.base}
        bind:this={paper}
        use:gestures={pointer}
        style:width={size + 'px'}
        style:left={width / 2 + view.x + 'px'}
        style:top={height / 2 + view.y + 'px'}
      >
        <div
          class="underlay"
          class:overview={size < 940}
          inert
          data-protected={masked || undefined}
          class:masked={masked || compact}
        >
          <Asset />
        </div>
        {#each signs as item (item.place.name)}
          <span
            class="landmark"
            aria-hidden="true"
            style:left={item.place.x / 10 + '%'}
            style:top={item.place.y / 6 + '%'}>{item.names[fr ? 0 : 1]}</span
          >
        {/each}
        <button
          class="surface"
          class:selecting={editor.time !== null || (editor.tool === 'select' && !editor.moving)}
          aria-label={editor.shape
            ? fr
              ? 'Ajouter un sommet'
              : 'Add vertex'
            : editor.time !== null || (editor.tool === 'select' && !editor.moving)
              ? fr
                ? 'Parcourir le plan'
                : 'Browse map'
              : fr
                ? 'Placer un repère'
                : 'Place a pin'}
          onclick={place}
          onkeydown={key}
        ></button>
        {#if scene}<Movement {editor} replay={scene} />{/if}
        <Ink
          groups={layout.groups}
          hidden={layout.hidden}
          showGroup={(g) => (nearby = g)}
          {editor}
          {fr}
          {pins}
          {routes}
          {size}
          vertex={preview?.vertex ? preview : null}
        />
      </div>
      {#if editor.pin?.deck === deck && !preview && editor.allowed(editor.pin) && !editor.moving}<Callout
          {editor}
          {size}
          {view}
          {frame}
          {fr}
        />{/if}
    </div>
    <div class="chart-foot">
      {#if editor.time === null}<div class="scale">
          <span
            ><svg width="32" height="16" viewBox="0 0 32 16" aria-hidden="true"
              ><path d="M1 8 16 2v12Z" fill="currentColor" /><path
                d="M1 8 16 2l15 6-15 6ZM1 8h30"
                fill="none"
                stroke="currentColor"
              /></svg
            >{fr ? 'Proue' : 'Bow'}</span
          >
          {#if distance}<b style:width={(distance * size) / 350 + 'px'}>{distance} m</b>{/if}
        </div>
        <Cartography {fr} {editor} />{/if}
      {#if !editor.viewing && editor.time === null}<Investigation {fr} {editor} />{/if}
      <Timeline {fr} {editor} replay={scene} />
      {#if editor.time === null}
        <div class="zoom">
          <button onclick={() => scale(1 / 1.45)} disabled={view.scale <= 1} aria-label="Zoom −"
            ><ToolIcon name="minus" /></button
          >
          <button
            class="percentage"
            onclick={() => (view = home)}
            title={fr ? 'Voir tout le pont' : 'Fit deck'}>{Math.round(view.scale * 100)}%</button
          >
          <button onclick={() => scale(1.45)} disabled={view.scale >= 6} aria-label="Zoom +"
            ><ToolIcon name="plus" /></button
          >
          <button
            onclick={() => (view = home)}
            aria-label={fr ? 'Recentrer le pont' : 'Centre deck'}><ToolIcon name="target" /></button
          >
        </div>{/if}
    </div>
  </div>
  {#if nearby}<ClusterList
      group={nearby}
      {fr}
      {editor}
      close={() => (nearby = null)}
      zoom={() => nearby && focusGroup(nearby)}
    />{/if}
  {#if editor.moving}<div class="chart-hint moving">
      <ToolIcon name="move" /><span
        >{fr ? 'Choisis le nouvel emplacement du repère' : 'Choose a new position for pin'}
        {editor.selected + 1}.</span
      >
      <button onclick={() => editor.toggleMove()}
        >{fr ? 'Annuler le déplacement' : 'Cancel move'}</button
      >
    </div>{/if}
</section>
