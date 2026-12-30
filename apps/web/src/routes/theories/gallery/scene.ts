import * as T from 'three'
import { release } from '$lib/war/movements/scene/geometry'
import { traveller } from '../../community/scene/walker'
import { radial } from '../../community/scene/art'
import { architecture } from './architecture'
import { stands, bounds, nearest } from './positions'
import { print, projection } from './art'
import { controls } from './controls'
import type { Exhibitor, Work } from './catalog'
import type { Locale } from '$lib/i18n/config'

export type Pin = { index: number; x: number; y: number }
type Events = { select: (index: number) => void; project: (pins: Pin[]) => void }
const up = new T.Vector3(0, 1, 0)
const clamp = T.MathUtils.clamp
const arc = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
const deck = new T.Plane(up, 0)

function light(scene: T.Scene) {
  scene.background = new T.Color(0x263855)
  scene.fog = new T.FogExp2(0x796252, 0.014)
  scene.add(new T.HemisphereLight(0xfff0da, 0xa391ad, 1.56))
  const sun = new T.DirectionalLight(0xffe6c6, 2.1)
  sun.position.set(-5, 11, 7)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -14,
    right: 14,
    top: 15,
    bottom: -15,
    near: 0.1,
    far: 35,
  })
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -0.0003
  sun.shadow.normalBias = 0.015
  scene.add(sun)
  for (const x of [-4, 4]) {
    const lamp = new T.PointLight(0xffbb60, 42, 12, 2)
    lamp.position.set(x, 5.1, -4.8)
    scene.add(lamp)
  }
  return sun
}
function artworkKey(language: Locale, person?: Exhibitor, slide?: Work) {
  return [language, person?.slug, person?.count, slide?.edition, slide?.changed].join('/')
}
function frames(scene: T.Scene) {
  return stands.map(({ x, z, yaw }, i) => {
    const w = i === 0 ? 4.5 : 3.58
    const frame = new T.Mesh(
      new T.PlaneGeometry(w, w * 1.325),
      new T.MeshBasicMaterial({ color: 0xffffff }),
    )
    frame.rotation.y = yaw
    frame.position.set(x, 3.55, z)
    frame.translateZ(0.018)
    scene.add(frame)
    return frame
  })
}
function restrict(pos: T.Vector3) {
  pos.x = clamp(pos.x, -bounds.x, bounds.x)
  pos.z = clamp(pos.z, bounds.front, bounds.back)
  pos.y = 0.013
  return pos
}
function clearance(point: T.Vector3, offset: T.Vector3) {
  const side = (distance: number, delta: number) => (delta > 0 ? distance / delta : Infinity)
  const x = side(6.32 - point.x * Math.sign(offset.x), Math.abs(offset.x))
  const z = offset.z < 0 ? side(6.32 + point.z, -offset.z) : side(9.4 - point.z, offset.z)
  return Math.min(1, x, z)
}
export function start(canvas: HTMLCanvasElement, events: Events) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(1.7, devicePixelRatio))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(54, 1, 0.04, 180)
  const space = architecture()
  scene.add(space.root)
  const sun = light(scene)
  const prints = frames(scene)
  const walker = traveller(0)
  const body = walker.root
  body.position.set(0, 0.013, 1.8)
  body.rotation.y = Math.PI
  body.traverse((n) => (n.castShadow = false))
  scene.add(body)
  const shadow = new T.Mesh(
    new T.PlaneGeometry(2.1, 1.45),
    new T.MeshBasicMaterial({
      color: 0x100b1b,
      map: radial(),
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    }),
  )
  shadow.rotation.x = -Math.PI / 2
  scene.add(shadow)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let disposed = false,
    visible = true,
    frame = 0,
    last = 0,
    elapsed = 0,
    metres = 0
  let yaw = 0,
    heading = 0,
    pitch = 0.13,
    zoom = 1,
    facing = Math.PI,
    map = false
  let active = 0,
    walking = false,
    arrival: number | null = null,
    count = 0
  const keys = new Set<string>()
  const target = new T.Vector3(),
    direction = new T.Vector3(),
    look = new T.Vector3(),
    offset = new T.Vector3()
  const ray = new T.Raycaster()
  function wake() {
    if (!disposed && visible && !frame) frame = requestAnimationFrame(draw)
  }
  function display(artists: Exhibitor[], language: Locale, work?: Work) {
    canvas.dataset.edition = work?.edition ?? ''
    count = artists.length
    prints.forEach((frame, i) => {
      const person = artists[i]
      const slide = work && person?.slug === work.slug ? work : undefined
      const key = artworkKey(language, person, slide)
      if (frame.userData.key === key) return
      frame.userData.key = key
      frame.material.map?.dispose()
      frame.material.map = slide ? projection(person, slide, language) : print(person, language, i)
      frame.material.needsUpdate = true
    })
    wake()
  }
  function visit(index: number) {
    const station = stands[index]
    if (!station) return
    active = index
    arrival = index
    heading = station.yaw
    target.set(station.stop.x, 0.013, station.stop.z)
    pitch = 0.025
    zoom = 1
    walking = true
    if (reduce) body.position.copy(target)
    wake()
  }
  function choose(index: number) {
    if (index < 0 || index >= count) return
    visit(index)
    events.select(index)
  }
  function reset() {
    target.set(0, 0.013, 1.8)
    heading = 0
    pitch = 0.13
    zoom = 1
    arrival = -1
    walking = true
    if (reduce) body.position.copy(target)
    wake()
  }
  function aim(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - rect.left) * 2) / rect.width - 1,
        1 - ((e.clientY - rect.top) * 2) / rect.height,
      ),
      camera,
    )
    const frame = ray.intersectObjects(prints, false)[0]
    if (frame) return choose(prints.indexOf(frame.object as (typeof prints)[number]))
    const point = ray.ray.intersectPlane(deck, new T.Vector3())
    if (!point) return
    const station = stands.findIndex((s) => Math.hypot(s.x - point.x, s.z - point.z) < 2.57)
    if (station !== -1 && station < count) return choose(station)
    restrict(target.copy(point))
    walking = true
    arrival = null
    if (reduce) body.position.copy(target)
    wake()
  }
  function steer() {
    const pressed = (k: string) => Number(keys.has(k))
    direction.set(pressed('right') - pressed('left'), 0, pressed('down') - pressed('up'))
    if (!direction.lengthSq()) return false
    direction.normalize().applyAxisAngle(up, map ? 0 : yaw)
    walking = false
    arrival = null
    return true
  }
  function checkStation() {
    const i = nearest(body.position.x, body.position.z)
    if (i < 0 || i === active || i >= count) return
    active = i
    events.select(i)
  }
  function move(dt: number) {
    const manual = steer()
    if (!walking && !manual) return false
    if (walking) direction.subVectors(target, body.position)
    if (direction.length() < 0.015) {
      walking = false
      if (arrival !== null) facing = heading + Math.PI
      else checkStation()
      return false
    }
    const from = body.position.clone()
    const amount = Math.min(direction.length(), dt * (walking ? 4.9 : 3.9))
    restrict(body.position.addScaledVector(direction.normalize(), amount))
    facing = Math.atan2(direction.x, direction.z)
    metres += from.distanceTo(body.position)
    if (manual) checkStation()
    return true
  }
  function compose() {
    look.copy(body.position).y = 1.63
    const d = (camera.aspect > 1.45 ? 6.6 : 5.92) * zoom
    const shoulder = Math.min(1.48, d * 0.245, camera.aspect * 1.35)
    look.x += Math.cos(yaw) * shoulder
    look.z -= Math.sin(yaw) * shoulder
    look.x = clamp(look.x, -5.75, 5.75)
    look.z = clamp(look.z, -5.97, 8.55)
    offset.setFromSphericalCoords(d, Math.PI / 2 - pitch, yaw)
    const safe = clearance(look, offset)
    offset.x *= safe
    offset.z *= safe
    offset.y += Math.min(3.2, d * (1 - safe) * 0.64)
    camera.position.copy(look).add(offset)
    if (map) {
      look.set(0, 0, 0.4)
      camera.position.set(0, (27.8 * zoom) / Math.min(1, camera.aspect * 1.22), 7.3 * zoom)
    }
    space.vault.visible = !map && camera.position.y < 5.7
    camera.lookAt(look)
    camera.updateMatrixWorld()
    shadow.position.copy(body.position).y = 0.008
  }
  function project() {
    const { clientWidth: w, clientHeight: h } = canvas
    const pins = map
      ? stands.slice(0, count).map((s, index) => {
          const p = new T.Vector3(s.x * 0.81, 1.12, s.z * 0.85).project(camera)
          return { index, x: ((1 + p.x) * w) / 2, y: ((1 - p.y) * h) / 2 }
        })
      : []
    events.project(pins)
    canvas.dataset.camera = camera.position
      .toArray()
      .map((n) => n.toFixed(2))
      .join(',')
    canvas.dataset.bearing = yaw.toFixed(3)
    canvas.dataset.x = body.position.x.toFixed(2)
    canvas.dataset.z = body.position.z.toFixed(2)
    canvas.dataset.walking = String(walking || keys.size > 0)
  }
  function draw(now: number) {
    frame = 0
    if (disposed || !visible) return
    const dt = Math.min(0.07, (now - last) / 1000)
    last = now
    elapsed += dt
    const moving = move(dt)
    const easing = reduce ? 1 : 1 - Math.exp(-dt * 6.6)
    yaw += arc(yaw, heading) * easing
    body.rotation.y += arc(body.rotation.y, facing) * Math.min(1, easing * 2)
    walker.pose(elapsed, metres, moving)
    compose()
    renderer.render(scene, camera)
    project()
    if (
      moving ||
      Math.abs(arc(yaw, heading)) > 0.002 ||
      Math.abs(arc(body.rotation.y, facing)) > 0.005
    )
      wake()
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = map ? 53 : clamp(55 / Math.sqrt(camera.aspect), 48, 70)
    camera.updateProjectionMatrix()
    wake()
  }
  function scale(n: number) {
    zoom = clamp(zoom * n, 0.66, 1.65)
    wake()
  }
  const unbind = controls(canvas, {
    keys,
    refresh: wake,
    click: aim,
    scale,
    rotate: (x, y) => {
      if (map) return
      heading -= x * 0.006
      pitch = clamp(pitch + y * 0.004, -0.15, 1.04)
      wake()
    },
  })
  const size = new ResizeObserver(resize)
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) wake()
    else keys.clear()
  })
  size.observe(canvas)
  watch.observe(canvas)
  resize()
  function mode(value: boolean) {
    map = value
    zoom = 1
    resize()
  }
  function dispose() {
    disposed = true
    cancelAnimationFrame(frame)
    unbind()
    watch.disconnect()
    size.disconnect()
    walker.dispose()
    space.dispose()
    sun.shadow.dispose()
    release(scene)
    renderer.dispose()
  }
  return { display, visit, reset, mode, scale, dispose }
}
