import * as T from 'three'
import { release } from '$lib/war/movements/scene/geometry'
import { rooms, spot, place, type Room } from '../rooms'
import { crowd, type Guest } from './guests'
import { hall } from './hall'
import { traveller } from './walker'

export type Marker = { id: Room; x: number; y: number; visible: boolean }
type Events = { pins: (list: Marker[]) => void; enter: (id: Room) => void }
const up = new T.Vector3(0, 1, 0)
const plane = new T.Plane(up, 0)
const limit = 7.92
const angle = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
const clamp = T.MathUtils.clamp
const stations = rooms.slice(1).map((r) => {
  const p = spot(r.id, 8.85)
  return { id: r.id, point: new T.Vector3(p.x, 3.36, p.z) }
})

function light(scene: T.Scene) {
  scene.background = new T.Color(0x56748c)
  scene.fog = new T.FogExp2(0x77575c, 0.015)
  const sun = new T.DirectionalLight(0xffdfb5, 1.8)
  sun.position.set(-7, 12, -4)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, {
    left: -14,
    right: 14,
    top: 14,
    bottom: -14,
    near: 0.1,
    far: 38,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.018
  sun.shadow.bias = -0.0002
  const fill = new T.DirectionalLight(0xffecd4, 1.07)
  fill.position.set(1, 6, 6)
  scene.add(sun, fill, new T.HemisphereLight(0xfff6eb, 0x9f949f, 1.34))
  for (const x of [-6, 0, 6]) {
    const lamp = new T.PointLight(x === 0 ? 0xffbe6d : 0xfcc899, 30, 9, 2)
    lamp.position.set(x, 3.8, x === 0 ? -8 : -5.5)
    scene.add(lamp)
  }
}
function residents(scene: T.Scene) {
  return ['theories', 'creators', 'forum', 'games'].map((room, i) => {
    const visitor = traveller(i + 1)
    const { x, z } = spot(room as Room, 9.96)
    visitor.root.position.set(
      x + 0.77 * Math.cos((place(room as Room).angle * Math.PI) / 180),
      0,
      z + 0.77 * Math.sin((place(room as Room).angle * Math.PI) / 180),
    )
    visitor.root.rotation.y = Math.atan2(-x, -z)
    scene.add(visitor.root)
    return visitor
  })
}

export function start(canvas: HTMLCanvasElement, events: Events) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  renderer.setPixelRatio(Math.min(1.7, devicePixelRatio))
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(54, 1, 0.06, 200)
  light(scene)
  const people = crowd(scene)
  const space = hall()
  const roof = space.getObjectByName('chandelier')!
  const avatar = traveller(0)
  const hosts = residents(scene)
  const body = avatar.root
  body.position.set(0, 0.01, 3.3)
  body.rotation.y = Math.PI
  scene.add(space, body)
  const ray = new T.Raycaster()
  const keys = new Set<string>()
  const target = new T.Vector3()
  const walking = new T.Vector3()
  const desired = new T.Vector3()
  const look = new T.Vector3()
  let disposed = false
  let goal: Room | null = null
  let auto = false,
    overview = false,
    visible = true,
    frame = 0,
    last = 0,
    steps = 0,
    elapsed = 0
  let yaw = 0,
    heading = 0,
    pitch = 0.19,
    zoom = 1,
    spin = 0
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let lastRoom: Room = 'home'
  let drag: { x: number; y: number; heading: number; pitch: number } | null = null
  const fingers = new Map<number, T.Vector2>()
  let pinch = 0
  function wake() {
    if (!disposed && visible && !frame) frame = requestAnimationFrame(tick)
  }
  function fly(room: Room) {
    const p = spot(room)
    target.set(p.x, 0.01, p.z)
    goal = room
    auto = true
    heading = room === 'home' ? 0 : (-place(room).angle * Math.PI) / 180
    pitch = 0.19
    zoom = 1
    if (reduced) body.position.copy(target)
    wake()
  }
  function manual() {
    const held = (s: string) => Number([...s].some((k) => keys.has(k)))
    walking.set(held('d→') - held('qa←'), 0, held('s↓') - held('zw↑'))
    if (walking.lengthSq() === 0) return false
    auto = false
    goal = null
    walking.normalize().applyAxisAngle(up, yaw)
    return true
  }
  function nearby() {
    const close = stations.find(
      (s) => Math.hypot(s.point.x - body.position.x, s.point.z - body.position.z) < 1.64,
    )
    const id = close?.id ?? (body.position.length() < 3 ? 'home' : null)
    if (id && id !== lastRoom) {
      lastRoom = id
      events.enter(id)
    }
  }
  function advance(dt: number) {
    const moving = manual()
    if (!moving && !auto) return false
    if (auto) walking.subVectors(target, body.position)
    const stride = Math.min(walking.length(), dt * (auto ? 4.7 : 3.7))
    if (auto && walking.length() < 0.02) {
      auto = false
      if (goal) {
        lastRoom = goal
        spin = Math.PI + heading
      } else nearby()
      return false
    }
    const before = body.position.clone()
    body.position.addScaledVector(walking.normalize(), stride)
    if (body.position.length() > limit) body.position.setLength(limit)
    body.position.y = 0.01
    spin = Math.atan2(walking.x, walking.z)
    steps += body.position.distanceTo(before)
    if (!auto) nearby()
    return true
  }
  function compose() {
    const wide = camera.aspect > 1.45
    const distance = (wide ? 5.5 : 6.25) * zoom
    look.copy(body.position).y = 1.15
    desired.setFromSphericalCoords(distance, Math.PI / 2 - pitch, yaw).add(look)
    const radius = Math.hypot(desired.x, desired.z)
    if (radius > 8.38) {
      const offset = desired.clone().sub(look)
      const length = Math.hypot(offset.x, offset.z)
      const dot = (look.x * offset.x + look.z * offset.z) / length
      const available = Math.sqrt(dot * dot + 8.38 ** 2 - look.x ** 2 - look.z ** 2) - dot
      desired.x = look.x + (offset.x * available) / length
      desired.z = look.z + (offset.z * available) / length
      desired.y += Math.min(3.2, (length - available) * 0.8)
    }
    if (overview) {
      look.set(0, 0, 0)
      desired.setFromSphericalCoords((31 * zoom) / Math.min(1, camera.aspect), 0.47, yaw)
    }
    roof.visible = !overview && desired.y < 5
    camera.position.copy(desired)
    camera.lookAt(look)
    camera.updateMatrixWorld()
  }
  function project() {
    const { clientWidth: w, clientHeight: h } = canvas
    const projected = stations.map(({ id, point }) => {
      const distance = Math.hypot(body.position.x - point.x, body.position.z - point.z)
      const height = overview
        ? point.y
        : T.MathUtils.lerp(point.y, 1.65, clamp((distance - 4) / 5, 0, 1))
      const v = point.clone().setY(height).project(camera)
      const x = clamp(((v.x + 1) * w) / 2, 60, w - 60),
        y = ((1 - v.y) * h) / 2
      const visible = v.z < 1 && v.z > -1 && Math.abs(v.x) < 1.02 && y > 96 && y < h - 86
      return { id, x, y, visible }
    })
    events.pins(projected)
    canvas.dataset.x = body.position.x.toFixed(2)
    canvas.dataset.z = body.position.z.toFixed(2)
    canvas.dataset.bearing = yaw.toFixed(3)
    canvas.dataset.camera = camera.position
      .toArray()
      .map((n) => n.toFixed(2))
      .join(',')
    canvas.dataset.walking = String(auto || keys.size > 0)
  }
  function tick(now: number) {
    frame = 0
    if (!visible) return
    const dt = Math.min(0.06, (now - last) / 1000)
    last = now
    elapsed += dt
    const moving = advance(dt)
    const visitors = people.advance(dt, elapsed, body.position)
    const easing = reduced ? 1 : 1 - Math.exp(-dt * 6.4)
    yaw += angle(yaw, heading) * easing
    body.rotation.y += angle(body.rotation.y, spin) * Math.min(1, easing * 2.15)
    avatar.pose(elapsed, steps, moving)
    compose()
    renderer.render(scene, camera)
    project()
    const dirty =
      visitors ||
      moving ||
      Math.abs(angle(yaw, heading)) > 0.002 ||
      Math.abs(angle(body.rotation.y, spin)) > 0.005
    if (dirty) wake()
  }
  function go(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((e.clientY - rect.top) / rect.height) * 2,
      ),
      camera,
    )
    const hit = ray.ray.intersectPlane(plane, new T.Vector3())
    if (!hit) return
    const dest = stations.find((s) => Math.hypot(s.point.x - hit.x, s.point.z - hit.z) < 2.4)
    if (dest) {
      events.enter(dest.id)
      fly(dest.id)
      return
    }
    goal = null
    auto = true
    target.copy(hit).clampLength(0, limit)
    target.y = 0.01
    const next = target.length() < 3 ? 'home' : null
    if (next) {
      events.enter(next)
      lastRoom = next
    }
    wake()
  }
  function down(e: PointerEvent) {
    canvas.focus({ preventScroll: true })
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, new T.Vector2(e.clientX, e.clientY))
    drag = fingers.size === 1 ? { x: e.clientX, y: e.clientY, heading, pitch } : null
    pinch = 0
  }
  function scale(n: number) {
    zoom = clamp(zoom * n, 0.6, 1.65)
    wake()
  }
  function move(e: PointerEvent) {
    if (!fingers.has(e.pointerId)) return
    fingers.get(e.pointerId)!.set(e.clientX, e.clientY)
    if (fingers.size > 1) {
      const [a, b] = [...fingers.values()]
      const length = a.distanceTo(b)
      if (pinch && length > 0) scale(pinch / length)
      pinch = length
      return
    }
    if (!drag) return
    heading = drag.heading - (e.clientX - drag.x) * 0.006
    pitch = clamp(drag.pitch + (e.clientY - drag.y) * 0.004, 0.04, 1.12)
    wake()
  }
  function end(e: PointerEvent) {
    fingers.delete(e.pointerId)
    if (drag && e.type === 'pointerup' && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6)
      go(e)
    drag = null
  }
  function wheel(e: WheelEvent) {
    e.preventDefault()
    scale(Math.exp(e.deltaY * 0.001))
  }
  const arrows: Record<string, string> = {
    ArrowLeft: '←',
    ArrowRight: '→',
    ArrowUp: '↑',
    ArrowDown: '↓',
  }
  function key(e: KeyboardEvent) {
    const k = arrows[e.key] ?? e.key.toLowerCase()
    if (
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      !['z', 'q', 's', 'd', 'w', 'a', '←', '→', '↑', '↓'].includes(k)
    )
      return
    e.preventDefault()
    if (e.type === 'keydown') keys.add(k)
    else keys.delete(k)
    wake()
  }
  function clear() {
    keys.clear()
    fingers.clear()
    drag = null
    wake()
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    camera.aspect = w / h
    camera.fov = overview ? 54 : clamp(56 / Math.sqrt(camera.aspect), 48, 72)
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    wake()
  }
  function mode(map: boolean) {
    overview = map
    resize()
  }
  const size = new ResizeObserver(resize)
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) wake()
    else keys.clear()
  })
  size.observe(canvas)
  watch.observe(canvas)
  const controller = new AbortController()
  const opts = { signal: controller.signal }
  canvas.addEventListener('pointerdown', down, opts)
  canvas.addEventListener('pointermove', move, opts)
  canvas.addEventListener('pointerup', end, opts)
  canvas.addEventListener('pointercancel', end, opts)
  canvas.addEventListener('wheel', wheel, { ...opts, passive: false })
  canvas.addEventListener('keydown', key, opts)
  canvas.addEventListener('keyup', key, opts)
  canvas.addEventListener('blur', clear, opts)
  window.addEventListener('blur', clear, opts)
  spin = Math.PI
  resize()
  function dispose() {
    disposed = true
    people.update([])
    controller.abort()
    size.disconnect()
    watch.disconnect()
    cancelAnimationFrame(frame)
    avatar.dispose()
    hosts.forEach((v) => v.dispose())
    const materials = new Set<T.SpriteMaterial>()
    space.traverse((n) => {
      if (n instanceof T.Sprite) materials.add(n.material)
    })
    materials.forEach((m) => {
      m.map?.dispose()
      m.dispose()
    })
    scene.children.forEach((c) => {
      if (c instanceof T.DirectionalLight) c.shadow.dispose()
    })
    release(space)
    renderer.dispose()
  }
  function location() {
    const { x, z } = body.position
    return { x, z, heading: angle(0, body.rotation.y) }
  }
  function guests(rows: Guest[]) {
    if (disposed) return
    people.update(rows)
    wake()
  }
  return { fly, mode, scale, location, guests, dispose }
}
