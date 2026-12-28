<script lang="ts">
  import { flyby } from './flyby'
  import { returnPoint } from './geography'
  let resume: ReturnType<typeof returnPoint> | undefined
  import Guide from './market/Guide.svelte'
  import { market, shopAt, trades, type Shop } from './market/plan'
  import { streetFlight } from './neighborhood/profiles'
  import { frameGuard } from './frameGuard'
  import WeatherPanel from '../life/WeatherPanel.svelte'
  import { localWeather, approachLevel } from './daylight'
  import { originalView, cameraPath } from './originalView'
  import { prepareSite, type SiteBuilder } from './shared'
  import type { DeckNavigation } from './deckNavigation'
  export let freeShip = false
  let nav: DeckNavigation | undefined
  let status: ReturnType<DeckNavigation['status']> | undefined
  export function targetShip([x, y]: XY, tap: boolean) {
    if (nav?.aim([x / canvas.clientWidth, y / canvas.clientHeight], tap) && tap)
      zoomTo?.(zoom < 53 ? 54 : 100)
  }
  import ShipHover from './ShipHover.svelte'
  let extent = 0
  let painted = false
  import { openAir, outdoors, indoor, start, groundLabel } from './exterior'
  import type { GroundKind } from '../terrain'
  export let kind: GroundKind = 'town'
  export let canPlan = true
  export let switchMarket: ((enabled: boolean) => void) | undefined = undefined
  export let switchArena: ((view: string) => void) | undefined = undefined
  export let onViews: (() => void) | undefined = undefined
  import { smooth } from '../urban/approach'
  import type { XY } from '../types'
  import { frameInterval } from '../budget'
  import { SvelteSet } from 'svelte/reactivity'
  import { onMount } from 'svelte'
  import { WalkingCamera, easeWalkingGround } from '../../walking/camera'
  import type { LocatedCity } from '../urban/cache'
  import { local, node } from './metres'
  import { orient } from './landmarks'
  import { arrive, descent } from './arrival'
  import { streetscape, contains } from './doors'
  import { move, movementKeys } from './move'
  import { traffic } from './traffic'
  import { landmarks } from './landmarks'
  export let historicSites = false
  import { district, activity } from './scene'
  import { renderStreet } from './render'
  import { ambience } from './ambience'
  export let city: LocatedCity
  const avenue = streetFlight(city.s.seed)
  export let target: number
  export let aerial = false
  export let zoom = 0
  export let zoomTo: ((z: number) => void) | undefined = undefined
  export let paused = false
  export let name = ''
  export let room = ''
  const shops = room === 'market' ? market(city.s.seed) : []
  const climate = city.anchor?.region
  import { settings } from '../life/settings'
  const controls = settings(climate)
  const arena = [44, 45, 46].includes(city.s.seed)
  const inRing = arena && (room === 'ring' || (!room && city.s.seed === 45))
  let currentShop: Shop | undefined
  let cabin = ''
  let approachZoom = zoom
  $: integrated = !!zoomTo
  $: active = !paused && (!integrated || zoom >= 40)
  $: above = integrated ? approachZoom < 99.9 : aerial
  $: if (!active) keys.clear()
  export function turn([dx, dy]: XY) {
    if (nav?.pan([dx / canvas.clientWidth, dy / canvas.clientHeight])) return
    v.yaw -= dx * 0.005
    look = Math.max(-1.1, Math.min(0.9, look + dy * 0.004))
  }
  let altitude = aerial ? 145 : 0
  function fly() {
    if (zoomTo) zoomTo(above ? 100 : 45)
    else aerial = !aerial
    look = arena ? (inRing ? 0.08 : -0.48) : 0
  }
  export let fr: boolean
  export let back: () => void
  const wild = openAir(kind),
    homes = wild ? [] : local(city),
    v = wild ? start(kind) : arrive(homes, node(target)),
    space = streetscape(homes, city.s.maritime)
  const agents = wild ? undefined : traffic(city),
    camera = new WalkingCamera()
  const keys = new SvelteSet<string>()
  let canvas: HTMLCanvasElement,
    inside = false,
    run = false,
    failed = false
  let audio: ReturnType<typeof ambience> | undefined
  let drag: number | undefined
  let look =
    city.s.seed === 77
      ? -0.19
      : ['tree', 'tower', 'palace'].includes(kind)
        ? -0.42
        : city.s.seed === 60 && historicSites
          ? -0.32
          : 0
  function rotate(e: PointerEvent) {
    if (drag === undefined) return
    v.yaw -= (e.clientX - drag) * 0.005
    drag = e.clientX
    look = Math.max(-1.1, Math.min(0.9, look + e.movementY * 0.004))
  }
  let height = 0,
    metres = 0
  function sound() {
    if (audio) {
      audio.stop()
      audio = undefined
    } else audio = ambience()
  }
  let humid = false
  $: audio?.set($controls.auto ? humid : $controls.rain, inside)
  import type { ViewStop } from './originals'
  let stops: ViewStop[] = []
  let index = 1
  function visit(stop: ViewStop) {
    const { x, z, yaw } = stop
    Object.assign(v, { x, z, yaw, walked: 0 })
    height = space.floor(v)
    look = stop.look
    if ([61, 63, 64, 65, 131].includes(city.s.seed)) cabin = stop.label[fr ? 1 : 0]
    index = (index + 1) % stops.length
  }
  function deckKey(key: string) {
    if (key.toLowerCase() === 'e') nav?.through()
    else nav?.level(key === 'PageUp' ? -1 : 1)
  }
  function key(e: KeyboardEvent, down: boolean) {
    if (e.target instanceof Element && e.target.closest('dialog')) return
    if (!active || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement)
      return
    if (nav && ['PageUp', 'PageDown', 'e', 'E'].includes(e.key)) {
      e.preventDefault()
      if (down && !e.repeat) deckKey(e.key)
      return
    }
    if (!movementKeys.has(e.key)) return
    e.preventDefault()
    if (down) keys.add(e.key)
    else keys.delete(e.key)
  }
  function held(...names: string[]) {
    return Number(names.some((k) => keys.has(k)))
  }
  $: towerFlight = arena && !inRing && extent
  function northOffset(yaw: number) {
    return avenue ? 0 : Math.atan2(Math.sin(Math.PI - yaw), Math.cos(Math.PI - yaw))
  }
  function position(dt: number, seconds: number, calm: boolean) {
    const goal = aerial ? 145 : 0
    altitude += (goal - altitude) * (calm ? 1 : 1 - Math.exp(-dt * 4))
    const flight = integrated ? cameraPath(approachZoom, extent, avenue) : undefined
    const rise = flight?.rise ?? Math.max(altitude, descent(seconds, calm))
    if (towerFlight) return { rise, lag: 0, pitch: look, yaw: v.yaw }
    const lag = flight ? flight.lag : rise * 0.74
    const pitch =
      (flight?.pitch ?? Math.atan(rise / (14 + lag))) + look * (1 - smooth(24, 145, rise))
    const offset = northOffset(v.yaw)
    return { rise, lag, pitch, yaw: v.yaw + offset * smooth(110, 510, rise) }
  }
  function flightView(dt: number, seconds: number, calm: boolean) {
    const view = position(dt, seconds, calm)
    return integrated && !calm && !towerFlight && !nav && !room
      ? flyby(view, approachZoom, zoom - approachZoom)
      : { ...view, roll: 0, offset: 0 }
  }
  function step(dt: number, seconds: number, calm: boolean) {
    const old = { ...v }
    if (keys.size) nav?.manual()
    move(space, v, {
      dt,
      run: run || keys.has('Shift'),
      forward: held('ArrowUp', 'w', 'z') - held('ArrowDown', 's'),
      turn: held('ArrowLeft', 'a', 'q') - held('ArrowRight', 'd'),
    })
    const head = camera.update({
      covered: [v.x - old.x, v.z - old.z],
      walked: v.walked,
      yaw: v.yaw,
      amplitude: 1,
      speedScale: 1,
      seconds,
      delta: dt,
      enabled: !calm,
    })
    height = easeWalkingGround(height, space.floor(v), dt)
    if (extent && shops.length) {
      const shop = shopAt(shops, v)
      if (currentShop !== shop) currentShop = shop
      inside = !!shop
      cabin = shop ? trades[shop.trade]![fr ? 1 : 0] : fr ? 'Marché simulé' : 'Simulated market'
    } else {
      inside = extent ? inRing || indoor(city.s.seed, room, v) : homes.some((h) => contains(h.box, v))
    }
    metres = Math.floor(v.walked)
    const { rise, lag, pitch, yaw, roll, offset } = flightView(dt, seconds, calm)
    const weather = localWeather(city, { seconds, dt }, $controls)
    humid = weather.rain
    return {
      ...v,
      yaw,
      x: v.x - Math.sin(yaw + offset) * lag,
      z: v.z - Math.cos(yaw + offset) * lag,
      height: 1.65 + height + head.bob.rise + head.breath + rise,
      pitch,
      ...weather,
      seconds: calm ? 0 : weather.seconds,
      marketSeconds: calm ? 1 : seconds,
      marketActivity: $controls.activity,
      level: integrated ? approachZoom : 100,
      inside,
      roll: head.bob.roll + roll,
    }
  }
  function restoreWalk(original: NonNullable<ReturnType<typeof originalView>>) {
    if (city.anchor && !nav) resume = returnPoint(city.anchor, canvas.dataset.source ?? room)
    look = resume?.restore(v, original) ?? original.look ?? 0
  }
  function createView(site?: SiteBuilder) {
    const original = zoomTo && originalView(canvas, city, { late: historicSites, v, space, site })
    if (original) {
      stops = original.stops ?? []
      nav = original.nav
      nav?.setLanguage(fr)
      extent = original.extent
      if (room && original.names) cabin = original.names[fr ? 1 : 0]
      restoreWalk(original)
      height = space.floor(v)
      return original
    }
    return generated()
  }
  function generated() {
    canvas.dataset.source = 'generated'
    if (zoomTo && !wild) orient(city, v, historicSites)
    const extra = historicSites ? landmarks(city) : []
    const scenery = wild ? outdoors(city, kind) : extra
    space.walls.push(...scenery.filter((s) => s.base === 0))
    const solids = wild ? scenery : district(city, homes).concat(extra)
    return renderStreet(canvas, solids, { ...city, kind })
  }
  onMount(() => {
    const pending = zoomTo && prepareSite(city.s.seed, room, freeShip)
    if (!pending) return begin()
    let alive = true
    let dispose: ReturnType<typeof begin>
    pending
      .then((site) => {
        if (alive) dispose = begin(site)
        else site.cancel?.()
      })
      .catch(() => {
        if (alive) failed = true
      })
    return () => {
      alive = false
      dispose?.()
    }
  })
  function begin(site?: SiteBuilder) {
    let view: ReturnType<typeof createView>
    try {
      view = createView(site)
    } catch {
      failed = true
      return
    }
    let raf = 0,
      last = performance.now(),
      seconds = 0
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    approachZoom = integrated && !calm && !shops.length ? Math.min(zoom, 28) : zoom
    const interval = frameInterval(navigator.hardwareConcurrency, innerWidth)
    const idle = frameGuard(canvas, interval, climate)
    function frame(now: number) {
      if (idle({ now, last, paused }, { integrated, zoom, approachZoom })) {
        raf = requestAnimationFrame(frame)
        return
      }
      const dt = Math.max(0, Math.min(0.08, (now - last) / 1000))
      approachZoom = integrated && !calm ? approachLevel(approachZoom, zoom, dt) : zoom
      seconds += dt
      last = now
      const eye = step(dt, seconds, calm)
      const moving = agents && !extent && $controls.activity
      view.paint(eye, moving ? activity(agents(eye.seconds)) : [])
      if (nav) {
        status = nav.status()
        cabin = status.title
        inside = status.inside
        canvas.dataset.source = status.source
      }
      painted = true
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      resume?.save(v, look)
      view.destroy()
      audio?.stop()
    }
  }
</script>

<svelte:window
  on:keydown={(e) => key(e, true)}
  on:keyup={(e) => key(e, false)}
  on:blur={() => keys.clear()}
/>
<div class="street">
  <canvas
    class:painted
    on:pointerdown={(e) => {
      canvas.setPointerCapture(e.pointerId)
      drag = e.clientX
    }}
    on:pointermove={rotate}
    on:lostpointercapture={() => (drag = undefined)}
    bind:this={canvas}
    aria-label={fr ? 'Marche en ville' : 'Street walk'}
  ></canvas>
  {#if nav && active && above}<ShipHover {nav} {canvas} />{/if}
  {#if active}<small
      >{name ? name + ' · ' : ''}{cabin ? cabin + ' · ' : ''}{above
        ? fr
          ? 'Survol'
          : 'Flyover'
        : inside
          ? fr
            ? 'Intérieur'
            : 'Indoors'
          : (city.s.seed >= 14 && city.s.seed <= 43) || [63, 64].includes(city.s.seed)
            ? fr
              ? 'Au sol'
              : 'On foot'
            : groundLabel(kind, fr)} · {above && integrated
        ? Math.round(cameraPath(approachZoom, extent, avenue).rise)
        : metres} m</small
    >{/if}
</div>
{#if failed}<p>{fr ? 'Rendu indisponible' : 'Rendering unavailable'}</p>{/if}
{#if active}<footer class:arena>
    <button on:click={fly}
      >{above ? (fr ? 'Descendre' : 'Land') : fr ? 'Survol 3D' : '3D flyover'}</button
    >
    {#if zoomTo}<button on:click={() => zoomTo?.(22)}>Globe</button>{/if}
    {#if !above && stops[index]}<button on:click={() => visit(stops[index]!)}
        >{stops[index]?.label[fr ? 1 : 0]}</button
      >{/if}
    {#if shops.length && !above && extent}
      <Guide {shops} {fr} visitor={v} current={currentShop} city={city.s.seed}
        clearKeys={() => keys.clear()}
        go={(i) => {
          const stop = stops[i]
          if (stop) {
            index = i
            visit(stop)
            currentShop = undefined
          }
        }}
      />
    {/if}
    {#if switchMarket && !above && extent}
      <button on:click={() => switchMarket?.(!shops.length)}
        >{shops.length ? (fr ? 'Retour au quartier' : 'Return to district') : (fr ? 'Marché simulé' : 'Simulated market')}</button>
    {/if}
    {#if arena && switchArena && extent}
      <button on:click={() => switchArena?.(inRing ? 'outside' : 'ring')}
        >{inRing
          ? fr
            ? 'Voir la tour'
            : 'View tower'
          : fr
            ? 'Entrer dans l’arène'
            : 'Enter arena'}</button
      >
    {/if}
    {#if nav && status}
      <button disabled={!status.up} on:click={() => nav?.level(-1)}
        >{fr ? 'Pont supérieur' : 'Deck up'}</button
      >
      <button disabled={!status.down} on:click={() => nav?.level(1)}
        >{fr ? 'Pont inférieur' : 'Deck down'}</button
      >
      {#if !above}<button on:click={() => nav?.through()}
          >E · {status.link ||
            (status.outside
              ? fr
                ? 'Entrer'
                : 'Enter'
              : fr
                ? 'Pont extérieur'
                : 'Foredeck')}</button
        >{/if}
    {/if}
    {#if extent && city.s.seed >= 114 && city.s.seed <= 117}
      <a
        href={(fr ? '/fr' : '') +
          '/tour' +
          ((status?.source ?? canvas.dataset.source)?.startsWith('tour/')
            ? '?space=' + (status?.source ?? canvas.dataset.source ?? '').slice(5)
            : '?deck=tier-1')}>{fr ? 'Visite complète' : 'Full tour'} ↗</a
      >
    {:else if !shops.length && extent && city.s.seed >= 60 && city.s.seed <= 62}
      <a
        href={(fr ? '/fr' : '') +
          '/tour/meteor-city?lieu=' +
          (room || ['quartier', 'abords', 'decharge'][city.s.seed - 60])}
        >{fr ? 'Visite complète' : 'Full tour'} ↗</a
      >
    {:else if !shops.length && extent && city.s.seed >= 66 && city.s.seed <= 81}
      <a href={(fr ? '/fr' : '') + '/greed-island'}>Greed Island ↗</a>
    {:else if canPlan && !extent}<button on:click={back}>{fr ? 'Plan urbain' : 'City plan'}</button
      >{/if}
    {#each ['Left', 'Up', 'Down', 'Right'] as axis, i (axis)}
      <button
        aria-label={['←', '↑', '↓', '→'][i]}
        on:pointerdown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          keys.add('Arrow' + axis)
        }}
        on:lostpointercapture={() => keys.delete('Arrow' + axis)}>{['←', '↑', '↓', '→'][i]}</button
      >
    {/each}
    {#if onViews}<button on:click={onViews}>Images</button>{/if}
    <button aria-pressed={run} on:click={() => (run = !run)}>{fr ? 'Courir' : 'Sprint'}</button>
    <WeatherPanel {fr} {controls} />
    <button aria-pressed={!!audio} on:click={sound}>{fr ? 'Son' : 'Sound'}</button>
  </footer>
  {#if !integrated}<p>
      {fr
        ? 'Flèches pour marcher et tourner. Maj pour courir. Avance dans l’ouverture pour entrer.'
        : 'Arrows to walk and turn. Shift to run. Walk through the doorway to enter.'}
    </p>{/if}{/if}

<style>
  .street {
    position: relative;
  }
  canvas:not(.painted) {
    opacity: 0;
  }
  canvas.painted {
    transition: opacity 0.16s ease-out;
  }
  canvas {
    width: 100%;
    height: 100dvh;
    touch-action: none;
    cursor: grab;
    display: block;
    border-radius: 10px;
  }
  small {
    position: absolute;
    top: 120px;
    left: 10px;
    background: #102129dc;
    padding: 8px;
    color: white;
    border-radius: 8px;
  }
  footer {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
    position: absolute;
    bottom: 46px;
    left: 10px;
    right: 10px;
    padding: 6px;
    border-radius: 14px;
    background: #08121bd9;
    width: fit-content;
    max-width: calc(100% - 20px);
  }
  footer a {
    display: flex;
    align-items: center;
    text-decoration: none;
  }
  footer a,
  footer :global(button) {
    color: #f2e5b7;
    background: #162933;
    border: 1px solid #38505c;
    padding: 6px;
    min-width: 44px;
    min-height: 44px;
    border-radius: 8px;
    touch-action: none;
    cursor: pointer;
  }
  footer :global(button[aria-pressed='true']) {
    border-color: #edc56e;
  }
  p {
    font-size: 13px;
    color: #e4ecef;
    position: absolute;
    bottom: 0;
    left: 10px;
    padding: 4px 8px;
    background: #08121bd9;
    border-radius: 8px;
    margin: 0;
  }
  @media (max-width: 700px) {
    footer.arena {
      flex-wrap: nowrap;
      overflow-x: auto;
      max-width: calc(100% - 88px);
      bottom: 50px;
    }
    footer.arena :global(button) {
      white-space: nowrap;
      flex: none;
    }
  }
</style>
