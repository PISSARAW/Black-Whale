<script lang="ts">
  import { tick, untrack } from 'svelte'
  import { MAP_ASSETS } from '$lib/map/mapAssetRegistry'
  import { labelVisibility } from '$lib/components/map/planLabels'
  import { t } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import ToolIcon from './ToolIcon.svelte'
  import { colors, segments, decks, deckName, type Deck } from './atlas'
  import { centre, coordinates, gestures, home, pan, paperWidth, zoom, type Point } from './camera'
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
  }: { editor: Editor; fr: boolean; masked: boolean; places: Place[]; limit: () => void } = $props()
  let deck = $derived(editor.deck)
  let Asset = $derived(MAP_ASSETS[deck])
  let width = $state(0),
    height = $state(0)
  let frame = $derived({ width, height })
  let viewport: HTMLDivElement
  let paper: HTMLDivElement
  let deckBar: HTMLElement
  let view = $state.raw(home)
  let preview = $state.raw<(Point & { index: number }) | null>(null)
  let size = $derived(paperWidth(frame) * view.scale)
  let distance = $derived([100, 50, 20, 10, 5, 2, 1].find((m) => (m * size) / 350 <= 80))
  let pins = $derived(
    editor.plan.pins.map((pin, index) =>
      preview?.index === index ? { ...pin, x: preview.x, y: preview.y } : pin,
    ),
  )
  let visible = $derived(
    pins.map((pin, index) => ({ pin, index })).filter((row) => row.pin.deck === deck),
  )
  // The deck letterer reserves the painted route and numbered markers.
  // Changes to notes and titles do not affect their geometry.
  let ink = $derived(
    editor.plan.route + '|' + visible.map(({ pin }) => pin.x + ',' + pin.y).join('|'),
  )
  let compact = $derived(size < 590)
  let signs = $derived(
    compact && !masked
      ? compactLabels(
          places.filter((p) => p.deck === deck),
          visible.map((p) => p.pin),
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
  function place(event: MouseEvent) {
    const box = viewport.getBoundingClientRect()
    const at = event.detail
      ? { x: event.clientX, y: event.clientY }
      : { x: box.x + width / 2, y: box.y + height / 2 }
    if (!editor.place({ ...coordinates(paper.getBoundingClientRect(), at), deck })) limit()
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
    preview: (index: number, at: Point | null) => (preview = at ? { ...at, index } : null),
    drop: (index: number, at: Point) => editor.drag(index, { ...at, deck }),
  }
</script>

<section class="chart" aria-label={fr ? 'Plan du navire' : 'Ship plan'}>
  <nav class="decks" bind:this={deckBar} aria-label={$t.ship.decksNavLabel}>
    <strong><ShipIcon name="layers" />{fr ? 'Ponts' : 'Decks'}</strong>
    {#each decks as d (d)}
      {@const marked = editor.plan.pins.some((p) => p.deck === d)}
      <button
        data-deck={d}
        aria-pressed={deck === d}
        class:marked
        title={masked
          ? prefix + ' ' + deckName(d)
          : ($t.ship.tiers as Record<Deck, { title: string }>)[d].title}
        onclick={() => editor.browse(d)}>{deckName(d)}</button
      >
    {/each}
  </nav>
  <div class="chart-body">
    <div class="chart-head">
      <div>
        <span>{prefix} {deckName(deck)}</span>
        {#if !masked}<h2>{title}</h2>{/if}
      </div>
      <div class="history">
        <button
          aria-label={fr ? 'Annuler' : 'Undo'}
          title={fr ? 'Annuler (Ctrl+Z)' : 'Undo (Ctrl+Z)'}
          disabled={!editor.past.length}
          onclick={() => editor.undo()}><ToolIcon name="undo" /></button
        >
        <button
          aria-label={fr ? 'Rétablir' : 'Redo'}
          title={fr ? 'Rétablir (Ctrl+Y)' : 'Redo (Ctrl+Y)'}
          disabled={!editor.future.length}
          onclick={() => editor.redo()}><ToolIcon name="redo" /></button
        >
      </div>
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
        bind:this={paper}
        use:gestures={pointer}
        style:width={size + 'px'}
        style:left={width / 2 + view.x + 'px'}
        style:top={height / 2 + view.y + 'px'}
      >
        <div class="underlay" inert class:masked={masked || compact}><Asset /></div>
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
          aria-label={fr ? 'Placer un repère' : 'Place a pin'}
          onclick={place}
          onkeydown={key}
        ></button>
        <div class="map-ink">
          {#if editor.plan.route}
            <svg class="connections" viewBox="0 0 1000 600" aria-hidden="true">
              {#each segments(pins, deck) as { p, next, i } (i)}
                <polyline
                  class="road"
                  points={p.x + ',' + p.y + ' ' + next.x + ',' + next.y}
                  stroke="#051621"
                  stroke-width="5"
                />
                <line
                  x1={p.x}
                  y1={p.y}
                  x2={next.x}
                  y2={next.y}
                  stroke="#ffe199"
                  stroke-width="2.5"
                  stroke-dasharray="9 6"
                />
              {/each}
            </svg>
          {/if}
          {#each visible as { pin, index } (index)}
            {@const name = pin.label || (fr ? 'Repère ' : 'Pin ') + (index + 1)}
            <button
              class="pin"
              data-index={index}
              aria-label={name}
              aria-pressed={editor.selected === index}
              class:dragging={preview?.index === index}
              style:left={pin.x / 10 + '%'}
              style:top={pin.y / 6 + '%'}
              style:--pin={colors[pin.color]}
              title={name}
              onclick={() => editor.pick(index)}
            >
              <span class="waypoint">{index + 1}</span>
            </button>
          {/each}
        </div>
      </div>
    </div>
    <div class="chart-foot">
      <div class="scale">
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
        <button onclick={() => (view = home)} aria-label={fr ? 'Recentrer le pont' : 'Centre deck'}
          ><ToolIcon name="target" /></button
        >
      </div>
    </div>
  </div>
  <div class="chart-hint" class:moving={editor.moving}>
    {#if editor.moving}
      <ToolIcon name="move" /><span
        >{fr ? 'Choisis le nouvel emplacement du repère' : 'Choose a new position for pin'}
        {editor.selected + 1}.</span
      >
      <button onclick={() => editor.toggleMove()}
        >{fr ? 'Annuler le déplacement' : 'Cancel move'}</button
      >
    {:else}
      <ShipIcon name="place" />
      <span>{fr ? 'Touche le plan pour ajouter un repère.' : 'Tap the plan to add a pin.'}</span>
      <small>{fr ? 'Plan reconstitué' : 'Reconstructed plan'}</small>
    {/if}
  </div>
</section>
