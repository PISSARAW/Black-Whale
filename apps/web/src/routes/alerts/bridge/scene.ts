import * as T from 'three'
import { controls } from '../../theories/gallery/controls'
import { release } from '$lib/war/movements/scene/geometry'
import type { Deck, Stats, Station } from '../watch'
import { bridge } from './fittings'
import { patrol } from './patrol'
import { projector } from './projector'
type Events = {
  open: (s: Station) => void
  pick: (n: number) => void
  roam: (active: boolean) => void
}
function pointers(canvas: HTMLCanvasElement, camera: T.Camera, targets: T.Mesh[]) {
  const ray = new T.Raycaster(),
    ndc = new T.Vector2()
  const floor = new T.Plane(new T.Vector3(0, 1, 0), 0)
  return (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
    ray.setFromCamera(ndc, camera)
    const hit = ray.intersectObjects(targets, false)[0]
    const point = ray.ray.intersectPlane(floor, new T.Vector3())
    return { target: hit?.object.userData.target as Station | number | undefined, point }
  }
}
export function start(canvas: HTMLCanvasElement, decks: Deck[], events: Events) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65))
  const scene = new T.Scene()
  scene.background = new T.Color(0x142a36)
  const camera = new T.PerspectiveCamera(
    48,
    canvas.clientWidth / Math.max(1, canvas.clientHeight),
    0.04,
    145,
  )
  const room = bridge(scene, renderer.extensions.has('EXT_color_buffer_float'))
  const radar = projector(scene, decks)
  const pilot = patrol(scene, camera)
  const pick = pointers(canvas, camera, [...room.targets, ...radar.targets])
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const keys = new Set<string>()
  let roaming = false,
    locked = false,
    visible = true,
    dead = false,
    frame = 0,
    last = 0,
    time = 0
  function wake() {
    if (!dead && !frame && visible && !document.hidden) frame = requestAnimationFrame(draw)
  }
  function draw(now: number) {
    frame = 0
    if (dead || document.hidden || !visible) return
    const elapsed = now - last
    const busy = pilot.busy || keys.size > 0
    if (elapsed >= (busy ? 15 : 55)) {
      last = now
      const dt = Math.min(0.08, elapsed / 1000)
      render(dt)
    }
    if (!locked || pilot.busy) wake()
  }
  function render(dt: number) {
    time += dt
    pilot.move(time, dt, keys)
    pilot.follow()
    if (pilot.roaming !== roaming) {
      roaming = pilot.roaming
      events.roam(roaming)
    }
    radar.tick(reduced.matches ? 0 : time, camera)
    renderer.render(scene, camera)
    canvas.dataset.camera = camera.position
      .toArray()
      .map((n) => (Math.abs(n) < 0.005 ? '0.00' : n.toFixed(2)))
      .join(',')
    canvas.dataset.walking = String(pilot.walking)
    canvas.dataset.deckCount = String(decks.length)
  }
  function click(e: PointerEvent) {
    const { target, point } = pick(e)
    if (typeof target === 'number') events.pick(target)
    else if (target) events.open(target)
    else if (point && Math.abs(point.x) < 8.6 && point.z > -5.2) pilot.go(point)
    wake()
  }
  function hover(e: PointerEvent) {
    if (e.buttons || e.pointerType !== 'mouse') return
    const { target } = pick(e)
    radar.highlight(typeof target === 'number' ? target : 0)
    canvas.style.cursor = target ? 'pointer' : 'grab'
  }
  function leave() {
    radar.highlight(0)
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    camera.aspect = w / h
    renderer.setSize(w, h, false)
    if (!pilot.roaming) pilot.home(true)
    last = 0
    wake()
  }
  const detach = controls(canvas, {
    keys,
    refresh: wake,
    rotate: pilot.rotate,
    scale: pilot.scale,
    click,
  })
  canvas.addEventListener('pointermove', hover)
  canvas.addEventListener('pointerleave', leave)
  const size = new ResizeObserver(resize)
  size.observe(canvas)
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) wake()
    else keys.clear()
  })
  observer.observe(canvas)
  document.addEventListener('visibilitychange', wake)
  resize()
  return {
    home() {
      keys.clear()
      pilot.home(reduced.matches)
      wake()
    },
    steer: pilot.steer,
    explore() {
      pilot.explore()
      wake()
    },
    update(stats: Stats) {
      room.update(stats)
      radar.update(stats)
      last = 0
      wake()
    },
    lock(paused: boolean) {
      locked = paused
      if (locked) {
        keys.clear()
        pilot.stop()
        leave()
      }
      wake()
    },
    dispose() {
      dead = true
      cancelAnimationFrame(frame)
      detach()
      document.removeEventListener('visibilitychange', wake)
      canvas.removeEventListener('pointermove', hover)
      canvas.removeEventListener('pointerleave', leave)
      size.disconnect()
      observer.disconnect()
      room.dispose()
      pilot.dispose()
      radar.dispose()
      release(scene)
      renderer.dispose()
    },
  }
}
