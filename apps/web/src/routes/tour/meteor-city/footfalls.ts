import { Vector3, type Object3D, type PerspectiveCamera, type Scene } from 'three'
import { distance } from './roaming'
import { district, type Point, type Area } from './walking'
import type { Motion, Action } from './childMotion'

export type Ground = 'soil' | 'leaves' | 'metal' | 'wood' | 'stone' | 'gravel'
type Stride = { cycle: number; action: Action; ground: number }
export const strides = new WeakMap<Object3D, Stride>()
export interface ListenerFrame {
  camera: PerspectiveCamera
  area: Area
  place: string
  motion: Motion
  walking?: boolean
  fast: boolean
  player?: Object3D
}
export interface Impact {
  at: Vector3
  kind: Ground
  level: number
}

function forest(p: Point) {
  // The forest model is turned by half a turn in the shared street frame.
  const z = 66 - p.z,
    x = -p.x
  const centre = 0.72 * Math.sin((z + 10) * 0.108) + 0.3 * Math.sin(z * 0.21)
  const clearing = Math.hypot((x - 0.25) / 4.12, (z + 13.25) / 5.42)
  return clearing < 0.92 || Math.abs(x - centre) < (z > 7 ? 1.42 : 1.09) ? 'soil' : 'leaves'
}
const floors: Record<string, Ground> = {
  quartier: 'soil',
  abords: 'stone',
  eglise: 'stone',
  auditorium: 'wood',
  audiovisuel: 'wood',
  repetition: 'wood',
  usine: 'stone',
  decombres: 'gravel',
  cimetiere: 'leaves',
  'vallee-brumeuse': 'leaves',
}
export function surface(area: Area, p: Point, height: number): Ground {
  const place = district(area, p)
  if (place === 'foret') return height > 0.6 ? 'wood' : forest(p)
  if (place === 'decharge') return height > 0.055 ? 'metal' : 'gravel'
  return floors[place] ?? 'soil'
}
function flying(a: Action) {
  return a === 'jump' || a === 'climb'
}
export function contact(previous: Stride | undefined, current: Stride) {
  if (!previous || flying(current.action)) return 0
  if (flying(previous.action)) return 1.48
  if (current.action === 'idle' || current.cycle <= previous.cycle) return 0
  if (Math.floor(current.cycle * 2) === Math.floor(previous.cycle * 2)) return 0
  return current.action === 'run' ? 1.18 : 0.87
}

export function footfalls(scene: Scene) {
  const prior = new Map<Object3D, Stride>()
  let last: Point | undefined,
    cycle = 0
  function firstPerson(v: ListenerFrame) {
    const { position: p } = v.camera
    const moved = last ? distance(p, last) : 0
    last = { x: p.x, z: p.z }
    const air = v.motion.airborne || v.motion.grip
    if (!air) cycle += moved / (v.fast ? 3.5 : 1.74)
    const action: Action = air ? 'jump' : v.fast ? 'run' : 'walk'
    return { action, cycle, ground: v.motion.ground }
  }
  function update(v: ListenerFrame, emit: (impact: Impact) => void) {
    const active = new Set<Object3D>()
    function track(root: Object3D, step: Stride) {
      const self = root === v.player || root === v.camera
      if (!self && !root.visible) return
      if (distance(root.position, v.camera.position) > 12) return
      active.add(root)
      const force = contact(prior.get(root), step)
      prior.set(root, step)
      if (!force) return
      const at = root.position.clone()
      at.y = step.ground
      const foot = Math.floor(step.cycle * 2) % 2 ? 0.12 : -0.12
      at.x += Math.cos(root.rotation.y) * foot
      at.z -= Math.sin(root.rotation.y) * foot
      emit({ at, kind: surface(v.area, at, at.y), level: force * (self ? 0.36 : 0.27) })
    }
    if (!v.player) track(v.camera, firstPerson(v))
    for (const root of scene.children) {
      const stride = strides.get(root)
      if (stride) track(root, stride)
    }
    for (const root of prior.keys()) if (!active.has(root)) prior.delete(root)
  }
  function reset() {
    prior.clear()
    last = undefined
    cycle = 0
  }
  return { update, reset }
}
