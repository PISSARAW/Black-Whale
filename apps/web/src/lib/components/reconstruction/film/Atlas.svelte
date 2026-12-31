<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import { scale } from 'svelte/transition'
  import { SvelteMap } from 'svelte/reactivity'
  import { theShip } from '$lib/tour/blueprint'
  import type { Space, Vec2 } from '@black-whale/scene-kit/tour/types'
  import type { Player } from '$lib/reconstruction/film/player.svelte'
  import { clamp, type Frame } from '$lib/reconstruction/film/model'
  import { drawing, occupants, fold, neighbours } from '$lib/reconstruction/film/chart'
  import { onStage } from '$lib/reconstruction/film/itinerary'
  import Icon from './Icon.svelte'
  import './atlas.css'

  let { p, frame, initial, fr }: { p: Player; frame: Frame; initial?: Space; fr: boolean } =
    $props()
  const ship = theShip()
  const visible = $derived(p.allow.spaces!)
  const rooms = $derived(ship.blueprint.spaces.filter((r) => visible.has(r.id)))
  const decks = $derived(ship.decks.filter((t) => rooms.some((r) => r.tierId === t.id)))
  const cast = $derived(occupants(frame))
  const name = (r: { name: string; nameFr: string }) => (fr ? r.nameFr : r.name)
  const entry = untrack(() => (initial && visible.has(initial.id) ? initial : undefined))
  let tier = $state(untrack(() => entry?.tierId ?? decks[0].id))
  let selected = $state.raw<Space | undefined>(entry)
  const drawingPlan = $derived(drawing(tier, visible))
  const { rooms: shapes, doors, bounds: box } = $derived(drawingPlan)
  const outer = $derived(ship.spaces.get(drawingPlan.tier.parentSpaceId ?? ''))
  const detail = $derived(
    ship.tiers.find(
      (t) => t.parentSpaceId === selected?.id && rooms.some((r) => r.tierId === t.id),
    ),
  )
  const adjacent = $derived(selected ? neighbours(selected, visible) : [])
  const people = $derived(cast.get(selected?.id ?? '') ?? [])
  let dialog: HTMLDialogElement
  let width = $state(0),
    height = $state(0),
    zoom = $state(1),
    dx = $state(0),
    dy = $state(0)
  let query = $state('')
  const term = $derived(fold(query.trim()))
  const results = $derived(
    term
      ? rooms
          .filter((r) =>
            fold([name(r), r.id, ...(cast.get(r.id) ?? []).map((a) => a.name)].join(' ')).includes(
              term,
            ),
          )
          .slice(0, 12)
      : [],
  )
  const unit = $derived(
    Math.max(0.001, Math.min(width / (box.w * 1.1), height / (box.h * 1.12))) * zoom,
  )
  const x = $derived(width / 2 + dx - box.x * unit)
  const y = $derived(height / 2 + dy - box.z * unit)
  const reduced =
    typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  let entering = $state(false)
  const pointers = new SvelteMap<number, Vec2>()
  let travelled = 0
  onMount(() => {
    dialog.showModal()
    return () => dialog.close()
  })
  function openLevel(id: string, room?: Space) {
    tier = id
    selected = room
    query = ''
    zoom = 1
    dx = dy = 0
  }
  function select(r: Space) {
    if (travelled > 5) return
    selected = r
  }
  function focus(r: Space) {
    openLevel(r.tierId, r)
    const shape = shapes.find((s) => s.room === r)
    if (!shape) return
    zoom = clamp((Math.min(width / shape.extent.w, height / shape.extent.h) / unit) * 0.48, 1, 16)
    dx = (box.x - shape.mid[0]) * unit
    dy = (box.z - shape.mid[1]) * unit
  }
  function enter(id?: string) {
    if (!selected) return
    const subject = people.find((a) => a.entityId === id)
    const target = subject ? onStage(subject) : selected
    if (!target || !visible.has(target.id)) return
    const shape = shapes.find((s) => s.room === selected)
    if (shape) {
      const surface = dialog.querySelector('.chart-surface') as HTMLElement
      dialog.style.transformOrigin =
        x + shape.mid[0] * unit + 'px ' + (surface.offsetTop + y + shape.mid[1] * unit) + 'px'
    }
    entering = true
    p.enter(target.id, id)
  }
  function magnify(ratio: number, at: Vec2 = [width / 2, height / 2]) {
    const n = clamp(zoom * ratio, 1, 24)
    const k = n / zoom
    dx = n === 1 ? 0 : dx * k + (at[0] - width / 2) * (1 - k)
    dy = n === 1 ? 0 : dy * k + (at[1] - height / 2) * (1 - k)
    zoom = n
  }
  function wheel(e: WheelEvent & { currentTarget: SVGSVGElement }) {
    e.preventDefault()
    const b = e.currentTarget.getBoundingClientRect()
    if (e.deltaY < 0 && zoom >= 22 && selected) {
      if (detail) openLevel(detail.id)
      else enter()
      return
    }
    magnify(Math.exp(-e.deltaY * 0.002), [e.clientX - b.left, e.clientY - b.top])
  }
  function start(e: PointerEvent & { currentTarget: SVGSVGElement }) {
    if (!pointers.size) travelled = 0
    ;(e.target as Element).setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, [e.clientX, e.clientY])
  }
  function move(e: PointerEvent) {
    const before = pointers.get(e.pointerId)
    if (!before) return
    const other = [...pointers].find(([k]) => k !== e.pointerId)?.[1]
    const u = e.clientX - before[0],
      v = e.clientY - before[1]
    travelled += Math.hypot(u, v)
    pointers.set(e.pointerId, [e.clientX, e.clientY])
    if (other) {
      const dist = Math.hypot(other[0] - before[0], other[1] - before[1])
      if (dist > 1) magnify(Math.hypot(other[0] - e.clientX, other[1] - e.clientY) / dist)
    } else if (zoom > 1) {
      dx = clamp(dx + u, (-box.w * unit) / 2, (box.w * unit) / 2)
      dy = clamp(dy + v, (-box.h * unit) / 2, (box.h * unit) / 2)
    }
  }
  function label(r: Space) {
    const number = r.id.match(/room-(10\d\d)$/)
    return number ? number[1] : name(r)
  }
</script>

<dialog
  bind:this={dialog}
  class="deck-atlas"
  aria-label={fr ? 'Plans des ponts' : 'Deck maps'}
  oncancel={(e) => {
    e.preventDefault()
    p.atlas = false
  }}
  in:scale={{ start: 0.58, delay: reduced ? 0 : 200, duration: reduced ? 0 : 480 }}
  out:scale={{ start: entering ? 2 : 0.72, duration: reduced ? 0 : 480 }}
  data-hatsu-pass
>
  <header>
    <select
      aria-label={fr ? 'Pont' : 'Deck'}
      value={outer?.tierId ?? tier}
      onchange={(e) => openLevel(e.currentTarget.value)}
    >
      {#each decks as level (level.id)}<option value={level.id}>{name(level)}</option>{/each}
    </select>
    {#if outer}<button class="up" onclick={() => focus(outer)}>↑ {name(drawingPlan.tier)}</button
      >{/if}
    <div class="map-search">
      <input
        type="search"
        bind:value={query}
        aria-label={fr ? 'Lieu ou personnage' : 'Place or person'}
        placeholder={fr ? 'Lieu ou personnage' : 'Place or person'}
      />
      {#if term}<div class="matches">
          {#each results as r (r.id)}<button onclick={() => focus(r)}
              >{name(r)}
              <small
                >{name(ship.plans.get(r.tierId)!.tier)} · {(cast.get(r.id) ?? [])
                  .map((a) => a.name)
                  .join(' · ')}</small
              ></button
            >
          {:else}<p>{fr ? 'Aucun résultat' : 'No results'}</p>{/each}
        </div>{/if}
    </div>
    <button aria-label={fr ? 'Fermer le plan' : 'Close map'} onclick={() => (p.atlas = false)}
      >×</button
    >
  </header>
  <div class="chart-surface" bind:clientWidth={width} bind:clientHeight={height}>
    <svg
      width="100%"
      height="100%"
      role="group"
      aria-label={name(drawingPlan.tier)}
      onwheel={wheel}
      onpointerdown={start}
      onpointermove={move}
      onlostpointercapture={(e) => pointers.delete(e.pointerId)}
    >
      <g transform={'translate(' + x + ' ' + y + ') scale(' + unit + ')'}>
        {#each shapes as s (s.room.id)}
          {@const r = s.room}
          {@const count = cast.get(r.id)?.length ?? 0}
          <polygon
            points={r.footprint.join(' ')}
            class:occupied={count > 0}
            class:selected={selected === r}
            role="button"
            tabindex="0"
            aria-label={name(r)}
            onclick={() => select(r)}
            ondblclick={() => {
              if (travelled < 6) {
                select(r)
                if (detail) openLevel(detail.id)
                else enter()
              }
            }}
            onkeydown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                focus(r)
              }
            }}><title>{name(r)}</title></polygon
          >
        {/each}
        {#if unit > 3}
          {#each drawingPlan.fittings as item (item.id)}
            <polyline points={item.outline}><title>{name(item)}</title></polyline>
          {/each}
        {/if}
        {#each doors as d, i (i)}
          <line x1={d.start[0]} y1={d.start[1]} x2={d.end[0]} y2={d.end[1]} />
        {/each}
      </g>
      {#each shapes as s (s.room.id)}
        {@const r = s.room}
        {@const count = cast.get(r.id)?.length ?? 0}
        {@const text = label(r)}
        <g
          transform={'translate(' + (x + s.mid[0] * unit) + ' ' + (y + s.mid[1] * unit) + ')'}
          pointer-events="none"
        >
          {#if count}<circle r="10" /><text y="4" class="count">{count}</text>{/if}
          {#if unit * s.extent.w > text.length * 7 + 6 && s.extent.h * unit > (count ? 54 : 21) && s.area * unit * unit > text.length * 130}
            <text y={count ? 26 : 4}>{text}</text>
          {/if}
        </g>
      {/each}
    </svg>
    <div class="map-zoom">
      <button aria-label={fr ? 'Réduire le plan' : 'Zoom out'} onclick={() => magnify(0.65)}
        ><Icon name="minus" /></button
      >
      <button onclick={() => magnify(0)}>{Math.round(zoom * 100)} %</button>
      <button aria-label={fr ? 'Agrandir le plan' : 'Zoom in'} onclick={() => magnify(1.55)}
        ><Icon name="plus" /></button
      >
    </div>
  </div>
  <footer>
    {#if selected}
      <div>
        <strong>{name(selected)}</strong><small>{fr ? selected.sourceFr : selected.source}</small>
      </div>
      <div class="occupants">
        {#each people as a (a.entityId)}<button onclick={() => enter(a.entityId)}>{a.name} ↗</button
          >{/each}
      </div>
      {#if adjacent.length}<select
          aria-label={fr ? 'Passages' : 'Passages'}
          value=""
          onchange={(e) => focus(ship.spaces.get(e.currentTarget.value)!)}
        >
          <option value="" disabled>{fr ? 'Passages' : 'Passages'} · {adjacent.length}</option>
          {#each adjacent as r (r.id)}<option value={r.id}>{name(r)}</option>{/each}
        </select>{/if}
      {#if detail}<button class="enter" onclick={() => openLevel(detail!.id)}
          >{fr ? 'Plan intérieur' : 'Floor plan'} →</button
        >
      {:else}<button class="enter" onclick={() => enter()}
          >{fr ? 'Entrer en 3D' : 'Enter in 3D'} →</button
        >{/if}
    {:else}
      <strong>{name(drawingPlan.tier)}</strong>
      <span>{shapes.length} {fr ? 'espaces' : 'spaces'}</span>
      <span class="key">● &nbsp; {fr ? 'Présences localisées' : 'Located people'}</span>
    {/if}
  </footer>
</dialog>
