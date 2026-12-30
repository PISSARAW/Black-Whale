import * as T from 'three'
import { controls } from '../../theories/gallery/controls'
import { release } from '$lib/war/movements/scene/geometry'
import { board, type Cast, type BoardState } from './board'
import { orbit, panes, type Pane } from './camera'
import { salon } from './salon'
import type { Person } from '../people'

type Spot = { x: number; y: number; visible: boolean }
export type Pin = Spot & { id: string; reference: boolean }
export type Frame = { pins: Pin[]; link?: Spot; zoom: number }
type Options = Cast & {
  project: (frame: Frame) => void
  select: (id: string) => void
  relation: (id: string) => void
}
function project(camera: T.Camera, p: Pane, at: T.Vector3) {
  const v = at.clone().project(camera)
  const dx = ((v.x + 1) * p.w) / 2,
    dy = ((1 - v.y) * p.h) / 2
  return {
    x: p.x + dx,
    y: p.y + dy,
    visible: v.z < 1 && dx > 28 && dx < p.w - 28 && dy > 10 && dy < p.h - 32,
  }
}

function pinFor(person: Person, p: Pane, spot: Spot): Pin {
  const side = Math.min(p.w * 0.21, 36 + 4.4 * person.name.length)
  const x = T.MathUtils.clamp(spot.x, p.x + side, p.x + p.w - side)
  return { ...spot, x, reference: p.reference, id: person.camp }
}

export function mount(canvas: HTMLCanvasElement, options: Options) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene()
  const room = salon(scene)
  const table = board(options, room)
  scene.add(table.group)
  const lens = orbit()
  const ray = new T.Raycaster()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let state: BoardState | undefined
  let width = 0,
    height = 0,
    ticket = 0,
    previous = 0,
    seconds = 0
  let dirty = true,
    visible = true,
    disposed = false,
    shadows = true
  const cameras = new Map<boolean, T.PerspectiveCamera>()
  const size = () => panes(width, height, !!state?.split)
  function wake() {
    if (!ticket && visible && !document.hidden && !disposed) ticket = requestAnimationFrame(draw)
  }
  function refresh() {
    dirty = true
    wake()
  }
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 2, Math.sqrt(2350000 / (width * height))),
    )
    renderer.setSize(width, height, false)
    refresh()
  }
  function pane(view: Pane, shot: BoardState, frame?: Frame) {
    const reference = view.reference
    table.show(shot, reference, seconds)
    const camera = lens.pose(view, shot)
    room.update(camera, seconds)
    renderer.setViewport(view.x, height - view.h - view.y, view.w, view.h)
    renderer.setScissor(view.x, height - view.h - view.y, view.w, view.h)
    renderer.shadowMap.needsUpdate = shadows || shot.split
    renderer.render(scene, camera)
    if (!frame) return
    cameras.set(reference, camera.clone())
    for (const piece of table.players) {
      const spot = project(camera, view, piece.root.position)
      frame.pins.push(pinFor(piece.person, view, spot))
    }
    const selected = table.lines.find((line) => line.tie.id === shot.story.id)
    if (selected && !shot.split) frame.link = project(camera, view, selected.root.position)
  }
  function advance(shot: BoardState, dt: number) {
    const blend = reduced.matches ? 1 : 1 - Math.exp(-9 * dt)
    const moved = table.move(shot, blend)
    table.show(shot, false, seconds)
    const focus = shot.focus || shot.follow
    shadows = shadows || moved
    return (
      lens.step({ state: shot, delta: dt, blend }, focus ? table.point(focus) : undefined) || moved
    )
  }
  function render(shot: BoardState, dt: number) {
    const moving = dirty && advance(shot, dt)
    const frame: Frame | undefined =
      dirty || moving ? { pins: [], zoom: Math.round(lens.zoom() * 100) } : undefined
    renderer.setScissorTest(true)
    for (const v of size()) pane(v, shot, frame)
    renderer.setScissorTest(false)
    if (frame) {
      canvas.dataset.camera = lens.camera.position
        .toArray()
        .map((n) => n.toFixed(2))
        .join(',')
      options.project(frame)
    }
    dirty = moving || lens.keys.size > 0
    shadows = false
  }
  function suspended() {
    return !width || !height || disposed || !visible || document.hidden
  }
  function ambient(shot: BoardState) {
    return !reduced.matches && !shot.paused && !shot.split
  }
  function draw(now: number) {
    ticket = 0
    if (!state || suspended()) return
    const animate = ambient(state)
    const dt = Math.min(0.09, (now - previous) / 1000)
    if (dirty || (animate && dt > 0.039)) {
      previous = now
      if (animate) seconds += dt
      render(state, dt)
    }
    if (dirty || animate) wake()
  }
  function click(e: PointerEvent) {
    const bounds = canvas.getBoundingClientRect()
    const x = e.clientX - bounds.left,
      y = e.clientY - bounds.top
    const view = size().find((p) => x >= p.x && y >= p.y && x <= p.x + p.w && y <= p.y + p.h)
    if (!state || !view) return
    const camera = cameras.get(view.reference)
    if (!camera) return
    table.show(state, view.reference, seconds)
    table.group.updateMatrixWorld(true)
    ray.setFromCamera(
      new T.Vector2(((x - view.x) * 2) / view.w - 1, 1 - ((y - view.y) * 2) / view.h),
      camera,
    )
    const hit = table.players.find((p) => ray.intersectObject(p.root, true).length)
    if (hit) return options.select(hit.person.camp)
    const line = table.lines.find((l) => ray.intersectObject(l.root, true).length)
    if (line) options.relation(line.tie.id)
  }
  const input = controls(canvas, {
    ...lens,
    click,
    refresh,
    rotate: (x, y) => {
      lens.rotate(x, y)
      refresh()
    },
    scale: (k) => {
      lens.scale(k)
      refresh()
    },
  })
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    refresh()
  })
  visibility.observe(canvas)
  document.addEventListener('visibilitychange', refresh)
  reduced.addEventListener('change', refresh)
  resize()
  return {
    update(next: BoardState) {
      if (state?.story.id !== next.story.id) lens.reset()
      state = next
      shadows = true
      refresh()
    },
    zoom(k: number) {
      lens.scale(k)
      refresh()
    },
    reset() {
      lens.reset()
      refresh()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(ticket)
      input()
      observer.disconnect()
      visibility.disconnect()
      document.removeEventListener('visibilitychange', refresh)
      reduced.removeEventListener('change', refresh)
      room.sun.shadow.dispose()
      scene.traverse((o) => {
        if (o instanceof T.Sprite) o.material.dispose()
      })
      release(scene)
      room.halo.dispose()
      renderer.dispose()
    },
  }
}
