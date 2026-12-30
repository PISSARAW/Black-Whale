<script lang="ts">
  import { atmosphere } from '$lib/reconstruction/film/life.svelte'
  import { SvelteMap } from 'svelte/reactivity'
  import { onMount, untrack } from 'svelte'
  import { locale } from '$lib/i18n'
  import { reconstructionWords as w } from '$lib/reconstruction/workspaceWords'
  import { mapGroups } from '$lib/reconstruction/mapGroups'
  import type { Player } from '$lib/reconstruction/film/player.svelte'
  import type { Feed } from '$lib/reconstruction/film/feeds'
  import { neutral, type Frame } from '$lib/reconstruction/film/model'
  import type { renderer } from '$lib/reconstruction/film/render'
  import { placeName, elapsed } from '$lib/reconstruction/film/itinerary'
  import Icon from './Icon.svelte'
  let {
    player: p,
    sources,
    frame,
    markers,
    inspectDeck,
    inspect,
    onFailure,
  }: {
    player: Player
    sources: Feed[]
    frame: Frame
    markers: { tierId: string; change: string }[]
    inspectDeck: (id: string) => void
    inspect: (id: string) => void
    onFailure: () => void
  } = $props()
  let canvas: HTMLCanvasElement
  let engine = $state.raw<ReturnType<typeof renderer>>()
  let width = $state(0),
    height = $state(0),
    reduced = $state(false)
  const overview = $derived(p.mode === 'overview')
  const fr = $derived($locale === 'fr')
  const groups = $derived(mapGroups(markers))
  const split = $derived(sources.length > 1)
  const narrow = $derived(sources.length === 2 && width < height)
  const pointers = new SvelteMap<number, { x: number; y: number }>()
  let pressed = { x: 0, y: 0 }
  let lastPlan = ''
  let mounted = false
  const motionClock = atmosphere(
    untrack(() => p),
    () => !!engine && !reduced,
  )
  onMount(() => {
    mounted = true
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    function update() {
      reduced = motion.matches
    }
    update()
    motion.addEventListener('change', update)
    canvas.addEventListener('webglcontextlost', onFailure)
    import('$lib/reconstruction/film/render')
      .then(({ renderer }) => {
        if (mounted) engine = renderer(canvas)
      })
      .catch(() => {
        if (mounted) onFailure()
      })
    return () => {
      mounted = false
      motion.removeEventListener('change', update)
      canvas.removeEventListener('webglcontextlost', onFailure)
      engine?.destroy()
    }
  })
  $effect(() => {
    const gl = engine,
      data = sources,
      nen = !!frame.nen
    const plan = data.map((f) => f.room?.id ?? f.kind).join('/') + '-' + frame.id + '-' + p.take
    if (gl)
      untrack(() => {
        gl.change(data, nen)
        if (lastPlan && plan !== lastPlan && !reduced && !p.trip && !motionClock.lift)
          canvas.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' })
        lastPlan = plan
      })
  })
  $effect(() => {
    if (!engine || !width || !height) return
    const clock = {
      hour: frame.hour,
      idle: motionClock.idle,
      lift: motionClock.lift,
      progress: p.progress,
      time: p.trip
        ? p.progress * p.duration
        : (p.index + p.progress) * 4 + (p.take < 0 && overview ? motionClock.time : 0),
      rig: p.angle,
      reduced,
    }
    // Redraw even when two consecutive scenes have the same timestamp.
    if (sources.length) engine.draw(clock, p.camera, overview)
  })
  function begin(e: PointerEvent) {
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }
  function move(e: PointerEvent) {
    const before = pointers.get(e.pointerId)
    if (!before) return
    const x = e.clientX,
      y = e.clientY,
      dx = x - before.x,
      dy = y - before.y
    pointers.set(e.pointerId, { x, y })
    const other = [...pointers].find(([id]) => id !== e.pointerId)?.[1]
    if (other) {
      const dist = Math.hypot(before.x - other.x, before.y - other.y)
      if (dist > 1)
        p.setAngle({ scale: (p.angle.scale * Math.hypot(x - other.x, y - other.y)) / dist })
      return
    }
    const r = p.angle
    if (e.shiftKey || e.buttons === 2) {
      const factor = (overview ? 0.085 : 0.012) / r.scale
      p.setAngle({ x: r.x - dx * factor, z: r.z + dy * factor })
    } else p.setAngle({ yaw: r.yaw - dx * 0.008, pitch: r.pitch + dy * 0.005 })
  }
  function deckClick(e: MouseEvent, id: string) {
    if (e.detail === 0 || Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) < 6)
      inspectDeck(id)
  }
  function zoom(e: WheelEvent) {
    e.preventDefault()
    const scale = p.angle.scale * Math.exp(-e.deltaY * 0.0015)
    if (overview && scale > 2.65 && !frame.subjective && e.deltaY < 0) return p.chart()
    p.setAngle({ scale })
  }
  const certainty = $derived({
    CONFIRMED: fr ? 'Présence confirmée' : 'Confirmed',
    PROBABLE: fr ? 'Présence probable' : 'Probable',
    LAST_KNOWN: fr ? 'Dernière position connue' : 'Last known position',
  })
</script>

<div class="tour-stage" class:overview bind:clientWidth={width} bind:clientHeight={height}>
  <canvas
    bind:this={canvas}
    aria-label={$w.overview}
    onpointerdown={begin}
    onpointermove={move}
    onlostpointercapture={(e) => pointers.delete(e.pointerId)}
    onwheel={zoom}
    ondblclick={() => {
      if (overview) p.chart()
    }}
    oncontextmenu={(e) => e.preventDefault()}
  ></canvas>
  {#if !engine}<span class="loading">{fr ? 'Préparation de la scène…' : 'Loading scene…'}</span
    >{/if}
  {#if overview}
    <div class="decks film-ui" data-hatsu-pass>
      {#each groups as group (group.id)}<button
          class="deck-group"
          onpointerdown={(e) => (pressed = { x: e.clientX, y: e.clientY })}
          onclick={(e) => deckClick(e, group.id)}
          ><span>{$w.deck(group.number)}</span><b>{group.count}</b><Icon name="people" /></button
        >{/each}
    </div>
  {:else}
    <div class="views" class:split class:narrow class:quad={sources.length > 2}>
      {#each sources as feed, i (i)}
        <div class="feed" class:unknown={feed.kind === 'uncertain'}>
          {#if feed.kind === 'uncertain'}<div class="unknown-text">
              {fr ? 'Position précise inconnue' : 'Exact position unknown'}
            </div>{/if}
          {#if feed.actor || feed.room || split}<div class="legend film-ui">
              {#if feed.comparison}<strong
                  >{feed.comparison === 'canon'
                    ? fr
                      ? 'Récit original'
                      : 'Original'
                    : fr
                      ? 'Hypothèse locale'
                      : 'Local hypothesis'}</strong
                >{/if}
              {#if feed.actor}<button
                  disabled={feed.future}
                  onclick={() => inspect(feed.actor!.entityId)}>{feed.actor.name}</button
                ><span
                  >{feed.stop && !feed.future
                    ? placeName(feed.stop, fr)
                    : (feed.actor.locationLabel ?? '—')}</span
                >
                {#if feed.stop && p.trip && !feed.future}<small
                    >{p.leg + 1}/{p.trip.stops.length} · {feed.stop.kind === null
                      ? fr
                        ? 'Arrivée'
                        : 'Arrived'
                      : (fr ? 'Arrivée dans ' : 'Arrival in ') +
                        elapsed(Math.max(0, p.trip.arrival - p.progress * p.duration))}</small
                  >{/if}
                {#if feed.comparison}<small
                    >{feed.crew
                      .slice(1)
                      .map((a) => a.name)
                      .join(' · ')}</small
                  >{/if}
                {#if feed.comparison !== 'branch'}<small>{certainty[feed.actor.certainty]}</small
                  >{/if}
              {:else if feed.room}<span>{fr ? feed.room.nameFr : feed.room.name}</span>{:else}<span
                  >{fr ? 'Vue indisponible' : 'View unavailable'}</span
                >{/if}
            </div>{/if}
        </div>
      {/each}
      {#if sources.length === 3}<div class="feed empty">
          <button onclick={() => (p.views = 4)}>+ {fr ? 'Ajouter une vue' : 'Add a view'}</button>
        </div>{/if}
    </div>
    {#if sources.some((s) => s.kind === 'room')}<small class="footnote film-ui"
        >{fr ? 'Mouvements reconstitués' : 'Reconstructed motion'}</small
      >{/if}
  {/if}
  {#if !split}<div class="zoom film-ui" data-hatsu-pass>
      <button aria-label={$w.zoomOut} onclick={() => p.setAngle({ scale: p.angle.scale / 1.4 })}
        ><Icon name="minus" /></button
      ><button aria-label={$w.reset} onclick={() => p.setAngle(neutral())}
        >{Math.round(p.angle.scale * 100)}%</button
      ><button aria-label={$w.zoomIn} onclick={() => p.setAngle({ scale: p.angle.scale * 1.4 })}
        ><Icon name="plus" /></button
      >
    </div>{/if}
</div>

<style>
  .tour-stage,
  canvas,
  .views {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }
  .tour-stage {
    background: #101820;
    isolation: isolate;
  }
  canvas {
    touch-action: none;
    cursor: grab;
  }
  canvas:active {
    cursor: grabbing;
  }
  .decks,
  .zoom,
  .legend {
    position: absolute;
    background: #08121bd9;
    backdrop-filter: blur(12px);
    border-radius: 5px;
    font-size: 13px;
    font-weight: 500;
    line-height: 1.35;
    color: #f0f3f5;
  }
  .decks,
  .zoom {
    right: var(--gutter);
  }
  .decks {
    top: 48%;
    transform: translateY(-50%);
    display: grid;
    padding: 2px 6px;
  }
  .zoom {
    top: 18px;
    display: flex;
    align-items: center;
    padding: 2px;
  }
  .tour-stage button {
    display: flex;
    gap: 7px;
    align-items: center;
    justify-content: center;
    min-height: 36px;
    padding: 0 10px;
    color: inherit;
    font-size: inherit;
    font-weight: inherit;
  }
  .tour-stage button:hover {
    color: var(--gold);
    background: #ffffff10;
  }
  .decks .deck-group {
    min-height: 42px;
    width: 144px;
    justify-content: start;
    padding: 0 8px;
  }
  .deck-group + .deck-group {
    border-top: 1px solid #ffffff20;
  }
  .deck-group b {
    margin-left: auto;
    color: var(--gold);
    font-variant-numeric: tabular-nums;
  }
  .deck-group :global(svg) {
    opacity: 0.7;
  }
  .zoom button {
    font-size: 12px;
    padding: 0 8px;
    font-variant-numeric: tabular-nums;
  }
  .views {
    display: grid;
    pointer-events: none;
  }
  .split:not(.narrow) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .quad,
  .narrow {
    grid-template-rows: repeat(2, minmax(0, 1fr));
  }
  .feed {
    position: relative;
    min-width: 0;
    min-height: 0;
  }
  .split .feed {
    border: 1px solid #080c0f;
  }
  .legend {
    pointer-events: auto;
    display: grid;
    left: var(--gutter);
    top: 76px;
    padding: 9px 13px;
    gap: 3px;
    max-width: 90%;
  }
  .legend button {
    justify-content: start;
    font-size: 16px;
    padding: 0;
    min-height: 20px;
    text-align: left;
  }
  .legend small,
  .legend strong {
    color: var(--gold);
  }
  .legend span {
    font-size: 12px;
  }
  .split .legend {
    top: auto;
    bottom: 15px;
    left: 15px;
  }
  .unknown {
    background: repeating-linear-gradient(135deg, #141c22, #141c22 8px, #172028 8px, #172028 9px);
  }
  .unknown-text,
  .loading,
  .empty {
    display: grid;
    place-items: center;
    position: absolute;
    inset: 0;
    color: #a6b1b8;
    font-size: 14px;
    text-align: center;
    pointer-events: none;
  }
  .empty {
    position: relative;
    background: #10171d;
  }
  .empty button {
    pointer-events: auto;
  }
  .footnote {
    position: absolute;
    right: var(--gutter);
    top: 72px;
    color: #fff;
    font-size: 11px;
    text-shadow: 0 1px 5px #000;
    background: #10151abc;
    padding: 3px 6px;
    border-radius: 2px;
  }
  .split + .footnote {
    top: 18px;
  }
  @media (max-width: 740px) {
    .decks {
      top: auto;
      bottom: 118px;
      transform: none;
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      max-width: calc(100% - 28px);
      padding: 0 3px;
    }
    .decks .deck-group {
      min-height: 35px;
      width: auto;
      font-size: 11px;
      gap: 4px;
      padding: 0 6px;
    }
    .deck-group + .deck-group {
      border: 0;
    }
    .deck-group :global(svg) {
      display: none;
    }
    .zoom {
      top: 60px;
    }
    .zoom button {
      padding: 0 6px;
      min-height: 32px;
    }
    .legend {
      top: 60px;
      max-width: 55%;
    }
    .legend button,
    .legend span,
    .legend small {
      font-size: 11px;
    }
    .split .legend {
      left: 6px;
      bottom: 6px;
      max-width: 94%;
      padding: 5px 7px;
    }
    .footnote,
    .split + .footnote {
      top: auto;
      bottom: 98px;
    }
    .split + .footnote {
      top: 16px;
      bottom: auto;
      font-size: 10px;
    }
    .unknown-text {
      font-size: 12px;
    }
  }
  @media (max-height: 520px) {
    .decks {
      display: flex;
      flex-wrap: wrap;
      top: 75px;
      max-width: 50%;
      transform: none;
    }
    .decks .deck-group {
      width: auto;
      min-height: 30px;
    }
    .legend small,
    .footnote {
      display: none;
    }
  }
</style>
