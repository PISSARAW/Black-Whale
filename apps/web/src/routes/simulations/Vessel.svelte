<script lang="ts">
  import { SvelteMap } from 'svelte/reactivity'
  import { locale } from '$lib/i18n'
  import { getMapAsset, resolveMapAssetKey } from '$lib/map/mapAssetRegistry'
  import { tierOverviewY } from '$lib/components/map/markerProjection'
  import { camera, cluster, midpoint, project, span, type Point } from './chart'
  import {
    deckName,
    portrait,
    actorKey,
    pointFor,
    type Lab,
    type Snapshot,
    type Marker,
  } from './model'
  import Mark from '../nen-academy/Mark.svelte'
  let {
    data,
    view,
    deck,
    choose,
    changeDeck,
    actor = '',
    target = '',
    quiet = false,
    mini = false,
    preview = false,
  }: {
    data: Lab
    view: Snapshot
    deck: string
    choose: (markers: Marker[]) => void
    changeDeck: (deck: string) => void
    actor?: string
    target?: string
    quiet?: boolean
    mini?: boolean
    preview?: boolean
  } = $props()
  let fr = $derived($locale === 'fr')
  let overview = $derived(deck === 'overview')
  let Plan = $derived(getMapAsset(resolveMapAssetKey(overview ? 'OVERVIEW' : 'TIER', deck, null)))
  let width = $state(0),
    height = $state(0),
    zoom = $state(1)
  let offset = $state({ x: 0, y: 0 })
  let frame = $derived(camera({ width, height }, offset, zoom))
  let layer = $derived(view.markers.filter((m) => m.tier === deck))
  let groups = $derived(cluster(layer, frame, [actor, target].filter(Boolean)))
  let pins = $state(true)
  const pointers = new SvelteMap<number, Point>()
  let box: HTMLDivElement
  let dragged = false
  let centered = $derived({ x: width / 2, y: height / 2 })
  const here = (id: string) => pointFor(view, actorKey(data, id))
  function pinAt(m: Marker) {
    return groups.find((g) => g.members.includes(m)) ?? project(m, frame)
  }
  function segment(a: string, b: string) {
    const from = here(a),
      to = here(b)
    if (!from || !to || from.tier !== deck || to.tier !== deck) return null
    return { start: pinAt(from), end: pinAt(to) }
  }
  let links = $derived(
    view.effects
      .filter((e) => e.state !== 'ENDED')
      .flatMap((e) => e.targets.map((id) => segment(e.source, id))),
  )
  let planned = $derived(preview ? segment(actor, target) : null)
  function reset() {
    zoom = 1
    offset = { x: 0, y: 0 }
  }
  $effect(() => {
    void deck
    void width
    void height
    reset()
  })
  function pan(p: Point) {
    const x = Math.max(0, frame.scale * 500 - width * 0.14)
    const y = Math.max(0, frame.scale * 300 - height * 0.14)
    offset = { x: Math.min(x, Math.max(-x, p.x)), y: Math.min(y, Math.max(-y, p.y)) }
  }
  function scale(ratio: number, origin: Point = centered, shift: Point = { x: 0, y: 0 }) {
    const next = Math.max(1, Math.min(10, zoom * ratio))
    const r = next / zoom
    zoom = next
    const px = origin.x - width / 2,
      py = origin.y - height / 2
    if (zoom === 1) {
      reset()
      return
    }
    pan({ x: px + (offset.x - px) * r + shift.x, y: py + (offset.y - py) * r + shift.y })
  }
  function coords(e: MouseEvent) {
    const rect = box.getBoundingClientRect()
    return { x: e.clientX - rect.x, y: e.clientY - rect.y }
  }
  function down(e: PointerEvent) {
    if (e.button !== 0) return
    if (!pointers.size) dragged = false
    pointers.set(e.pointerId, coords(e))
    if (pointers.size === 2) dragged = true
    ;(e.target as Element).setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent) {
    if (!pointers.has(e.pointerId)) return
    const old = [...pointers.values()]
    const start = midpoint(old),
      next = coords(e)
    const prev = pointers.get(e.pointerId)!
    if (!dragged && Math.hypot(next.x - prev.x, next.y - prev.y) < 5) return
    dragged = true
    pointers.set(e.pointerId, next)
    const points = [...pointers.values()],
      end = midpoint(points)
    const ratio = span(old) > 0 ? span(points) / span(old) : 1
    scale(ratio, start, { x: end.x - start.x, y: end.y - start.y })
  }
  function up(e: PointerEvent) {
    pointers.delete(e.pointerId)
  }
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || !mini) {
      e.preventDefault()
      scale(Math.exp(-e.deltaY * 0.002), coords(e))
    }
  }
  function keyboard(e: KeyboardEvent) {
    const keys: Record<string, Point> = {
      ArrowDown: { x: 0, y: -54 },
      ArrowUp: { x: 0, y: 54 },
      ArrowLeft: { x: 54, y: 0 },
      ArrowRight: { x: -54, y: 0 },
    }
    if (keys[e.key]) {
      e.preventDefault()
      const step = keys[e.key]
      pan({ x: offset.x + step.x, y: offset.y + step.y })
    }
    if (e.key === '+' || e.key === '=') scale(1.4)
    if (e.key === '-') scale(1 / 1.4)
    if (e.key === '0') reset()
  }
  function has(markers: Marker[], id: string) {
    return !!id && markers.some((m) => m.id === id || m.owner === id)
  }
  function select(e: MouseEvent, members: Marker[]) {
    if (!dragged || e.detail === 0) choose(members)
  }
  function thumb(m: Marker) {
    return portrait(data.people.find((p) => p.id === (m.owner ?? m.id))?.slug)
  }
  function label(m: Marker) {
    return m.label.replace(/ Body$/, '')
  }
  function listeners(node: HTMLDivElement) {
    node.addEventListener('wheel', wheel, { passive: false })
    return { destroy: () => node.removeEventListener('wheel', wheel) }
  }
</script>

<div class="sea" class:quiet class:mini>
  <!-- The plan is one keyboard-operated pan/zoom surface, with individual pins as buttons. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
  <div
    class="scope"
    role="application"
    aria-label={fr ? 'Plan interactif du Black Whale' : 'Interactive Black Whale plan'}
    tabindex="0"
    bind:this={box}
    bind:clientWidth={width}
    bind:clientHeight={height}
    use:listeners
    onpointerdown={down}
    onpointermove={move}
    onpointerup={up}
    onpointercancel={up}
    onlostpointercapture={up}
    onkeydown={keyboard}
  >
    {#if Plan}
      <div
        class="blueprint"
        inert
        style:transform={'translate(' +
          frame.x +
          'px,' +
          frame.y +
          'px) scale(' +
          frame.scale +
          ')'}
      >
        <Plan />
      </div>
    {/if}
    {#if width && overview && !quiet}
      {#each [1, 2, 3, 4, 5] as n (n)}
        {@const slug = 'tier-' + n}
        {@const yy = frame.y + (tierOverviewY[slug] ?? 0) * 6 * frame.scale}
        <button
          class="tier"
          style:left={frame.x + frame.scale * 440 + 'px'}
          style:top={yy + 'px'}
          aria-label={deckName(slug, fr)}
          onclick={(e) => {
            if (!dragged || e.detail === 0) changeDeck(slug)
          }}>{n}</button
        >
      {/each}
    {:else if width && pins && !overview}
      <svg class="threads" width="100%" height="100%" aria-hidden="true">
        {#each links as path, index (index)}
          {#if path}<line
              x1={path.start.x}
              y1={path.start.y}
              x2={path.end.x}
              y2={path.end.y}
            />{/if}
        {/each}
        {#if planned}<line
            class="forecast"
            x1={planned.start.x}
            y1={planned.start.y}
            x2={planned.end.x}
            y2={planned.end.y}
          />{/if}
      </svg>
      {#each groups as group (group.members[0].id)}
        {@const members = group.members}
        {@const face = thumb(members[0])}
        {@const focus = has(members, actor)}
        {@const goal = has(members, target)}
        {@const title =
          members.slice(0, 3).map(label).join(', ') +
          (members.length > 3 ? ' +' + (members.length - 3) : '')}
        <button
          class="pin"
          class:focus
          class:goal
          class:affected={members.some((m) => m.isObserver)}
          style:left={group.x + 'px'}
          style:top={group.y + 'px'}
          {title}
          aria-label={title}
          onclick={(e) => select(e, members)}
        >
          <span
            >{#if face}<img
                src={face}
                alt=""
              />{:else if members.length > 1}{members.length}{:else}{label(
                members[0],
              )[0]}{/if}</span
          >
          {#if face && members.length > 1}<b>{members.length}</b>{/if}
        </button>
      {/each}
    {/if}
  </div>
  {#if !quiet}
    <div class="zoom">
      <button
        onclick={() => scale(1.5)}
        aria-label={fr ? 'Agrandir' : 'Zoom in'}
        disabled={zoom >= 10}>+</button
      >
      <button onclick={reset} aria-label={fr ? 'Recentrer' : 'Recenter'}
        ><Mark name="field" size={18} /></button
      >
      <button
        onclick={() => scale(1 / 1.5)}
        aria-label={fr ? 'Réduire' : 'Zoom out'}
        disabled={zoom <= 1}>−</button
      >
    </div>
    {#if !overview && !mini}
      <button class="key" aria-pressed={pins} onclick={() => (pins = !pins)}
        ><Mark name="double" size={17} />{layer.length} {fr ? 'repères' : 'markers'}</button
      >
    {/if}
  {/if}
</div>

<style>
  .sea,
  .scope,
  .threads {
    position: absolute;
    inset: 0;
    overflow: hidden;
  }
  .sea {
    isolation: isolate;
    background-color: #081218;
    background-image:
      radial-gradient(#93bac323 1px, transparent 1px),
      radial-gradient(ellipse at 50% 45%, #152932, transparent 72%);
    background-size:
      20px 20px,
      100% 100%;
  }
  .scope {
    touch-action: none;
    user-select: none;
    cursor: grab;
  }
  .scope:active {
    cursor: grabbing;
  }
  .blueprint {
    position: absolute;
    top: 0;
    left: 0;
    transform-origin: top left;
    width: 1000px;
    height: 600px;
    pointer-events: none;
  }
  .blueprint :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
  }
  .blueprint :global(.hull) {
    fill: #142830;
    stroke: #bbab77;
    stroke-width: 2;
  }
  .blueprint :global(.zone) {
    fill: #1e353f;
    stroke: #84a6b0;
    stroke-width: 1;
  }
  .blueprint :global(.zone.inferred) {
    fill: #142730;
    stroke: #526c77;
  }
  .blueprint :global(.zone.through) {
    fill: #0b1c25;
    stroke: #d6bd80;
  }
  .blueprint :global(text) {
    display: none;
  }
  .pin,
  .tier {
    position: absolute;
    display: grid;
    place-items: center;
    transform: translate(-50%, -50%);
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 50%;
    touch-action: none;
    color: #ece9d9;
  }
  .pin span,
  .tier {
    background: #10232d;
    border: 1px solid #7998a3;
    font: 600 12px var(--font-mono);
    box-shadow: 0 3px 6px #0006;
  }
  .tier {
    width: 30px;
    height: 30px;
    min-height: 0;
    color: var(--gold);
    border-color: #b79d66;
  }
  .pin span {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    overflow: hidden;
  }
  .pin img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    pointer-events: none;
  }
  .pin b {
    position: absolute;
    top: 0;
    right: 0;
    background: #e6d3a6;
    color: #11171b;
    padding: 1px 5px;
    border-radius: 20px;
    font-size: 10px;
  }
  .pin.affected span {
    border-color: #f587b8;
  }
  .pin.focus span,
  .pin.goal span,
  .pin:hover span {
    border: 2px solid var(--gold);
    width: 36px;
    height: 36px;
    box-shadow: 0 0 0 4px #f4cf7033;
  }
  .pin.goal span {
    border-color: #83d9ec;
    box-shadow: 0 0 0 4px #83d9ec33;
  }
  .zoom {
    position: absolute;
    right: 12px;
    bottom: 12px;
    display: grid;
    background: #0c141bf5;
    border: 1px solid var(--seam);
    border-radius: 8px;
    overflow: hidden;
  }
  .zoom button,
  .key {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 42px;
    height: 42px;
    font-size: 21px;
  }
  .zoom button + button {
    border-top: 1px solid var(--seam);
  }
  .key {
    position: absolute;
    left: 12px;
    bottom: 12px;
    gap: 8px;
    font-size: 12px;
    width: auto;
    padding-inline: 12px;
    background: #0c141bf5;
    border: 1px solid var(--seam);
    border-radius: 6px;
  }
  .key[aria-pressed='false'] {
    text-decoration: line-through;
  }
  .threads {
    pointer-events: none;
    stroke: #f68ab8;
    stroke-width: 3;
    filter: drop-shadow(0 0 3px #f582aa);
  }
  .forecast {
    stroke: #f0d384;
    stroke-dasharray: 6 5;
  }
  @media (max-width: 600px) {
    .tier {
      width: 23px;
      height: 23px;
      font-size: 11px;
    }
    .zoom button {
      width: 44px;
      height: 44px;
    }
  }
</style>
