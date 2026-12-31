import * as T from 'three'
import { controls } from '../../theories/gallery/controls'
import { metres, release } from '$lib/war/movements/scene/geometry'
import type { Atlas, Pin } from '$lib/war/movements/model'
import type { Deck } from '../watch'
import { section } from './section'
import { environment } from './environment'

export type Frame = { zoom: number; points: { x: number; y: number; visible: boolean }[] }
type Events = { choose: (n: number) => void; project: (f: Frame) => void }
export type Shot = {
  deck: number
  day: boolean
  pin?: Pin | null
  pins: Pin[]
  sub: string
  paused: boolean
  plans?: Atlas['plans']
}
function preset(n: number) {
  if (n < 0) return { yaw: -0.78, pitch: 0.115, zoom: 1 }
  return { yaw: -0.28, pitch: n ? 0.97 : 0.32, zoom: 1 }
}

export function start(canvas: HTMLCanvasElement, decks: Deck[], events: Events) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  const camera = new T.PerspectiveCamera(36, 1, 0.4, 1450)
  const scene = new T.Scene()
  const outside = environment()
  const chart = new T.Group()
  const sun = new T.DirectionalLight(0xffedcc, 2.25)
  sun.position.set(-80, 120, 72)
  chart.add(new T.HemisphereLight(0xcbe4ff, 0xa9c8d8, 1.9), sun)
  scene.add(chart, outside.root)
  const keys = new Set<string>()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const ray = new T.Raycaster()
  const target = new T.Vector3()
  let model: ReturnType<typeof section> | undefined
  let shot: Shot = { deck: -1, day: false, paused: false, pins: [], sub: '' }
  let aim = preset(-1),
    eye = { ...aim }
  let frame = 0,
    last = 0,
    clock = 0,
    visible = true,
    dirty = true,
    disposed = false
  let width = 1,
    height = 1

  function wake() {
    if (!frame && visible && !document.hidden && !disposed) frame = requestAnimationFrame(draw)
  }
  function change() {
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
    camera.setViewOffset(width, height, width < 620 ? -18 : 0, 0, width, height)
    camera.updateProjectionMatrix()
    change()
  }
  function scale(factor: number) {
    aim.zoom = T.MathUtils.clamp(aim.zoom / factor, 0.65, shot.deck > 0 ? 8 : 2.9)
    change()
  }
  function rotate(x: number, y: number) {
    aim.yaw -= x * 0.006
    aim.pitch = T.MathUtils.clamp(aim.pitch + y * 0.005, shot.deck < 0 ? -0.038 : 0.08, 1.48)
    change()
  }
  function home() {
    aim = preset(shot.deck)
    change()
  }
  function orbit(dt: number) {
    const step = dt * 185
    if (keys.size)
      rotate(
        (+keys.has('left') - +keys.has('right')) * step,
        (+keys.has('up') - +keys.has('down')) * step,
      )
    const blend = reduced.matches ? 1 : 1 - Math.exp(-dt * 12)
    let moving = false
    for (const k of ['zoom', 'pitch', 'yaw'] as const) {
      const delta = aim[k] - eye[k]
      if (Math.abs(delta) > 0.0005) moving = true
      eye[k] += delta * blend
    }
    if (!moving) eye = { ...aim }
    return moving
  }
  function move(dt: number) {
    const moving = orbit(dt)
    const sea = shot.deck < 0
    const radius = sea
      ? Math.max(143, 191 / camera.aspect)
      : Math.max(shot.deck ? 347 : 529, (shot.deck ? 527 : 628) / camera.aspect)
    const distance = radius / eye.zoom
    const flat = distance * Math.cos(eye.pitch)
    target.set(0, sea ? 20 : 0, 0)
    if (shot.deck > 0 && shot.pin && eye.zoom > 1) {
      const p = metres(shot.pin)
      target.lerp(new T.Vector3(p.x, 0, p.y), Math.min(1, (eye.zoom - 1) / 2))
    }
    camera.far = Math.max(1500, distance + 600)
    camera.near = sea ? 0.3 : Math.max(0.25, distance * 0.012)
    camera.updateProjectionMatrix()
    camera.position
      .set(Math.sin(eye.yaw) * flat, distance * Math.sin(eye.pitch), Math.cos(eye.yaw) * flat)
      .add(target)
    camera.lookAt(target)
    camera.updateMatrixWorld()
    return moving
  }
  function project(p: T.Vector3) {
    p.project(camera)
    return {
      x: ((1 + p.x) * width) / 2,
      y: ((1 - p.y) * height) / 2,
      visible: Math.abs(p.z) < 1 && Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.96,
    }
  }
  function labels() {
    if (shot.deck < 0) return [project(new T.Vector3(2, 49, 0))]
    if (shot.deck > 0)
      return shot.pins.map((pin) => {
        const p = metres(pin)
        return project(new T.Vector3(p.x, 2, p.y))
      })
    return decks.map((d) => project(new T.Vector3(0, (3 - d.number) * 55, 0)))
  }
  function idle(now: number) {
    if (!visible || document.hidden || disposed) return true
    if (dirty) return false
    if (shot.deck >= 0 || reduced.matches || shot.paused) return true
    if (now - last >= 43) return false
    wake()
    return true
  }
  function draw(now: number) {
    frame = 0
    if (idle(now)) return
    const sea = shot.deck < 0
    const animate = sea && !reduced.matches && !shot.paused
    const elapsed = now - last
    const dt = Math.min(0.09, elapsed / 1000)
    last = now
    if (animate) clock += dt
    const refresh = dirty
    dirty = move(dt)
    if (sea) outside.update(camera, clock, shot.day)
    renderer.render(scene, camera)
    if (refresh) {
      canvas.dataset.view = String(shot.deck)
      canvas.dataset.camera = camera.position
        .toArray()
        .map((v) => (Math.abs(v) < 0.005 ? '0.00' : v.toFixed(2)))
        .join(',')
      events.project({ zoom: Math.round(eye.zoom * 100), points: labels() })
    }
    if (dirty || animate || keys.size) wake()
  }
  function hit(e: PointerEvent) {
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        1 - ((e.clientY - r.top) / r.height) * 2,
      ),
      camera,
    )
    if (shot.deck < 0) return ray.intersectObject(outside.whale, true).length ? 0 : undefined
    for (const { object } of ray.intersectObject(chart, true)) {
      let node: T.Object3D | null = object
      while (node && !node.userData.deck) node = node.parent
      if (node?.visible) return node.userData.deck as number
    }
    return undefined
  }
  function click(e: PointerEvent) {
    const n = hit(e)
    if (n !== undefined) events.choose(n)
  }
  function key(e: KeyboardEvent) {
    if (e.key === 'Home') home()
    if (e.key === '+' || e.key === '=') scale(0.8)
    if (e.key === '-') scale(1.25)
    if (e.key === 'Enter') events.choose(shot.deck < 0 ? 0 : shot.deck)
  }
  function switchDeck(next: Shot) {
    if (model && next.plans !== shot.plans) {
      release(model.root)
      model = undefined
    }
    chart.visible = next.deck >= 0
    outside.root.visible = !chart.visible
    if (!chart.visible) return
    if (!model) {
      model = section(decks, next.plans ?? {})
      chart.add(model.root)
    }
    model.select(next.deck, next.sub)
  }
  const detach = controls(canvas, { keys, refresh: change, rotate, scale, click })
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  canvas.addEventListener('keydown', key)
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) change()
    else keys.clear()
  })
  visibility.observe(canvas)
  document.addEventListener('visibilitychange', change)
  resize()
  return {
    scale,
    home,
    update(next: Shot) {
      if (next.deck !== shot.deck) {
        aim = preset(next.deck)
        if (Math.sign(next.deck + 0.5) !== Math.sign(shot.deck + 0.5)) eye = { ...aim }
      }
      switchDeck(next)
      shot = next
      if (next.paused) keys.clear()
      change()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      visibility.disconnect()
      document.removeEventListener('visibilitychange', change)
      canvas.removeEventListener('keydown', key)
      detach()
      release(scene)
      renderer.dispose()
    },
  }
}
