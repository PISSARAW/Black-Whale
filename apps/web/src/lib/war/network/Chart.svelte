<script lang="ts">
  import type { Atlas } from './atlas.svelte'
  import { geometry } from './geometry'
  import { threads } from './threads'
  import { pair, touches, type Point } from './model'
  import { caption } from './captions'
  import Icon from '../desk/Icon.svelte'
  import Pieces from './Pieces.svelte'
  import Deck from './Deck.svelte'
  import { sculpt } from './layout'
  import Portrait from './Portrait.svelte'
  let { atlas, fr }: { atlas: Atlas; fr: boolean } = $props()
  let width = $state(960),
    height = $state(680)
  const path = $derived(atlas.mode === 'path' && !!atlas.target)
  const expanded = $derived(atlas.depth && !path)
  const phone = $derived(width < 580)
  const size = $derived({
    width: expanded ? Math.max(370, width) : width,
    height: expanded ? Math.max(520, height) : height,
  })
  const entries = $derived(geometry(atlas, size).map((n) => sculpt(atlas, n, size)))
  const lines = $derived(threads(atlas, entries, size))
  const fit = $derived(expanded ? Math.min(1, width / size.width, height / size.height) : 1)
  const scale = $derived(fit * atlas.zoom)
  const center = $derived(height * (path ? 0.035 : 0.018))
  let rendered = $state(false)
  const frame = $derived({
    width,
    height,
    center,
    scale,
    pan: { ...atlas.pan },
    entries: entries.map((n) => (n.id === atlas.hovered ? { ...n, turn: 0 } : n)),
  })
  const compact = $derived(expanded || height < 570 || (path && atlas.path.length > 6))
  let drag: { origin: Point; initial: Point; id?: string; pointer: number } | undefined
  const scrollable = $derived(phone && !atlas.full && atlas.zoom === 1)
  let moved = false
  function start(e: PointerEvent) {
    if (e.button !== 0 || !e.isPrimary) return
    moved = false
    if (scrollable && e.pointerType === 'touch') return
    const node = (e.target as HTMLElement).closest<HTMLElement>('[data-node]')
    const id = node?.dataset.node
    const initial = id ? (atlas.points[id] ?? { x: 0, y: 0 }) : atlas.pan
    drag = { origin: { x: e.clientX, y: e.clientY }, initial, id, pointer: e.pointerId }
  }
  function move(e: PointerEvent) {
    if (!drag || drag.pointer !== e.pointerId) return
    const { id, initial, origin } = drag
    const dx = e.clientX - origin.x,
      dy = e.clientY - origin.y
    if (!moved && Math.hypot(dx, dy) < 5) return
    moved = true
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    if (id) atlas.points[id] = { x: initial.x + dx / scale, y: initial.y + dy / scale }
    else atlas.pan = { x: initial.x + dx, y: initial.y + dy }
  }
  function zoom(factor: number) {
    atlas.zoom = Math.max(0.45, Math.min(3, atlas.zoom * factor))
  }
  function wheel(e: WheelEvent) {
    if (phone && !e.ctrlKey) return
    e.preventDefault()
    zoom(Math.exp(-e.deltaY * 0.0015))
  }
  function select(id: string) {
    if (id === atlas.focus) {
      const current = path ? atlas.path[0] : atlas.direct[0]
      if (path && current) atlas.inspect(current)
      else atlas.showIndex()
      return
    }
    atlas.visit(id)
  }
  function enter(id: string) {
    atlas.hovered = id
  }
</script>

<div
  class="net-chart"
  class:rendered
  class:expanded
  class:compact
  class:phone
  class:narrow={width < 760}
  class:scrollable
>
  <div
    class="net-canvas"
    role="group"
    aria-label={fr ? 'Carte des relations' : 'Relationship map'}
    bind:clientWidth={width}
    bind:clientHeight={height}
    onpointerdown={start}
    onpointermove={move}
    onlostpointercapture={() => (drag = undefined)}
    onpointerup={() => (drag = undefined)}
    onpointercancel={() => (drag = undefined)}
    onclickcapture={(e) => {
      if (moved && e.detail) {
        e.stopPropagation()
        moved = false
      }
    }}
    onwheel={wheel}
  >
    {#if atlas.actor}
      {@const transform =
        'translate(' + atlas.pan.x + 'px,' + atlas.pan.y + 'px) scale(' + scale + ')'}
      <div class="plane" style:top={'calc(50% + ' + center + 'px)'} style:transform>
        <Deck {size} plan={atlas.graph.plan} />
        <svg class="threads" width="1" height="1" overflow="visible" aria-hidden="true">
          {#each lines as line (line.edge.id)}
            {@const e = line.edge}
            <g
              class:muted={atlas.hovered && !touches(e, atlas.hovered)}
              class:hot={atlas.pin === e || (atlas.selected && pair(e) === pair(atlas.selected))}
              class:outer={!path && line.outer}
              style:color={'var(--' + e.type + ')'}
            >
              <path d={line.d} class="string-shadow" />
              <path d={line.d} class="ink" />
              <path
                d={line.d}
                class="hit"
                role="presentation"
                onmouseenter={() => (atlas.pin = e)}
                onmouseleave={() => (atlas.pin = undefined)}
                onclick={() => atlas.inspect(e)}
              />
            </g>
          {/each}
        </svg>
        {#each frame.entries as node (node.id)}
          <span
            class="net-contact"
            style:left={node.x + 'px'}
            style:top={node.y + 'px'}
            style:width={node.radius * 2.7 + 'px'}
          ></span>
        {/each}
      </div>
      <Pieces {frame} bind:rendered />
      <div class="plane net-faces" style:top={'calc(50% + ' + center + 'px)'} style:transform>
        {#each lines as line (line.edge.id)}
          {@const edge = line.edge}
          {@const hot =
            atlas.pin === edge || (atlas.selected && pair(edge) === pair(atlas.selected))}
          <button
            class="net-tag"
            class:hot
            class:muted={atlas.hovered && !touches(edge, atlas.hovered)}
            style:left={line.x + 'px'}
            style:top={line.y + 'px'}
            style:color={'var(--' + edge.type + ')'}
            onfocus={() => (atlas.pin = edge)}
            onblur={() => (atlas.pin = undefined)}
            onmouseenter={() => (atlas.pin = edge)}
            onmouseleave={() => (atlas.pin = undefined)}
            aria-label={edge.from + ' · ' + edge.to + ' · ' + edge.label}
            onclick={() => atlas.inspect(edge)}
          >
            <i></i>
            {#if hot || (path && !phone && line.length > 246)}<span>{caption(edge, fr)}</span>{/if}
          </button>
        {/each}
        {#each frame.entries as node (node.id)}
          {@const actor = atlas.people.get(node.id)!}
          {@const selected = atlas.selected && touches(atlas.selected, node.id)}
          <button
            class="net-node"
            class:main={node.level === 0}
            class:arrival={path && node.id === atlas.target}
            class:second={node.level === 2}
            class:hot={selected ||
              atlas.hovered === node.id ||
              (atlas.pin && touches(atlas.pin, node.id))}
            data-node={node.id}
            style:left={node.x + 'px'}
            style:top={node.y + 'px'}
            style:--radius={node.radius + 'px'}
            style:--height={node.height + 'px'}
            onmouseenter={() => enter(node.id)}
            onmouseleave={() => enter('')}
            onfocus={() => enter(node.id)}
            onblur={() => enter('')}
            aria-label={(node.level
              ? fr
                ? 'Centrer sur '
                : 'Focus on '
              : fr
                ? 'Voir les liens de '
                : 'Show ties for ') + actor.name}
            onclick={() => select(node.id)}
          >
            {#if !rendered}<span class="medal"><Portrait {actor} /></span>{/if}
            <span class="name">{actor.short}</span>
          </button>
        {/each}
      </div>
    {:else}
      <div class="net-empty">
        <Deck {size} plan="" />
        <div>
          <h1>{fr ? 'Chapitre' : 'Chapter'} {atlas.range.chapter}</h1>
          <p>
            {fr ? 'Aucun lien documenté à ce chapitre.' : 'No ties documented by this chapter.'}
          </p>
        </div>
      </div>
    {/if}
  </div>
  {#if atlas.actor && !path}
    <div class="net-depth">
      <button
        aria-pressed={!atlas.depth}
        onclick={() => {
          atlas.depth = false
          atlas.reset()
        }}>{fr ? 'Liens directs' : 'Direct ties'}</button
      >
      <button
        aria-pressed={atlas.depth}
        onclick={() => {
          atlas.depth = true
          atlas.reset()
        }}>{fr ? '2ᵉ degré' : '2nd degree'}</button
      >
    </div>
  {/if}
  {#if atlas.trail.length}
    <button class="net-back" onclick={() => atlas.center(atlas.trail.pop()!, false)}
      ><Icon name="back" size={16} />{atlas.people.get(atlas.trail.at(-1)!)?.short}</button
    >
  {/if}
  {#if atlas.actor}<div class="net-zoom">
      <button
        aria-label={fr ? 'Recentrer' : 'Recenter'}
        title={fr ? 'Recentrer' : 'Recenter'}
        onclick={() => atlas.reset()}><Icon name="centre" size={19} /></button
      >
      <button aria-label={fr ? 'Réduire' : 'Zoom out'} onclick={() => zoom(0.8)}
        ><Icon name="minus" /></button
      >
      <output>{Math.round(atlas.zoom * 100)}%</output>
      <button aria-label={fr ? 'Agrandir' : 'Zoom in'} onclick={() => zoom(1.25)}
        ><Icon name="plus" /></button
      >
    </div>{/if}
</div>
