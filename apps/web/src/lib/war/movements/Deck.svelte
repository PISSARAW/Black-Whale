<script lang="ts">
  import { untrack } from 'svelte'
  import { Tween, prefersReducedMotion } from 'svelte/motion'
  import { cubicInOut } from 'svelte/easing'
  import { SvelteMap } from 'svelte/reactivity'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import Face from './Face.svelte'
  import ControlIcon from './ControlIcon.svelte'
  import SceneView from './SceneView.svelte'
  import type { Projection, View, Stage } from './scene/scene'
  import { position, travelDistance, type Leg } from './travel'
  import Floor from './Floor.svelte'
  import { deckName, latestAt, markers, segments, type Atlas, type Stop } from './model'
  import { projection, fit, zoomAt, routePath, type Camera, type Point } from './projection'
  import './deck.css'

  let {
    stops,
    current,
    ids,
    plans,
    fr,
    color,
    pick,
    explanation,
    inspect,
    leg,
    progress,
    playing,
    loading = $bindable(),
  }: {
    stops: Stop[]
    current: Stop
    ids: string[]
    plans: Atlas['plans']
    fr: boolean
    color: (id: string) => string
    pick: (stop: Stop) => void
    explanation: () => void
    inspect: () => void
    leg: Leg
    progress: number
    playing: boolean
    loading: boolean
  } = $props()
  let w = $state(1000),
    h = $state(700),
    inset = $state(380),
    top = $state(64),
    bottom = $state(0)
  let want3d = $state(true)
  let unavailable = $state(false)
  let picture = $state.raw<Projection>()
  let inScene = $derived(want3d && !!picture && !!current.pin)
  const home: View = { mode: 'stop', detail: true, yaw: 0, pitch: 0.51, zoom: 1 }
  let orbit = $state.raw<View>(home)
  $effect(() => {
    if (!current.pin) picture = undefined
    loading = want3d && !!current.pin && !picture
  })
  $effect(() => {
    if (playing)
      untrack(() => {
        if (want3d && orbit.mode !== 'stop') orbit = { ...home, detail }
      })
  })
  let relief = $derived(want3d && !unavailable)
  let bearing = $state<number>()
  let yaw = $derived(bearing ?? (relief ? (w <= 760 ? 56 : 24) : 0))
  let detail = $state(true)
  let mode = $state<'route' | 'stop' | 'deck'>('route')
  let deck = $derived(current.pin?.deck ?? '')
  let plan = $derived(plans[deck])
  let showing = $derived(ids.length ? ids : [current.id])
  let relevant = $derived(stops.filter((s) => showing.includes(s.id)))
  let through = $derived(relevant.slice(0, relevant.indexOf(current) + 1))
  let latest = $derived(latestAt(through, current.chapter, showing))
  let legs = $derived(segments(through, deck).filter((l) => l.via.length))
  let pins = $derived(markers(through, latest, current))
  let route = $derived(relevant.filter((s) => s.pin?.deck === deck))
  let stage: Stage = $derived({
    current,
    plan,
    leg,
    color: color(current.id),
    pins: pins.map((m) => m.stop.pin!),
    points: [...route.map((s) => s.pin!), ...segments(route, deck).flatMap((s) => s.via)],
    tracks: [
      ...legs.flatMap((l) => l.ids.map((id) => ({ via: l.via, tint: color(id) }))),
      ...(leg.parts.length ? [{ via: leg.next!.via, tint: color(current.id) }] : []),
    ],
  })
  let tracking = $derived(!!leg.parts.length && (playing || progress > 0))
  function marker(stop: Stop, i: number) {
    if (inScene && picture) return stop === current ? picture.at : picture.markers[i]
    const point = stop === current ? position(leg, travelDistance(leg, progress)) : null
    return { ...screenPoint(point ?? stop.pin!), visible: true }
  }
  let map = $derived(projection(yaw, relief))
  let bounds = $derived({ w: Math.max(230, w - inset), h: Math.max(192, h - top - bottom) })
  let center = $derived({
    x: (w + inset) / 2 - (w <= 760 ? 21 : 12),
    y: (h + top - bottom) / 2 + 7,
  })
  let frame = $derived.by(() => {
    if (mode === 'stop' && current.pin) return [current.pin]
    if (mode === 'deck' && plan)
      return [...plan.hull.matchAll(/([\d.-]+),([\d.-]+)/g)].map(([, x, y]) => ({ x: +x, y: +y }))
    return [...route.map((s) => s.pin!), ...segments(route, deck).flatMap((s) => s.via)]
  })
  let target = $derived(fit(frame.map(map.point), bounds))
  let view = $state<Camera>()
  const flight = new Tween(
    untrack(() => target),
    { easing: cubicInOut },
  )
  let lastFrame = ''
  $effect(() => {
    const key = [deck, map.matrix, w, h, top, bottom, inset].join(':')
    const duration = key === lastFrame && !prefersReducedMotion.current ? 480 : 0
    lastFrame = key
    const next = target
    untrack(() => void flight.set(next, { duration }))
  })
  let camera = $derived(view ?? flight.current)
  let k = $derived(camera.scale)
  let dx = $derived(center.x - camera.x * k),
    dy = $derived(center.y - camera.y * k)
  let scale = $derived([100, 50, 20, 10, 5, 2, 1].find((d) => (d * k) / 0.35 < 85) ?? 1)
  const gestures = new SvelteMap<number, Point>()
  let svg = $state<SVGSVGElement>()
  function screenPoint(p: Point) {
    const q = map.point(p)
    return { x: q.x * k + dx, y: q.y * k + dy }
  }
  function focus(next: typeof mode) {
    if (inScene) {
      orbit = { ...home, mode: next, detail }
      return
    }
    mode = next
    view = undefined
  }
  function turn(degrees: number) {
    if (inScene) {
      orbit = degrees
        ? { ...orbit, yaw: orbit.yaw + (degrees * Math.PI) / 180 }
        : { ...home, detail }
      return
    }
    bearing = degrees ? yaw + degrees : 0
    view = undefined
  }
  function tilt() {
    want3d = !want3d
    picture = undefined
    orbit = { ...home, detail }
    bearing = undefined
    mode = 'route'
    view = undefined
  }
  $effect(() => {
    void current
    void inset
    view = undefined
    gestures.clear()
  })
  function zoom(factor: number, offset: Point = { x: 0, y: 0 }) {
    if (inScene) orbit = { ...orbit, zoom: Math.min(2.2, Math.max(0.16, orbit.zoom * factor)) }
    else view = zoomAt(camera, offset, factor)
  }
  function offset(e: MouseEvent) {
    const box = svg!.getBoundingClientRect()
    return { x: e.clientX - box.left - center.x, y: e.clientY - box.top - center.y }
  }
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || e.metaKey) return
    e.preventDefault()
    zoom(Math.exp(-Math.max(-180, Math.min(180, e.deltaY)) * 0.0025), offset(e))
  }
  function press(e: PointerEvent) {
    if (e.button !== 0) return
    svg!.setPointerCapture(e.pointerId)
    gestures.set(e.pointerId, offset(e))
  }
  function pan(e: PointerEvent) {
    const old = gestures.get(e.pointerId)
    if (!old) return
    const next = offset(e)
    gestures.set(e.pointerId, next)
    const other = [...gestures.values()].find((p) => p !== next)
    if (other) {
      const distance = (p: Point) => Math.max(2, Math.hypot(p.x - other.x, p.y - other.y))
      zoom(distance(next) / distance(old), other)
    } else {
      view = { x: camera.x + (old.x - next.x) / k, y: camera.y + (old.y - next.y) / k, scale: k }
    }
  }
  function fail() {
    unavailable = true
    want3d = false
    picture = undefined
  }
  let framing = $derived(inScene ? orbit.mode : mode)
  function select(stop: Stop) {
    if (stop === current) inspect()
    else pick(stop)
  }
</script>

<div class="movement-deck" bind:clientWidth={w} bind:clientHeight={h}>
  <div class="mv-measure" bind:clientWidth={inset} bind:clientHeight={top}></div>
  <div class="mv-bottom" bind:clientHeight={bottom}></div>
  {#if plan && current.pin}
    {#if want3d}
      <SceneView
        {fr}
        {stage}
        viewport={{ w, h, inset, top, bottom }}
        bind:projection={picture}
        bind:view={orbit}
        {playing}
        {progress}
        failed={fail}
      />
    {/if}
    {#if !inScene}
      <svg
        class="floor"
        width="100%"
        height="100%"
        role="img"
        bind:this={svg}
        aria-label={(fr ? 'Déplacements · ' : 'Movements · ') +
          deckName(deck, fr) +
          ' · ' +
          current.title}
        onpointerdown={press}
        onpointermove={pan}
        onlostpointercapture={(e) => gestures.delete(e.pointerId)}
        onwheel={wheel}
        ondblclick={(e) => zoom(1.7, offset(e))}
      >
        <g transform={'translate(' + dx + ' ' + dy + ') scale(' + k + ') ' + map.matrix}>
          <Floor {plan} lift={map.lift} shape={current.shape} accent={color(current.id)} {detail} />
          {#if detail}
            {#each plan.rooms as room (room.number)}
              <text
                class="room-number"
                x={room.x}
                y={room.y + (+room.number % 2 ? -13 : 13)}
                text-anchor="middle"
                font-size="3.3">{room.number}</text
              >
            {/each}
          {/if}
          <g fill="none" stroke-linecap="round" stroke-linejoin="round">
            {#each legs as leg, i (i)}
              {@const d = routePath(leg.via)}
              <path {d} stroke="#020f19" stroke-width={8 / k} opacity=".83" />
              {#each leg.ids as id, j (id)}
                <path
                  class="mv-leg"
                  {d}
                  stroke={color(id)}
                  stroke-width={4.5 / k}
                  opacity={leg.stop === current ? 1 : 0.72}
                  stroke-dasharray={leg.ids.length > 1
                    ? 12 / k + ' ' + (12 * (leg.ids.length - 1)) / k
                    : undefined}
                  stroke-dashoffset={(-12 * j) / k}
                />
              {/each}
            {/each}
            {#if tracking}
              <path
                d={routePath(leg.next!.via)}
                stroke={color(current.id)}
                stroke-width={5 / k}
                opacity=".7"
              />
            {:else if legs.at(-1)?.stop === current && current.via.length}
              {#key current}
                <path
                  class="mv-travel"
                  d={routePath(current.via)}
                  stroke="#fff9de"
                  stroke-width={2.2 / k}
                  pathLength="100"
                  stroke-dasharray="3 97"
                />
              {/key}
            {/if}
          </g>
        </g>
      </svg>
    {/if}
    {#each pins as { stop, faces }, i (stop.id + '-' + stop.order)}
      {@const active = stop === current}
      {@const p = marker(stop, i)}
      {@const close = inScene && orbit.mode === 'stop'}
      {@const label = stop.name + ' · ' + stop.title + ' · Ch. ' + stop.chapter}
      {#if p?.visible && p.x > 0 && p.x < w && p.y > 0 && p.y < h}
        <button
          class="mark"
          class:active
          class:subject={active && close}
          class:uncertain={stop.probable}
          style:left={p.x + 'px'}
          style:top={p.y + 'px'}
          style:--ink-color={color(stop.id)}
          title={label}
          aria-label={label}
          aria-current={active ? 'step' : undefined}
          onclick={() => select(stop)}
        >
          <span class="anchor"></span>
          {#if faces.length && (!close || !active || faces.length > 1)}
            <span class="medals">
              {#each faces as person (person.id)}
                <span class="medal" style:--ink-color={color(person.id)}
                  ><Face {person} size={faces.length > 1 ? 30 : active ? 43 : 32} /></span
                >
              {/each}
            </span>
          {/if}
          {#if (active && !tracking) || (!active && !close && k >= 1.1 && pins.length <= 6 && w >= 520)}
            <span
              class="pin-name"
              style:--offset={Math.max(
                -60,
                Math.min(60, p.x < 78 ? 78 - p.x : Math.min(0, w - (w <= 760 ? 105 : 124) - p.x)),
              ) + 'px'}>{stop.title}</span
            >
          {/if}
        </button>
      {/if}
    {/each}
    <div class="deck-tag">
      <ShipIcon name="ship" /><span
        >{fr ? 'Déplacements' : 'Movements'}<ControlIcon name="more" /></span
      >{deckName(deck, fr)}
    </div>
    {#if tracking || (playing && leg.next)}
      <div class="mv-destination">
        {#if tracking}<ShipIcon name="route" />{leg.next!.title}
          <b>{Math.ceil(leg.length - travelDistance(leg, progress))} m</b>
        {:else}{fr ? 'Transition sans trajet connu' : 'No recorded path'}{/if}
      </div>
    {/if}
    <div class="map-options">
      <button
        onclick={tilt}
        disabled={unavailable}
        title={unavailable ? (fr ? 'WebGL 2 indisponible' : 'WebGL 2 unavailable') : undefined}
        aria-label={want3d
          ? fr
            ? 'Afficher le plan 2D'
            : 'Show 2D map'
          : fr
            ? 'Afficher la vue 3D'
            : 'Show 3D view'}
        ><ShipIcon name={want3d ? 'guide' : 'object'} />{want3d ? '2D' : '3D'}</button
      >
      <button
        onclick={() => {
          detail = !detail
          orbit = { ...orbit, detail }
        }}
        aria-pressed={detail}
        aria-label={fr ? 'Détails du plan' : 'Floor details'}
        title={fr ? 'Détails du plan' : 'Floor details'}><ShipIcon name="layers" /></button
      >
      <button
        onclick={inspect}
        aria-label={fr ? 'Passages dans ce lieu' : 'Visits to this place'}
        title={fr ? 'Passages dans ce lieu' : 'Visits to this place'}
        ><ShipIcon name="character" /><span>{fr ? 'Passages' : 'Visits'}</span></button
      >
    </div>
    <div class="chart-tools">
      <div class="compass">
        <button
          onclick={() => turn(0)}
          aria-label={fr ? 'Redresser le plan' : 'Reset bearing'}
          title={fr ? 'Redresser le plan' : 'Reset bearing'}
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 30 30"
            aria-hidden="true"
            style:transform={'rotate(' + (inScene ? picture!.azimuth : yaw) + 'deg)'}
          >
            <path d="M15 1 8 15 15 13 22 15Z" fill="#ee8664" /><path
              d="M15 29 8 15 15 13 22 15Z"
              fill="#e1efee"
            />
          </svg>
        </button>
        <div>
          <button onclick={() => turn(-15)} aria-label={fr ? 'Tourner à gauche' : 'Turn left'}
            ><ControlIcon name="back" /></button
          >
          <button onclick={() => turn(15)} aria-label={fr ? 'Tourner à droite' : 'Turn right'}
            ><ControlIcon name="more" /></button
          >
        </div>
      </div>
      <div>
        <button
          onclick={() => zoom(1.45)}
          aria-label={fr ? 'Zoom avant' : 'Zoom in'}
          disabled={inScene ? orbit.zoom >= 2.2 : k >= 16}><ControlIcon name="plus" /></button
        >
        <button
          onclick={() => zoom(1 / 1.45)}
          aria-label={fr ? 'Zoom arrière' : 'Zoom out'}
          disabled={inScene ? orbit.zoom <= 0.16 : k <= 0.18}><ControlIcon name="minus" /></button
        >
      </div>
      <div>
        <button
          onclick={() => focus(framing === 'stop' ? 'route' : 'stop')}
          aria-pressed={framing === 'stop'}
          title={fr ? 'Suivre le passager' : 'Follow passenger'}
          aria-label={fr ? 'Suivre le passager' : 'Follow passenger'}
          ><ControlIcon name="target" /></button
        >
        <button
          onclick={() => focus(framing === 'deck' ? 'route' : 'deck')}
          aria-pressed={framing === 'deck'}
          title={fr ? 'Voir tout le pont' : 'View entire deck'}
          aria-label={fr ? 'Voir tout le pont' : 'View entire deck'}
          ><ShipIcon name="ship" /></button
        >
        <button
          onclick={() => focus('route')}
          title={fr ? 'Recadrer le trajet' : 'Fit route'}
          aria-label={fr ? 'Recadrer le trajet' : 'Fit route'}><ControlIcon name="fit" /></button
        >
      </div>
    </div>
    {#if inScene}
      <button
        class="mv-follow-camera"
        aria-pressed={framing === 'stop'}
        onclick={() => focus(framing === 'stop' ? 'route' : 'stop')}
      >
        <ControlIcon name="target" />{framing === 'stop'
          ? fr
            ? 'Suivi 3D'
            : '3D follow'
          : fr
            ? 'Suivre'
            : 'Follow'}
      </button>
    {:else if loading}<div class="mv-follow-camera" role="status">
        {fr ? 'Chargement 3D…' : 'Loading 3D…'}
      </div>
    {:else if unavailable}<div class="mv-follow-camera" role="status">
        {fr ? '3D indisponible' : '3D unavailable'}
      </div>
    {:else}
      <div class="ruler" style:width={(scale * k) / 0.35 + 'px'}>≈ {scale} m</div>
    {/if}
    <button class="legend" onclick={explanation}>
      {#if legs.length || tracking}<i></i>{fr ? 'Trajet reconstitué' : 'Reconstructed route'}
      {:else}{fr ? 'Lieux observés' : 'Reported locations'}{/if}
      <b>i</b>
    </button>
  {:else}
    <div class="no-pin">
      <ShipIcon name="place" />{fr
        ? 'Position non précisée sur le plan'
        : 'No precise map position'}
    </div>
  {/if}
</div>
