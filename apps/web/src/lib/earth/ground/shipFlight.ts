import * as T from 'three'
import { floorOf, type TierPlan } from '../../tour/blueprint'
import type { Space } from '@black-whale/scene-kit/tour/types'
import type { Visitor } from './arrival'
import type { Point } from './metres'
import { stairMesh, stairProfile } from './shipStairs'
import { roomsAround } from './shipWalk'
import { smooth } from '../urban/approach'

type Landing = { plan: TierPlan; space: Space; point: Point }
type Start = Landing & {
  exterior?: T.Group
  rooms: ReturnType<typeof roomsAround>
  yaw: number
  auto: boolean
}

// Clip both floors at opposite ends of the flight. Keep both room sets live
// until the eye crosses a threshold, then restore their native coordinates.
function section(roots: T.Group[], plane: T.Plane) {
  const previous = new Map<T.Material, T.Plane[] | null>()
  for (const root of roots)
    root.traverse((o) => {
      if (!(o instanceof T.Mesh || o instanceof T.Line)) return
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (previous.has(m)) continue
        previous.set(m, m.clippingPlanes)
        m.clippingPlanes = [plane]
      }
    })
  return () =>
    previous.forEach((planes, m) => {
      m.clippingPlanes = planes
    })
}
function elevation(l: Landing) {
  return floorOf(l.space, l.plan.tier)
}
export function shipFlight(scene: T.Scene, start: Start, end: Landing) {
  const profile = stairProfile(elevation(end) - elevation(start))
  const mesh = stairMesh(profile)
  const axis = new T.Vector3(Math.sin(start.yaw), 0, Math.cos(start.yaw))
  const origin = new T.Vector3(start.point.x, 0, start.point.z)
  const entry = origin.clone().addScaledVector(axis, 0.8)
  const exit = entry.clone().addScaledVector(axis, profile.length)
  exit.y = profile.rise
  mesh.root.position.copy(entry)
  mesh.root.rotation.y = start.yaw
  scene.add(mesh.root)
  const dest = new T.Group()
  scene.add(dest)
  const rooms = roomsAround(dest)
  const at = rooms.land(end.plan, end.point, end.space)
  rooms.nearby(end.plan, end.space, at)
  rooms.show(1.65, at)
  const rotation = start.yaw - rooms.facing(end.space, at)
  dest.rotation.y = rotation
  dest.position.copy(exit).sub(new T.Vector3(at.x, 0, at.z).applyQuaternion(dest.quaternion))
  const restore = section(
    start.exterior ? [start.exterior] : start.rooms.roots(),
    new T.Plane().setFromNormalAndCoplanarPoint(axis.clone().negate(), entry),
  )
  const release = section(rooms.roots(), new T.Plane().setFromNormalAndCoplanarPoint(axis, exit))
  let auto = start.auto
  const length = profile.length + 0.8
  function distance(p: Point) {
    return (p.x - origin.x) * axis.x + (p.z - origin.z) * axis.z
  }
  function side(p: Point) {
    return (p.x - origin.x) * axis.z - (p.z - origin.z) * axis.x
  }
  function finish(v: Visitor, arrived: boolean) {
    restore()
    release()
    mesh.dispose()
    dest.removeFromParent()
    if (!arrived) {
      rooms.clear()
      return
    }
    const p = dest.worldToLocal(new T.Vector3(v.x, exit.y, v.z))
    v.x = p.x
    v.z = p.z
    v.yaw -= rotation
    start.rooms.clear()
    // Reparent without the temporary transform and keep the loaded meshes.
    for (const root of rooms.roots()) scene.add(root)
    rooms.rebase(scene)
    return rooms
  }
  function advance(v: Visitor, dt: number) {
    if (auto) {
      const step = Math.min(length - distance(v), dt * Math.max(2.4, length / 9))
      v.x += axis.x * step
      v.z += axis.z * step
      v.walked += step
    }
    const d = distance(v)
    const height = profile.height(d - 0.8)
    const pitch = -Math.atan2(profile.height(d + 0.9) - profile.height(d - 0.8), 1.7)
    return {
      height,
      pitch: pitch * Math.cos(v.yaw - start.yaw) * smooth(0, 1.3, d),
      d,
      arrived: d >= length - 0.001,
      back: d < -0.02,
    }
  }
  return {
    advance,
    finish,
    end,
    start: { x: origin.x, z: origin.z },
    profile,
    distance,
    length,
    manual() {
      auto = false
    },
    toggle() {
      auto = !auto
    },
    get auto() {
      return auto
    },
    accepts(p: Point) {
      return Math.abs(side(p)) < 0.92
    },
  }
}
