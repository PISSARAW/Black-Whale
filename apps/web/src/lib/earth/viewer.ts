import { pixelRatio } from './budget'
import { overlay, type Overlay } from './journey/overlay'
import { nature, type LayerMode } from './nature/client'
import { camera, grid, radius } from './sphere'
import { controls, normalize } from './input'
import { flight } from './motion'
import { zones } from './zones'
import { outline } from './paths'
import { layout, drawLabels, selectLabel, type Label } from './labels'
import type { Atlas, Pose, Pin, XY, Size, Band } from './types'
const palette: Record<Band, string> = {
  land: '#508f82',
  isle: '#80b9a2',
  ocean: '#0d3446',
  member: '#af9061',
  nation: '#39776b',
}
function disk(ctx: CanvasRenderingContext2D, s: Size, r: number) {
  const x = s.width / 2,
    y = s.height / 2
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.strokeStyle = '#6fb2ba'
  ctx.shadowColor = '#468f9e'
  ctx.shadowBlur = 22
  ctx.stroke()
  ctx.shadowBlur = 0
  ctx.clip()
}
function sea(
  ctx: CanvasRenderingContext2D,
  size: Size,
  view: { pose: Pose; outer: boolean; r: number },
) {
  const { width: w, height: h } = size
  const { r, pose, outer } = view
  if (!pose.flat) disk(ctx, size, r)
  const g = ctx.createRadialGradient(w / 2 - r * 0.24, h / 2 - r * 0.34, 0, w / 2, h / 2, r * 1.12)
  g.addColorStop(0, outer ? '#557361' : '#165269')
  g.addColorStop(1, outer ? '#1e3934' : '#0a202e')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}
function shade(ctx: CanvasRenderingContext2D, size: Size, r: number) {
  const x = size.width / 2,
    y = size.height / 2
  const g = ctx.createRadialGradient(x, y, r * 0.54, x, y, r)
  g.addColorStop(0, 'rgba(4,11,14,0)')
  g.addColorStop(0.95, 'rgba(4,11,14,.46)')
  g.addColorStop(1, 'rgba(125,201,206,.3)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size.width, size.height)
}
type Events = { unavailable: () => void; pick: (p: Pin | null) => void; state: (p: Pose) => void }
export function attach(el: HTMLCanvasElement, atlas: Atlas, events: Events) {
  if (
    typeof Path2D === 'undefined' ||
    typeof CanvasRenderingContext2D.prototype.roundRect !== 'function'
  )
    throw Error('Static atlas required')
  const context = el.getContext('2d')
  if (!context) throw Error('Canvas unavailable')
  const ctx = context
  const center = (flat = false, zoom = atlas.home): Pose => ({ x: 0.5, y: 0.5, zoom, flat })
  let pose = center(false, 1),
    chosen: Pin | null = null
  let size: Size = { width: 1, height: 1 }
  let labels: Label[] = [],
    targets: { path: Path2D; pin: Pin }[] = []
  const visible = zones(atlas)
  let raf = 0
  let layer: Overlay | undefined
  const world = nature(
    atlas,
    () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(paint)
    },
    events.unavailable,
  )
  function paintRegion(path: Path2D, patch: Atlas['patches'][number]) {
    const active = chosen?.id === patch.id && patch.band !== 'ocean'
    if (!world.image || active) {
      ctx.fillStyle = active ? (world.image ? '#ffcd6044' : '#b99654') : palette[patch.band]
      ctx.fill(path)
    }
    const border = ['nation', 'member'].includes(patch.band)
    ctx.strokeStyle = border ? '#ead6a4bb' : world.image ? '#b3e1d04d' : '#93c4b1'
    ctx.lineWidth = active ? 1.6 : 0.85
    ctx.stroke(path)
  }
  function drawZones(r: number, project: ReturnType<typeof camera>) {
    targets = []
    for (const patch of visible(pose, size, project)) {
      const path = outline(patch.ring, project, { ...size, radius: r })
      if (!path) continue
      const pin = atlas.pins.find((p) => p.id === patch.id)
      if (pin && patch.band !== 'ocean') targets.push({ path, pin })
      paintRegion(path, patch)
    }
  }
  function paint() {
    const r = radius(size, pose),
      project = camera(size, pose)
    ctx.clearRect(0, 0, size.width, size.height)
    ctx.save()
    sea(ctx, size, { pose, outer: atlas.outer, r })
    if (world.image) ctx.drawImage(world.image, 0, 0, size.width, size.height)
    drawZones(r, project)
    grid(ctx, project)
    if (!pose.flat) shade(ctx, size, r)
    ctx.restore()
    ctx.font = '600 12px system-ui'
    labels = layout(atlas, {
      size,
      pose,
      project,
      selected: chosen?.id,
      measure: (s) => ctx.measureText(s).width,
    })
    drawLabels(ctx, labels, chosen?.id)
    if (layer) overlay(ctx, layer, { project, pose, atlas })
  }
  function update(p: Pose) {
    pose = p
    world.view(p, size)
    events.state(p)
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(paint)
  }
  const motion = flight(update)
  function resize() {
    size = el.getBoundingClientRect()
    const d = pixelRatio(size.width, size.height, devicePixelRatio)
    el.width = Math.max(1, Math.round(size.width * d))
    el.height = Math.max(1, Math.round(size.height * d))
    ctx.setTransform(d, 0, 0, d, 0, 0)
    update(pose)
  }
  function choose(pin: Pin | null) {
    chosen = pin
    events.pick(pin)
    if (pin) motion.start(pose, { x: pin.at[0], y: pin.at[1], zoom: pin.zoom, flat: pose.flat })
    else update(pose)
  }
  function pick(p: XY) {
    const d = ctx.getTransform().a
    const hit = [...targets].reverse().find((t) => ctx.isPointInPath(t.path, p[0] * d, p[1] * d))
    choose(selectLabel(labels, p) ?? hit?.pin ?? null)
  }
  function home(zoom = atlas.home) {
    choose(null)
    motion.start(pose, center(pose.flat, zoom))
  }
  const observer = new ResizeObserver(resize)
  observer.observe(el)
  const off = controls(el, {
    read: () => pose,
    move: (p) => {
      motion.stop()
      update(p)
    },
    reset: () => home(),
    select: pick,
  })
  resize()
  return {
    show(value?: Overlay) {
      layer = value
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(paint)
    },
    track([x, y]: XY, zoom: number) {
      motion.stop()
      update(normalize({ ...pose, x, y, zoom }))
    },
    layers: (mode: LayerMode) => world.mode(mode),
    choose,
    home,
    zoom: (k: number) => motion.start(pose, { ...pose, zoom: pose.zoom * k }),
    toggle: () => {
      motion.stop()
      update(normalize({ ...pose, flat: !pose.flat }))
    },
    destroy() {
      world.destroy()
      off()
      observer.disconnect()
      motion.stop()
      cancelAnimationFrame(raf)
    },
  }
}
export type Viewer = ReturnType<typeof attach>
