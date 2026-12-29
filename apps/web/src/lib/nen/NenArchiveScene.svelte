<script lang="ts">
  import { onMount } from 'svelte'
  import { SvelteMap } from 'svelte/reactivity'
  import { canonicalModel, disposeModel, views, type ArchiveModel } from './archive-figure'
  import { lightModel } from './archive-light'
  import { createSurface, fittedSize } from './archive-renderer'
  import { reflection } from './archive-reflection'
  import { updateTechniqueAnimation } from './NenTechniqueAnimation'
  import type { NenArchiveKind } from './archive'
  import { attachArchiveCanvas } from './archive-canvas'

  export let kind: NenArchiveKind
  export let techniqueSignal = 0
  export let crySignal = 0
  export let label: string
  export let loadingLabel: string
  export let studio = false
  export let spin = false
  export let zoom = 1

  let host: HTMLButtonElement
  let surface: HTMLCanvasElement
  let model: ArchiveModel | undefined
  let renderer: ReturnType<typeof createSurface>
  let lake: ReturnType<typeof reflection>
  let night: { value: number }
  let mounted = false
  let visible = true
  let reduced = false
  let frame = 0
  let previous = 0
  let dirty = true
  let start = -Infinity
  let call = -Infinity
  let lastTechnique = techniqueSignal
  let lastCry = crySignal
  let rx = 0,
    ry = 0
  let drift = true
  const contacts = new SvelteMap<number, { x: number; y: number }>()
  let pinch = 0
  const duration = 3600

  function request() {
    if (mounted && visible && !document.hidden && !frame) frame = requestAnimationFrame(draw)
  }
  function update() {
    dirty = true
    request()
  }
  export function focusModel() {
    host.focus({ preventScroll: true })
  }
  export function reset() {
    ;[rx, ry] = views[kind]
    spin = false
    zoom = 1
    drift = !reduced
    update()
  }
  export function magnify(factor: number) {
    zoom = Math.min(2.4, Math.max(0.56, zoom * factor))
    update()
  }
  export function rotate() {
    spin = !spin
    drift = false
    update()
  }
  function change(next: NenArchiveKind) {
    if (model) disposeModel(model)
    model = canonicalModel(next)
    night = lightModel(model, studio)
    start = call = -Infinity
    reset()
  }
  function turn(x: number, y: number) {
    spin = false
    drift = false
    rx = Math.max(-1.35, Math.min(1.35, rx + y))
    ry += x
    update()
  }
  function distance() {
    const [a, b] = Array.from(contacts.values())
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  function pointerDown(event: PointerEvent) {
    host.setPointerCapture(event.pointerId)
    contacts.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (contacts.size === 2) pinch = distance()
  }
  function pointerMove(event: PointerEvent) {
    const before = contacts.get(event.pointerId)
    if (!before) return
    contacts.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (contacts.size === 2) {
      const after = distance()
      if (pinch > 0) magnify(after / pinch)
      pinch = after
    } else if (contacts.size === 1)
      turn((event.clientX - before.x) * 0.012, (event.clientY - before.y) * 0.009)
  }
  function pointerUp(event: PointerEvent) {
    contacts.delete(event.pointerId)
  }
  function keyboard(event: KeyboardEvent) {
    switch (event.key) {
      case 'ArrowLeft':
        turn(-0.23, 0)
        break
      case 'ArrowRight':
        turn(0.23, 0)
        break
      case 'ArrowUp':
        turn(0, -0.15)
        break
      case 'ArrowDown':
        turn(0, 0.15)
        break
      case '+':
      case '=':
        magnify(1.2)
        break
      case '-':
        magnify(1 / 1.2)
        break
      case 'Home':
        reset()
        break
      default:
        return
    }
    event.preventDefault()
  }

  function animateBook(specimen: ArchiveModel['specimen'], time: number, active: boolean) {
    for (const name of ['book-leaf-left', 'book-leaf-right']) {
      const leaf = specimen.getObjectByName(name)
      if (!leaf) continue
      const direction = name.endsWith('left') ? -1 : 1
      const spread = active ? direction * (0.16 + Math.sin(time * 0.016) * 0.07) : 0
      leaf.rotation.z += (Number(leaf.userData.restZ ?? 0) + spread - leaf.rotation.z) * 0.1
    }
  }
  function animateDetails(time: number, active: boolean, progress: number) {
    if (!model) return
    const { specimen, techniqueRig, tourMaterials } = model
    if (kind === 'skill-book') animateBook(specimen, time, active)
    if (kind === 'black-voice') {
      const antenna = specimen.getObjectByName('phone-antenna')
      if (antenna) antenna.rotation.z = active ? Math.sin(time * 0.035) * 0.16 : 0
    }
    updateTechniqueAnimation(techniqueRig, progress, { time, active })
    for (const material of tourMaterials) {
      const base = Number(material.userData.baseOpacity ?? 1)
      material.opacity = active ? Math.min(1, base + 0.12 + Math.sin(time * 0.02) * 0.08) : base
    }
  }
  function renderFrame(subject: ArchiveModel, time: number, dt: number) {
    const w = host.clientWidth,
      h = host.clientHeight
    const active = time < start + duration
    const crying = time < call + 720
    const ratio = renderer.accelerated
      ? Math.min(window.devicePixelRatio || 1, 2)
      : Math.min(1, 460 / w, 460 / h)
    previous = time
    if (spin && !contacts.size) ry += Math.min(dt, 50) * 0.00049
    const yaw = ry + (drift && !contacts.size ? 0.092 * Math.sin(time * 0.00065) : 0)
    const progress = active ? (time - start) / duration : 1
    const pulse =
      (active ? 1 + Math.sin(time * 0.018) * 0.025 : 1) *
      (crying ? 1 + Math.sin(time * 0.045) * 0.035 : 1)
    animateDetails(time, active, progress)
    const width = Math.round(w * ratio),
      height = Math.round(h * ratio)
    const size =
      fittedSize(subject, width, height) * zoom * pulse * (1 - 0.12 * Math.sin(progress * Math.PI))
    renderer.draw(subject, { width, height, size, rx, ry: yaw })
    lake(time, studio)
    dirty = false
  }
  function isMoving(time: number) {
    return drift || spin || time < Math.max(start + duration + 400, call + 840)
  }
  function draw(time: number) {
    frame = 0
    if (!mounted || !visible || document.hidden || !model) return
    if (!(host.clientWidth * host.clientHeight)) return
    const dt = time - previous
    const interval = renderer.accelerated ? 29 : 78
    if (dirty || dt >= interval) renderFrame(model, time, dt)
    if (isMoving(time)) request()
  }

  $: if (mounted && kind !== model?.kind) change(kind)
  $: if (mounted && night) {
    night.value = studio ? 0 : 1
    update()
  }
  $: if (mounted && techniqueSignal !== lastTechnique) {
    lastTechnique = techniqueSignal
    start = performance.now()
    update()
  }
  $: if (mounted && crySignal !== lastCry) {
    lastCry = crySignal
    call = performance.now()
    update()
  }

  function mountCanvas(node: HTMLSpanElement) {
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    attachArchiveCanvas(node, canvas)
    renderer = createSurface(canvas)
    lake = reflection(surface, canvas)
    return {
      destroy() {
        renderer.dispose()
        canvas.remove()
      },
    }
  }
  onMount(() => {
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    mounted = true
    const resize = new ResizeObserver(update)
    resize.observe(host)
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) update()
    })
    intersection.observe(host)
    document.addEventListener('visibilitychange', update)
    return () => {
      mounted = false
      cancelAnimationFrame(frame)
      resize.disconnect()
      intersection.disconnect()
      document.removeEventListener('visibilitychange', update)
      if (model) disposeModel(model)
    }
  })
</script>

<canvas aria-hidden="true" id="nd-surface" bind:this={surface}></canvas>
<button
  bind:this={host}
  type="button"
  class="scene viewer nd-orbit"
  aria-label={label}
  onpointerdown={pointerDown}
  onpointermove={pointerMove}
  onpointerup={pointerUp}
  onpointercancel={pointerUp}
  onlostpointercapture={pointerUp}
  onkeydown={keyboard}
>
  <span use:mountCanvas class="canvas-host"></span>
  {#if !model}<span class="model-loading" aria-hidden="true">{loadingLabel}</span>{/if}
</button>

<style>
  .canvas-host {
    position: absolute;
    inset: 0;
    display: block;
  }
  .model-loading {
    color: inherit;
    font-size: 14px;
  }
</style>
