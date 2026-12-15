<script lang="ts">
  import { SvelteMap, SvelteSet } from 'svelte/reactivity'
  import { onMount, untrack } from 'svelte'
  import { PerspectiveCamera, Scene, WebGLRenderer } from 'three'
  import {
    cities,
    cityDistrict,
    cityLandmarks,
    enterCityBuilding,
    exitCityBuilding,
    interactionRange,
    type CityDestination,
    type CityPose,
  } from './cityMap'
  import { buildInterior } from './cityInterior'
  import { cityBuildings, type CityBuilding } from './cityPlaces'
  import { buildCity, cityWalkable, type Footprint } from './cityScenery'

  let {
    initial,
    swordOwned,
    onMove,
    onVisit,
    onLeave,
  }: {
    initial: CityPose
    swordOwned: boolean
    onMove: (pose: CityPose, immediate?: boolean) => void
    onVisit: (destination: CityDestination) => void
    onLeave: () => void
  } = $props()

  const movement = {
    KeyW: 'forward',
    KeyZ: 'forward',
    ArrowUp: 'forward',
    KeyS: 'backward',
    ArrowDown: 'backward',
    KeyA: 'left',
    KeyQ: 'left',
    KeyD: 'right',
    ArrowLeft: 'turnLeft',
    ArrowRight: 'turnRight',
  } as const
  type Move = (typeof movement)[keyof typeof movement]
  const controls: { move: Move; icon: string; label: string }[] = [
    { move: 'turnLeft', icon: '↶', label: 'Tourner à gauche' },
    { move: 'forward', icon: '↑', label: 'Avancer en ville' },
    { move: 'turnRight', icon: '↷', label: 'Tourner à droite' },
    { move: 'left', icon: '←', label: 'Se déplacer à gauche' },
    { move: 'backward', icon: '↓', label: 'Reculer en ville' },
    { move: 'right', icon: '→', label: 'Se déplacer à droite' },
  ]
  const pressed = new SvelteMap<string, Move>()
  const shifts = new SvelteSet<string>()
  let obstacles: Footprint[] = []
  let canvas: HTMLCanvasElement
  let pose = $state.raw(untrack(() => initial))
  let running = $state(false)
  let fallback = $state(false)
  let drag: { pointer: number; x: number } | null = null
  let lastSent = untrack(() => pose)
  let lastReport = 0
  let inspected = $state(false)
  let room: CityBuilding | null = $derived(pose.room ? cityBuildings[pose.room] : null)
  let landmarks = $derived(room ? [] : cityLandmarks(pose))
  let atStation = $derived(room && pose.z < -5 && Math.abs(pose.x) < 4)
  let atDoor = $derived(room && pose.z > 8 && Math.abs(pose.x) < 4)
  let interaction = $derived(
    landmarks.find(
      (marker) =>
        (marker.destination || marker.building) &&
        marker.distance <= (marker.building ? 10 : interactionRange) &&
        (marker.destination !== 'trail' || swordOwned),
    ),
  )

  function report(immediate = false) {
    if (pose === lastSent && !immediate) return
    lastSent = pose
    lastReport = performance.now()
    onMove(pose, immediate)
  }

  function hasModifier(event: KeyboardEvent) {
    return event.altKey || event.ctrlKey || event.metaKey
  }

  function keydown(event: KeyboardEvent) {
    if (hasModifier(event)) return
    if (
      event.target instanceof Element &&
      event.target.closest('input, select, textarea, [contenteditable]')
    )
      return
    if (event.code === 'KeyE' && !event.repeat) {
      activate()
      return
    }
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') shifts.add(event.code)
    const move = movement[event.code as keyof typeof movement]
    if (!move) return
    event.preventDefault()
    pressed.set(event.code, move)
  }

  function release(key: string) {
    shifts.delete(key)
    if (pressed.delete(key)) report()
  }

  function stop() {
    pressed.clear()
    shifts.clear()
    drag = null
    report()
  }

  function step(seconds: number) {
    if (!pressed.size) return
    const active = new Set(pressed.values())
    const axis = (plus: Move, minus: Move) => Number(active.has(plus)) - Number(active.has(minus))
    const yaw = (pose.yaw + axis('turnRight', 'turnLeft') * seconds * 1.8) % (2 * Math.PI)
    const forward = axis('forward', 'backward')
    const sideways = axis('right', 'left')
    const stride =
      (seconds * (running || shifts.size ? 14 : 5)) / Math.max(1, Math.hypot(forward, sideways))
    const x = pose.x + (Math.sin(yaw) * forward + Math.cos(yaw) * sideways) * stride
    const z = pose.z + (-Math.cos(yaw) * forward + Math.sin(yaw) * sideways) * stride
    const side = { ...pose, x, yaw }
    const next = cityWalkable(side, obstacles) ? side : { ...pose, yaw }
    const ahead = { ...next, z }
    const position = cityWalkable(ahead, obstacles) ? ahead : next
    if (position.x !== pose.x || position.z !== pose.z || yaw !== pose.yaw) pose = position
  }

  function switchArea(next: CityPose) {
    stop()
    inspected = false
    pose = next
    report(true)
  }

  function activate() {
    if (pose.room && atDoor) switchArea(exitCityBuilding(pose.room))
    else if (atStation && room?.destination) onVisit(room.destination)
    else if (atStation) inspected = !inspected
    else activateOutside()
  }

  function activateOutside() {
    if (interaction?.building) switchArea(enterCityBuilding(interaction.building))
    else if (interaction?.destination) onVisit(interaction.destination)
  }

  function makeCityScene() {
    const scene = new Scene()
    const model: ReturnType<typeof buildCity> & { setStationActive?: (active: boolean) => void } =
      pose.room ? buildInterior(scene, pose.room) : buildCity(scene, pose.city)
    obstacles = model.obstacles
    return { scene, model, room: pose.room }
  }

  onMount(() => {
    let area = makeCityScene()
    const camera = new PerspectiveCamera(66, 1, 0.1, 1100)
    let renderer: WebGLRenderer | undefined
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    } catch {
      fallback = true
    }

    const observer = new ResizeObserver(() => {
      const width = Math.max(1, canvas.clientWidth)
      const height = Math.max(1, canvas.clientHeight)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer?.setSize(width, height, false)
    })
    observer.observe(canvas)

    let frame = 0
    let previous = performance.now()
    const draw = (time: number) => {
      if (area.room !== pose.room) {
        area.model.dispose()
        area = makeCityScene()
      }
      step(Math.min(0.05, (time - previous) / 1000))
      previous = time
      if (time - lastReport >= 150) report()
      area.model.setStationActive?.(inspected)
      camera.position.set(pose.x, 1.7, pose.z)
      camera.lookAt(pose.x + Math.sin(pose.yaw) * 10, 1.45, pose.z - Math.cos(pose.yaw) * 10)
      renderer?.render(area.scene, camera)
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => {
      report()
      cancelAnimationFrame(frame)
      observer.disconnect()
      area.model.dispose()
      renderer?.dispose()
    }
  })

  function grab(event: PointerEvent) {
    canvas.setPointerCapture(event.pointerId)
    drag = { pointer: event.pointerId, x: event.clientX }
  }

  function turn(event: PointerEvent) {
    if (drag?.pointer !== event.pointerId) return
    pose = { ...pose, yaw: (pose.yaw + (event.clientX - drag.x) * 0.006) % (2 * Math.PI) }
    drag.x = event.clientX
  }

  function hold(event: PointerEvent, move: Move) {
    if (event.currentTarget instanceof Element)
      event.currentTarget.setPointerCapture(event.pointerId)
    pressed.set(String(event.pointerId), move)
    step(0.08)
  }

  function direction(x: number, z: number) {
    const angle = Math.atan2(x - pose.x, pose.z - z) - pose.yaw
    const index = ((Math.round(angle / (Math.PI / 4)) % 8) + 8) % 8
    return ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][index]
  }
</script>

<svelte:window
  onkeydown={keydown}
  onkeyup={(event) => release(event.code)}
  onblur={stop}
  onpagehide={() => report(true)}
/>

<section class="city-view" aria-label="Exploration de {cities[pose.city].name}">
  <canvas
    bind:this={canvas}
    aria-label="Vue en première personne"
    onpointerdown={grab}
    onpointermove={turn}
    onpointerup={stop}
    onpointercancel={stop}
  ></canvas>

  <div class="city-readout">
    <h2>{room ? room.name : cities[pose.city].name}</h2>
    <p>{room ? 'À l’intérieur' : cityDistrict(pose)}</p>
    {#if fallback}<p>Vue 3D indisponible. Les commandes et les repères restent utilisables.</p>{/if}
    {#if room}
      <p>{inspected ? room.description : 'Le retour à la rue se fait par la porte d’entrée.'}</p>
    {:else}
      <details open data-island-scroll>
        <summary>Repères</summary>
        <ul>
          {#each landmarks as marker (marker.name)}
            <li>{direction(marker.x, marker.z)} {marker.name} · {Math.round(marker.distance)} m</li>
          {/each}
        </ul>
      </details>
    {/if}
  </div>

  {#if atDoor}
    <button class="island-primary city-interaction" onclick={activate}>Sortir dans la rue</button>
  {:else if atStation && room}
    <button class="island-primary city-interaction" onclick={activate}>
      {pose.room === 'lanternWorkshop'
        ? inspected
          ? 'Éteindre les lanternes'
          : 'Allumer les lanternes'
        : room.station}
    </button>
  {:else if interaction}
    <button class="island-primary city-interaction" onclick={activate}>
      {interaction.building ? 'Entrer · ' : ''}{interaction.name}
    </button>
  {/if}

  <div class="city-controls" role="group" aria-label="Déplacements en ville">
    <div class="city-keys">
      {#each controls as { move, icon, label } (move)}
        <button
          class="island-quiet"
          aria-label={label}
          onpointerdown={(event) => hold(event, move)}
          onlostpointercapture={(event) => release(String(event.pointerId))}
          onclick={(event) => {
            if (event.detail !== 0) return
            pressed.set('button', move)
            step(0.4)
            release('button')
          }}>{icon}</button
        >
      {/each}
    </div>
    <button class="island-quiet" aria-pressed={running} onclick={() => (running = !running)}
      >Courir</button
    >
    <p>Flèches pour avancer et tourner · Q/D de côté · Maj pour courir · E pour interagir</p>
    <button class="island-quiet" onclick={onLeave}>Quitter l’exploration</button>
  </div>
</section>

<style>
  .city-view {
    position: relative;
    isolation: isolate;
    min-height: max(34rem, 76svh);
    overflow: hidden;
    border: 1px solid #ffffff36;
    border-radius: 0.85rem;
    background: #646451;
  }
  canvas {
    position: absolute;
    inset: 0;
    z-index: -1;
    display: block;
    width: 100%;
    height: 100%;
    touch-action: none;
    cursor: grab;
  }
  canvas:active {
    cursor: grabbing;
  }
  .city-readout,
  .city-controls {
    position: absolute;
    z-index: 1;
    padding: 0.65rem 0.8rem;
    background: #211e28ea;
    border: 1px solid #fff4d252;
    border-radius: 0.5rem;
  }
  .city-readout {
    top: 0.7rem;
    left: 0.7rem;
    max-width: min(25rem, calc(100% - 1.4rem));
  }
  .city-readout ul {
    margin: 0.45rem 0 0;
    padding: 0;
    list-style: none;
    font-variant-numeric: tabular-nums;
    font-size: 0.85rem;
  }
  .city-controls {
    right: 0.7rem;
    bottom: 0.7rem;
    max-width: min(15rem, 60%);
  }
  .city-controls p {
    font-size: 0.8rem;
  }
  .city-keys {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.25rem;
  }
  .city-keys button {
    min-height: 2.45rem;
    padding: 0.15rem 0.4rem;
    touch-action: none;
  }
  .city-interaction {
    position: absolute;
    bottom: 0.7rem;
    left: 0.7rem;
    max-width: 38%;
  }
  @media (max-width: 38rem) {
    .city-view {
      min-height: max(32rem, 74svh);
    }
    .city-controls p {
      display: none;
    }
  }
</style>
