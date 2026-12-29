import * as T from 'three'
import { architecture } from './architecture'
import { metres, paths, plank, release, Solids, type Plan } from './geometry'
import { passenger } from './passenger'
import { heading, position, shortestTurn, travelDistance, type Leg } from '../travel'
import type { Stop } from '../model'
import type { Point } from '../projection'

export type Framing = 'stop' | 'route' | 'deck'
export type Stage = {
  plan: Plan
  current: Stop
  leg: Leg
  color: string
  tracks: { via: Point[]; tint: string }[]
  pins: Point[]
  points: Point[]
}
export type Viewport = { w: number; h: number; inset: number; top: number; bottom: number }
export type View = { mode: Framing; detail: boolean; yaw: number; pitch: number; zoom: number }
export type Overlay = { x: number; y: number; visible: boolean }
export type Projection = {
  playing: boolean
  camera: { x: number; z: number }
  actor: { x: number; z: number }
  at: Overlay
  markers: Overlay[]
  azimuth: number
  distance: number
}
type Position = { progress: number; playing: boolean }
const radians = Math.PI / 180

function trails(stage: Stage) {
  const batch = new Solids()
  for (const trail of stage.tracks) {
    const color = new T.Color(trail.tint)
    const points = trail.via.map(metres)
    for (let i = 1; i < points.length; i++) {
      const span = plank(points[i - 1], points[i])
      span(batch, { depth: 0.125, height: 0.01, y: 0.036, tint: color.getHex() })
      span(batch, { depth: 0.034, height: 0.01, y: 0.043, tint: 0xfff0cc })
    }
  }
  return batch.build(new T.MeshBasicMaterial())
}

function sun() {
  const light = new T.DirectionalLight(0xffe6c6, 2.1)
  light.castShadow = true
  light.shadow.mapSize.set(1024, 1024)
  Object.assign(light.shadow.camera, {
    left: -19,
    right: 19,
    top: 19,
    bottom: -19,
    near: 1,
    far: 90,
  })
  light.shadow.camera.updateProjectionMatrix()
  light.shadow.bias = -0.0002
  light.shadow.normalBias = 0.018
  return light
}

function bounds(points: T.Vector2[], aspect: number) {
  const box = new T.Box2().setFromPoints(points)
  const size = box.getSize(new T.Vector2())
  const mid = box.getCenter(new T.Vector2())
  return {
    center: new T.Vector3(mid.x, 0, mid.y),
    radius: Math.max(14, (Math.hypot(size.x, size.y) * 1.45) / Math.min(1, aspect)),
  }
}

function placeEye(
  camera: T.PerspectiveCamera,
  focus: T.Vector3,
  orbit: { yaw: number; pitch: number; distance: number },
) {
  const { yaw, pitch, distance } = orbit
  const flat = distance * Math.cos(pitch)
  camera.position
    .set(Math.sin(yaw) * flat, distance * Math.sin(pitch), Math.cos(yaw) * flat)
    .add(focus)
  camera.lookAt(focus)
  camera.updateMatrixWorld()
}

export function createScene(
  canvas: HTMLCanvasElement,
  gl: WebGL2RenderingContext,
  report: (p: Projection) => void,
) {
  const renderer = new T.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: false })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(42, 1, 0.15, 2400)
  scene.background = new T.Color(0x0d202b)
  const fog = new T.FogExp2(0x102937, 0.028)
  scene.fog = fog
  const key = sun()
  const fill = new T.HemisphereLight(0xd5edff, 0xd3c2a8, 1.68)
  const local = new T.PointLight(0xffd69a, 15, 7, 1.7)
  const aim = new T.Vector3()
  const target = new T.Vector3()
  const origin = new T.Vector3()
  const eye = { yaw: 0.25, pitch: 32 * radians, distance: 7 }
  scene.add(key, key.target, fill, local)
  let stage: Stage, viewport: Viewport, view: View
  let clock: Position = { playing: false, progress: 0 }
  let deck: ReturnType<typeof architecture>
  let walker: ReturnType<typeof passenger>
  let line: ReturnType<typeof trails>
  let previous = 0,
    frame = 0,
    seconds = 0,
    cut = true,
    dirty = true
  let pivot = 0.25
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let overview: ReturnType<typeof bounds>
  function resize(next: Viewport) {
    viewport = next
    const { w, h, inset, top, bottom } = next
    renderer.setPixelRatio(Math.min(1.7, window.devicePixelRatio, Math.sqrt(2300000 / (w * h))))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.setViewOffset(w, h, -inset / 2 + 12, (bottom - top) / 2, w, h)
    camera.updateProjectionMatrix()
    if (stage && view) frameArea()
    request()
  }
  function frameArea() {
    const { w, h, inset, top, bottom } = viewport
    const points = view.mode === 'deck' ? paths(stage.plan.hull)[0] : stage.points.map(metres)
    overview = bounds(points, Math.max(w - inset, 180) / Math.max(190, h - top - bottom))
    overview.radius *= h / Math.max(190, h - top - bottom - 80)
  }
  function loadDeck(plan: Plan) {
    if (stage?.plan === plan) return false
    if (deck) release(deck.root)
    deck = architecture(plan, target)
    scene.add(deck.root)
    return true
  }
  function placePassenger(next: Stage) {
    const changed = loadDeck(next.plan)
    const replace = stage?.current.id !== next.current.id || stage.color !== next.color
    if (replace) {
      walker?.dispose()
      walker = passenger(next.current, next.color)
      scene.add(walker.root)
    }
    const p = metres(next.current.pin!)
    const jump = walker.root.position.distanceTo(new T.Vector3(p.x, 0, p.y)) > 0.8
    cut = changed || replace || jump
    if (cut) {
      pivot = 0.25
      walker.root.rotation.y = pivot
    }
  }
  function prepare(next: Stage) {
    placePassenger(next)
    if (line) release(line)
    stage = next
    line = trails(stage)
    scene.add(line)
    dirty = true
    if (view && viewport) frameArea()
    request()
  }
  function controls(next: View) {
    view = next
    if (stage && viewport) frameArea()
    request()
  }
  function project(v: T.Vector3): Overlay {
    const p = v.clone().project(camera)
    return {
      x: ((1 + p.x) * viewport.w) / 2,
      y: ((1 - p.y) * viewport.h) / 2,
      visible: p.z >= -1 && p.z < 1,
    }
  }
  function present(distance: number) {
    const markers = stage.pins.map((p) => {
      const q = metres(p)
      return project(new T.Vector3(q.x, 0.16, q.y))
    })
    report({
      playing: clock.playing,
      camera: { x: camera.position.x, z: camera.position.z },
      actor: { x: origin.x, z: origin.z },
      at: project(origin.clone().add(new T.Vector3(0, 2.14, 0))),
      markers,
      azimuth: eye.yaw / radians,
      distance,
    })
  }
  function turn(dt: number, distance: number) {
    const { leg } = stage
    const yaw = heading(leg, distance, 0.64)
    const direction = heading(leg, distance, 2.2) + Math.PI
    const previousYaw = walker.root.rotation.y
    walker.root.rotation.y = blendAngle(previousYaw, yaw, cut ? 1 : 1 - Math.exp(-dt * 15))
    pivot = blendAngle(pivot, direction, cut ? 1 : 1 - Math.exp(-dt * 4.2))
  }
  function move(dt: number) {
    const { leg, current } = stage
    const distance = travelDistance(leg, clock.progress)
    const point = metres(position(leg, distance) ?? current.pin!)
    origin.set(point.x, 0.01, point.y)
    walker.root.position.copy(origin)
    target.copy(origin).y = 0.91
    if (clock.playing || dirty) {
      if (leg.length && (clock.playing || clock.progress > 0)) turn(dt, distance)
      walker.pose(seconds, distance, distance > 0 && distance < leg.length)
      dirty = false
    }
    return distance
  }
  function orient(dt: number) {
    const follow = view.mode === 'stop'
    const focus = follow ? target : overview.center
    const distance = follow ? 7.2 : overview.radius
    const yaw = follow ? pivot + view.yaw : view.yaw
    const pitch = follow ? view.pitch : Math.min(1.52, view.pitch + 0.62)
    const fraction = cut || reduced.matches ? 1 : 1 - Math.exp(-dt * 7.5)
    aim.lerp(focus, follow && aim.distanceTo(focus) < 2 ? 1 : fraction)
    eye.yaw = blendAngle(eye.yaw, yaw, fraction)
    eye.pitch += (pitch - eye.pitch) * fraction
    const radius = distance / view.zoom
    eye.distance += (radius - eye.distance) * fraction
    camera.near = Math.max(0.15, eye.distance * 0.025)
    camera.far = Math.max(600, eye.distance * 2.5)
    camera.updateProjectionMatrix()
    placeEye(camera, aim, eye)
    fog.density = Math.min(0.034, 0.32 / eye.distance)
    return (
      Math.abs(radius - eye.distance) +
      Math.abs(eye.pitch - pitch) +
      Math.abs(shortestTurn(eye.yaw, yaw) - eye.yaw) +
      aim.distanceTo(focus)
    )
  }
  function draw(now: number) {
    frame = 0
    if (!stage || !viewport || !view) return
    const dt = Math.min(0.1, Math.max(0, (now - previous) / 1000))
    previous = now
    seconds += dt
    const distance = move(dt)
    const delta = orient(dt)
    cut = false
    key.position.copy(aim).add(new T.Vector3(-12, 23, -7))
    key.target.position.copy(aim)
    local.position.copy(origin).add(new T.Vector3(0, 3.8, 0))
    deck.detail.visible = view.detail
    renderer.render(scene, camera)
    present(distance)
    if (delta > 0.001) request()
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function advance(next: Position) {
    if (!next.playing && clock.playing && view.mode === 'stop') {
      // Hold the exact bearing before the next orbit gesture.
      pivot = eye.yaw - view.yaw
    }
    if (!next.playing && next.progress !== clock.progress) {
      dirty = true
      cut = true
    }
    clock = next
    request()
  }
  return {
    resize,
    prepare,
    controls,
    advance,
    dispose() {
      cancelAnimationFrame(frame)
      walker?.dispose()
      if (deck) release(deck.root)
      if (line) release(line)
      key.shadow.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

function blendAngle(from: number, to: number, t: number) {
  return from + (shortestTurn(from, to) - from) * t
}
