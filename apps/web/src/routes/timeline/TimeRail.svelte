<script lang="ts">
  import { locale } from '$lib/i18n'
  import { TERRITORIAL_WATERS_DAYS, VOYAGE_DURATION_DAYS } from '$lib/voyageTime'
  import { anchors, sceneDay, type Scene } from './navigation'
  import type { Person } from './tracks'
  import {
    closestMark,
    hourOf,
    markTitle,
    maxLevel,
    voyageScale,
    type Mark,
    type Zoom,
  } from './voyageScale'
  import { timeWindow } from './timeWindows'
  import WindowStrip from './WindowStrip.svelte'
  import { chapterLabels, chapterScale } from './chapterScale'
  import { railGroups, railLabels } from './railGroups'
  import ShipPointer from './ShipPointer.svelte'
  import RailPreview from './RailPreview.svelte'
  import './timeRail.css'
  import './railMotion.css'
  import RailStills from './RailStills.svelte'
  import { highlights, synchronous } from './railHighlights'

  let {
    items,
    active,
    tracks,
    step,
    expanded,
  }: {
    items: Scene[]
    active: Scene
    tracks: Person[]
    step: (id: string) => void
    expanded: boolean
  } = $props()
  let zoom = $state<Zoom | -1>(0)
  let chapters = $state(false)
  let width = $state(0)
  let root = $state<HTMLDivElement>()
  let fr = $derived($locale === 'fr')
  let limit = $derived(maxLevel(active.event))
  let crossing = $derived(zoom === -1)
  let level = $derived(Math.min(Math.max(0, zoom), limit) as Zoom)
  let scale = $derived(
    chapters
      ? chapterScale(items, active)
      : voyageScale(items, active, { level, locale: $locale, crossing }),
  )
  let labels = $derived(
    chapters ? chapterLabels(scale.cells, width) : railLabels(scale.cells, width, level),
  )
  let here = $derived(scale.marks[scale.current])
  // A range has a centre for navigation, but that centre is not an observed hour.
  function bounded(mark: Mark) {
    return !chapters && level > 0 && !!timeWindow(mark.scene.event)
  }
  let points = $derived(scale.marks.filter((m) => !bounded(m)))
  let groups = $derived(railGroups(points, width, chapters || crossing ? 1 : level))
  let frames = $derived(expanded && !crossing ? highlights(points, width) : [])
  let simultaneous = $derived(synchronous(scale.marks))
  let latest = $derived(anchors(items).at(-1)?.[0])
  let hover = $state<string>()
  let preview = $derived(hover ? scale.marks.find((m) => m.scene.event.id === hover) : undefined)
  let peers = $derived(preview && simultaneous.get(preview.scene.event.id))
  let group = $derived(
    preview &&
      (bounded(preview)
        ? scale.marks.filter((m) => m.position === preview!.position && m.width === preview!.width)
        : groups.find((g) => g.marks.includes(preview!))?.marks),
  )
  let peak = $derived(Math.max(1, ...scale.cells.map((c) => c.count)))
  let day = $derived(sceneDay(active.event))
  let hour = $derived(hourOf(active.event) ?? 0)
  let titles = $derived([
    VOYAGE_DURATION_DAYS + (fr ? ' jours' : ' days'),
    'Voyage',
    fr ? 'Jour' : 'Day',
    fr ? 'Heure' : 'Hour',
  ])
  let title = $derived(
    crossing
      ? titles[0]
      : ['Voyage', titles[2] + ' ' + day, String(hour).padStart(2, '0') + ' h'][level],
  )
  let zoomIn = $derived(
    crossing
      ? fr
        ? 'Voir les jours datés'
        : 'Show dated days'
      : level === 0
        ? fr
          ? 'Voir la journée'
          : 'Zoom to day'
        : fr
          ? 'Voir cette heure'
          : 'Zoom to hour',
  )
  let zoomOut = $derived(fr ? 'Dézoomer' : 'Zoom out')
  let drag = $state<number>()
  let locked = $state(false)
  let index = $derived(crossing ? -1 : level)

  function dismiss() {
    hover = undefined
    locked = false
  }
  function resize(to: number) {
    dismiss()
    chapters = false
    zoom = Math.max(-1, Math.min(limit, to)) as Zoom | -1
  }
  function choose(mark?: Mark) {
    if (mark && mark.scene.event.id !== active.event.id) step(mark.scene.event.id)
  }
  function inspect(mark: Mark) {
    locked = false
    hover = mark.scene.event.id
  }
  function focusMark(mark: Mark) {
    locked = true
    hover = mark.scene.event.id
    choose(mark)
  }
  type Point = PointerEvent & { currentTarget: HTMLInputElement }
  function point(e: Point) {
    const box = e.currentTarget.getBoundingClientRect()
    // On a phone several scenes can share the first or last CSS pixel.
    if (e.clientX <= box.left + 3) return scale.marks[0]!
    if (e.clientX >= box.right - 3) return scale.marks.at(-1)!
    return closestMark(scale.marks, ((e.clientX - box.left) * 100) / box.width)
  }
  function start(e: Point) {
    if (!e.isPrimary || e.button !== 0) return
    e.preventDefault()
    locked = false
    drag = e.pointerId
    e.currentTarget.focus({ preventScroll: true })
    e.currentTarget.setPointerCapture(e.pointerId)
    hover = point(e).scene.event.id
  }
  function move(e: Point) {
    if (locked || (!e.isPrimary && drag !== e.pointerId)) return
    hover = point(e).scene.event.id
  }
  function finish(e: Point) {
    if (drag !== e.pointerId) return
    drag = undefined
    focusMark(point(e))
  }
  function outside(e: Event) {
    if (hover && drag === undefined && !root?.contains(e.target as Node)) dismiss()
  }
  function keys(e: KeyboardEvent) {
    if (e.key === '+' || e.key === '-' || e.key === '=') {
      e.preventDefault()
      resize(index + (e.key === '-' ? -1 : 1))
      return
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (locked) dismiss()
      else if (here) focusMark(here)
      return
    }
    const i = scale.current
    const positions: Record<string, number> = {
      ArrowRight: i + 1,
      ArrowUp: i + 1,
      ArrowLeft: i - 1,
      ArrowDown: i - 1,
      Home: 0,
      End: scale.marks.length - 1,
    }
    const position = positions[e.key]
    if (position === undefined) return
    e.preventDefault()
    dismiss()
    choose(scale.marks[position])
  }
</script>

<svelte:window
  onpointerdown={outside}
  onfocusin={outside}
  onwheel={outside}
  onkeydown={(e) => {
    if (e.key === 'Escape') dismiss()
  }}
/>
{#if here}
  <div
    role="group"
    aria-label={fr ? 'Navigation temporelle' : 'Time navigation'}
    class="rail-shell"
    class:expanded
    class:inspecting={!!preview}
    bind:this={root}
    onpointerleave={(e) => {
      if (e.pointerType === 'mouse' && drag === undefined && !locked) dismiss()
    }}
  >
    {#if expanded}
      <div class="rail-levels">
        <div role="group" aria-label={fr ? 'Échelle de la frise' : 'Timeline scale'}>
          {#each titles as label, i (label)}
            <button
              disabled={i - 1 > limit}
              aria-pressed={!chapters && i - 1 === index}
              onclick={() => resize(i - 1)}>{label}</button
            >
          {/each}
          <button
            aria-pressed={chapters}
            onclick={() => {
              resize(0)
              chapters = true
            }}>{fr ? 'Chapitres' : 'Chapters'}</button
          >
        </div>
        {#if latest}<small>{fr ? 'Dernier jour daté' : 'Last dated day'} · {latest}</small>{/if}
      </div>
    {/if}
    <div class="time-rail">
      <div class="zoom">
        <button
          onclick={() => resize(index - 1)}
          disabled={crossing}
          aria-label={zoomOut}
          title={zoomOut}>−</button
        >
        <span>{chapters ? 'Ch. ' + active.chapter.number : title}</span>
        <button
          onclick={() => resize(index + 1)}
          disabled={index === limit}
          aria-label={zoomIn}
          title={index === limit && limit < 2
            ? fr
              ? 'Horaire non précisé'
              : 'Time not specified'
            : zoomIn}>+</button
        >
      </div>
      <div
        class="ruler"
        class:clock={level > 0}
        class:illustrated={frames.length > 0}
        class:crossing
        bind:clientWidth={width}
        style:--now={here.position + '%'}
        style:--preview={preview && preview.position + '%'}
      >
        {#if frames.length}
          <RailStills {frames} choose={focusMark} {inspect} />
        {/if}
        {#each scale.cells as cell, i (cell.label)}
          <span
            class="cell"
            class:empty={!cell.count}
            class:current={!bounded(here) &&
              here.position >= cell.start &&
              here.position < cell.start + cell.width}
            class:other={cell.extra}
            class:waters={crossing && i + 1 === TERRITORIAL_WATERS_DAYS}
            style:left={cell.start + '%'}
            style:width={cell.width + '%'}
          >
            <i style:--density={Math.sqrt(cell.count / peak)}></i>
            {#if labels[i]}
              <small>{cell.label}</small>
            {/if}
          </span>
        {/each}
        {#each groups as cluster (cluster.marks[0]!.scene.event.id)}
          <i
            class="tick"
            class:estimated={cluster.estimated}
            class:key={cluster.landmark}
            class:simultaneous={cluster.marks.some((m) => simultaneous.has(m.scene.event.id))}
            class:cluster={cluster.marks.length > 1}
            style:left={cluster.position + '%'}
          >
            {#if cluster.marks.length > 1 && !crossing}<b>{cluster.marks.length}</b>{/if}
          </i>
        {/each}
        {#if here.width}<span class="range" style:width={here.width + '%'}></span>{/if}
        {#if crossing}
          <svg class="route-ship" viewBox="0 0 64 29" aria-hidden="true">
            <path
              fill="currentColor"
              d="M1 12 9 15 15 12H47Q59 12 63 18L57 24Q35 30 12 24ZM15 11V8H20V5H26V2H36V6H42V11Z"
            />
            <path stroke="var(--surface-void)" stroke-width="1.5" d="M14 17H56M18 21H53" />
          </svg>
        {/if}
        {#if !bounded(here)}<i class="cursor" class:estimated={here.estimated}></i>{/if}
        {#if preview && !bounded(preview)}<i class="probe"></i>{/if}
        <input
          type="range"
          min="0"
          max="100"
          step="any"
          value={here.position}
          aria-label={fr ? 'Frise du voyage' : 'Voyage timeline'}
          aria-valuetext={markTitle(here, $locale)}
          oninput={(e) => choose(closestMark(scale.marks, e.currentTarget.valueAsNumber))}
          aria-keyshortcuts="+ - Home End ArrowRight ArrowLeft"
          ondblclick={() => resize(index + 1)}
          onpointermove={move}
          onpointerdown={start}
          onpointercancel={() => {
            drag = undefined
            dismiss()
          }}
          onpointerup={finish}
          onkeydown={keys}
        />
        {#if preview && group}
          <RailPreview mark={preview} {peers} {group} choose={focusMark} {dismiss} />
        {/if}
      </div>
      <ShipPointer {active} {tracks} />
    </div>
    {#if expanded && !chapters && level === 1}
      <WindowStrip
        marks={scale.marks}
        current={here}
        choose={(mark) => {
          dismiss()
          choose(mark)
        }}
      />
    {/if}
  </div>
{/if}
