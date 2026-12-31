import { paintTransport, fitTrip, type Overlay as TransportLayer } from './geo/transport/map'
import { frames } from './access/frame'
import { compare, type Comparison } from './community/compare'
import { slate } from './cinema/slate'
import type { Shot } from './cinema/shot'
import { diagram, type Diagram } from './geo/draw'
import type { Frame } from './sync/frame'
import { live } from './life/live'
import { tint } from './styles/surface'
import { political } from './styles/political'
import { paper } from './styles/ink'
import { chart, course } from './styles/expedition'
import { islandRoads } from './island'
import { navigatorZoom } from './zoom'
import { approach, type Approach, smooth } from './urban/approach'
import { inverse } from './nature/render'
import { ruler, distanceKm } from './navigation'
import { surface } from './budget'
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
  ctx.strokeStyle = '#95c6ff'
  ctx.shadowColor = '#377bc9'
  ctx.shadowBlur = 19
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.lineWidth = 1
  ctx.shadowBlur = 10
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
  const sun = ctx.createLinearGradient(x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.7)
  sun.addColorStop(0, '#d6e8ff40')
  sun.addColorStop(0.5, '#5087d21c')
  sun.addColorStop(1, '#010619cd')
  ctx.fillStyle = sun
  ctx.fillRect(0, 0, size.width, size.height)
  const g = ctx.createRadialGradient(x, y, r * 0.54, x, y, r)
  g.addColorStop(0, 'rgba(4,11,14,0)')
  g.addColorStop(0.95, 'rgba(6,23,56,.29)')
  g.addColorStop(1, 'rgba(127,199,255,.68)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size.width, size.height)
}
type Events = {
  proximity: (p: Approach | undefined) => void
  turn: (delta: XY) => void
  target?: (at: XY, tap: boolean) => void
  distance: (n: number | null) => void
  unavailable: () => void
  pick: (p: Pin | null) => void
  state: (p: Pose) => void
}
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
  let style: LayerMode = 'clouds'
  const colors = political(atlas.patches)
  const crossing = course(atlas)
  function fill(p: Atlas['patches'][number]) {
    if (style === 'manga') return paper(ctx, p.band)
    if (style === 'political') return colors.get(p.id) ?? palette[p.band]
    return palette[p.band]
  }
  const roads = islandRoads(atlas)
  const visible = zones(atlas)
  const approachCity = approach(atlas)
  let local = false
  let measuring = false
  let comparison: Comparison | undefined
  let transit: TransportLayer | undefined
  let sketch: Diagram | undefined
  let shot: Shot | undefined
  let restore: Pose | undefined
  let points: XY[] = []
  const queue = frames(paint)
  let layer: Overlay | undefined
  let synced: Frame | undefined
  const world = nature(
    atlas,
    () => {
      queue.refresh()
    },
    events.unavailable,
  )
  const simulation = live(atlas, () => {
    queue.refresh()
  })
  function borderColor(patch: Atlas['patches'][number]) {
    const border = ['nation', 'member'].includes(patch.band)
    ctx.strokeStyle = border ? '#ead6a4bb' : world.image ? '#b3e1d04d' : '#93c4b1'
    if (style === 'manga') ctx.strokeStyle = '#1a1b20'
    return border
  }
  function background(r: number, project: ReturnType<typeof camera>) {
    ctx.clearRect(0, 0, size.width, size.height)
    ctx.save()
    sea(ctx, size, { pose, outer: atlas.outer, r })
    if (style === 'manga') {
      ctx.fillStyle = '#41444a'
      ctx.fillRect(0, 0, size.width, size.height)
    }
    world.draw(ctx, pose, size)
    if (world.image) tint(ctx, size, style)
    drawZones(r, project)
    roads(ctx, project, pose.zoom)
  }
  function expedition(project: ReturnType<typeof camera>) {
    if (style === 'expedition' && !layer?.route && !synced && !shot) chart(ctx, project, crossing)
  }
  function drawNames(project: ReturnType<typeof camera>, city?: Approach) {
    ctx.font = '500 13px system-ui'
    labels = layout(atlas, {
      size,
      pose,
      project,
      selected: chosen?.id,
      measure: (s) => ctx.measureText(s).width,
    })
    ctx.globalAlpha = city ? 1 - smooth(23, 30, city.zoom) : 1
    if (!shot || shot.labels) drawLabels(ctx, labels, shot ? undefined : chosen?.id)
    ctx.globalAlpha = 1
  }
  function tools(project: ReturnType<typeof camera>) {
    if (shot) return
    ruler(ctx, points, project)
    if (comparison) compare(ctx, project, comparison)
    if (transit && !synced && !measuring && !sketch && !layer) paintTransport(ctx, project, transit)
    if (sketch) diagram(ctx, project, sketch)
  }
  function journeyLayer(project: ReturnType<typeof camera>) {
    const active = shot
      ? shot.journeys
        ? (shot.overlay ?? layer)
        : undefined
      : synced
        ? synced.overlay
        : layer
    if (active) overlay(ctx, active, { project, pose, atlas })
    if (shot?.coordinates) slate(ctx, size, pose)
  }
  function worldLayers(project: ReturnType<typeof camera>) {
    if (style !== 'manga' && style !== 'political') simulation.paint(ctx, project, { pose, size })
    if ((!world.image && style !== 'manga') || style === 'expedition') grid(ctx, project)
  }
  function measurePoint(p: XY) {
    const at = inverse(size, pose)(p[0], p[1])
    if (!at) return
    points = points.length === 1 ? [...points, at] : [at]
    events.distance(points.length === 2 ? distanceKm(points[0]!, at, atlas.outer) : null)
    paint()
  }
  function paintRegion(path: Path2D, patch: Atlas['patches'][number]) {
    const active = !shot && chosen?.id === patch.id && patch.band !== 'ocean'
    if (!world.image || active) {
      ctx.fillStyle = active ? (world.image ? '#ffcd6044' : '#b99654') : fill(patch)
      ctx.fill(path)
    }
    const border = borderColor(patch)
    ctx.lineWidth = active ? 1.6 : 0.85
    ctx.setLineDash(border ? [5, 3] : [])
    ctx.stroke(path)
    ctx.setLineDash([])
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
  function insideCity(city?: Approach) {
    local =
      !!city &&
      city.zoom >= 40 &&
      Math.hypot(city.dx, city.dy) < Math.min(size.width, size.height) * 0.06
    events.proximity(city)
    return local && city!.zoom > 53 && Math.hypot(city!.dx, city!.dy) < 1
  }
  function paint() {
    const r = radius(size, pose),
      project = camera(size, pose)
    const city =
      shot || measuring || sketch?.pick ? undefined : approachCity(project, { pose, size, chosen })
    if (insideCity(city)) return
    background(r, project)
    worldLayers(project)
    expedition(project)
    if (!pose.flat && style !== 'manga') shade(ctx, size, r)
    ctx.restore()
    drawNames(project, city)
    tools(project)
    journeyLayer(project)
  }
  function update(p: Pose) {
    pose = { ...p, outer: atlas.outer }
    world.view(pose, size)
    events.state(pose)
    queue.refresh()
  }
  const motion = flight(update)
  const travel = navigatorZoom(atlas, () => ({ pose, size, measuring, chosen }), update)
  function zoom(change: { factor: number; at?: XY }) {
    motion.stop()
    if (local && change.at && change.factor > 1) events.target?.(change.at, false)
    travel.zoom(change)
  }
  function resize() {
    const rect = el.getBoundingClientRect()
    const target = surface(rect, devicePixelRatio)
    if (!target) return
    const d = target.scale
    if (
      size.width === rect.width &&
      size.height === rect.height &&
      el.width === target.width &&
      el.height === target.height &&
      ctx.getTransform().a === d
    )
      return
    size = rect
    if (el.width !== target.width) el.width = target.width
    if (el.height !== target.height) el.height = target.height
    ctx.setTransform(d, 0, 0, d, 0, 0)
    update(pose)
  }
  function choose(pin: Pin | null) {
    travel.stop()
    motion.stop()
    chosen = pin
    events.pick(pin)
    if (pin) motion.start(pose, { x: pin.at[0], y: pin.at[1], zoom: pin.zoom, flat: pose.flat })
    else update(pose)
  }
  function pick(p: XY) {
    if (shot) return
    if (sketch?.pick && !measuring) {
      const at = inverse(size, pose)(p[0], p[1])
      if (at && at.every((n) => n >= 0 && n <= 1)) sketch.pick(at)
      return
    }
    if (local) return events.target?.(p, true)
    if (measuring) return measurePoint(p)
    selectAt(p)
  }
  function selectAt(p: XY) {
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
    zoom,
    local: () => local,
    turn: (delta) => {
      if (local) events.turn(delta)
      return local
    },
    move: (p) => {
      travel.stop()
      motion.stop()
      update(p)
    },
    reset: () => home(),
    select: pick,
  })
  resize()
  return {
    reveal() {
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const globe = center(false, 1)
        const opening = { ...globe, x: 0.28, y: 0.39, zoom: 2.4 }
        update(opening)
        motion.start(opening, globe)
      }
    },
    canvas: el,
    direct(value?: Shot) {
      motion.stop()
      travel.stop()
      if (value && !shot) restore = pose
      shot = value
      if (value) update(normalize(value.pose))
      else if (restore) {
        update(restore)
        restore = undefined
      }
    },
    compare(value?: Comparison) {
      comparison = value
      queue.refresh()
    },
    transport(value?: TransportLayer, fit = false) {
      transit = value
      if (fit && value) {
        const target = fitTrip(value.active.length ? value.active : value.background, pose, size)
        if (target) {
          travel.stop()
          motion.start(pose, target)
        }
      }
      queue.refresh()
    },
    sketch(value?: Diagram) {
      sketch = value
      queue.refresh()
    },
    measure(enabled: boolean) {
      motion.stop()
      measuring = enabled
      points = []
      events.distance(null)
      paint()
    },
    synchronize(value?: Frame) {
      synced = value
      simulation.seek(value?.hours)
    },
    show(value?: Overlay) {
      layer = value
      queue.refresh()
    },
    flyTo([x, y]: XY, zoom: number) {
      travel.stop()
      motion.start(pose, { ...pose, x, y, zoom })
    },
    track([x, y]: XY, zoom: number) {
      travel.stop()
      motion.stop()
      update(normalize({ ...pose, x, y, zoom }))
    },
    layers: (mode: LayerMode) => {
      style = mode
      world.mode(mode)
    },
    choose,
    home,
    zoom: (factor: number) => zoom({ factor }),
    zoomTo(level: number) {
      travel.stop()
      if (chosen && Math.hypot(pose.x - chosen.at[0], pose.y - chosen.at[1]) < 1e-8)
        motion.start(pose, { ...pose, zoom: level })
      else zoom({ factor: level / pose.zoom })
    },
    toggle: () => {
      travel.stop()
      motion.stop()
      update(normalize({ ...pose, flat: !pose.flat }))
    },
    destroy() {
      simulation.destroy()
      world.destroy()
      off()
      observer.disconnect()
      travel.stop()
      motion.stop()
      queue.destroy()
    },
  }
}
export type Viewer = ReturnType<typeof attach>
