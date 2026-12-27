import {
  CapsuleGeometry,
  Color,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  type Scene,
} from 'three'
import { hash } from '../nature/field'
import type { Original } from './originals'
import type { Eye } from './render'
import { terrain } from '../terrain'
import type { LocatedCity } from '../urban/cache'

type Route = { x: number; z: number; dx: number; dz: number; phase: number }
function walkable(model: Original, route: Route) {
  let last = 0
  for (let i = 0; i <= 40; i++) {
    const t = i / 40
    const p = { x: route.x + route.dx * t, z: route.z + route.dz * t }
    if (!model.accepts(p)) return false
    const y = model.floor?.(p) ?? 0
    if (!Number.isFinite(y) || (i > 0 && Math.abs(y - last) > 0.18)) return false
    last = y
  }
  return true
}
// Probe the local collision and floor functions, never an inferred street grid.
export function footpaths(model: Original, seed: number) {
  const [x, z, yaw] = model.at,
    paths: Route[] = []
  for (let i = 0; i < 36 && paths.length < 6; i++) {
    const a = hash(seed, i) * 6.28,
      r = 5 + hash(i, seed) * 18
    const heading = yaw + ((i % 2) * Math.PI) / 2
    const path = {
      x: x + Math.sin(a) * r,
      z: z + Math.cos(a) * r,
      dx: Math.sin(heading) * 9,
      dz: Math.cos(heading) * 9,
      phase: hash(i, seed + 7) * 6.28,
    }
    if (walkable(model, path)) paths.push(path)
  }
  return paths
}
function population(city: LocatedCity, model?: Original) {
  if (!model || model.nav || model.indoor || model.extent < 60) return []
  const seed = city.s.seed
  if ([47, 53, 54, 114, 115, 116, 117].includes(seed)) return []
  const kind = terrain(city.anchor?.id ?? 'he-' + seed)
  return ['town', 'port', 'palace'].includes(kind) ? footpaths(model, seed) : []
}
export function localLife(scene: Scene, city: LocatedCity, model?: Original) {
  const paths = population(city, model)
  const mesh = new InstancedMesh(
    new CapsuleGeometry(0.5, 0.8, 3, 7).scale(1, 1 / 1.8, 1),
    new MeshLambertMaterial(),
    paths.length * 7,
  )
  mesh.frustumCulled = false
  const m = new Matrix4(),
    tint = new Color()
  let n = 0
  if (paths.length) scene.add(mesh)
  function box(pos: [number, number, number], size: [number, number, number], color: number) {
    m.makeScale(...size).setPosition(...pos)
    mesh.setMatrixAt(n, m)
    mesh.setColorAt(n++, tint.set(color))
  }
  function person(path: Route, time: number, index: number) {
    const phase = time * 0.29 + path.phase,
      t = 0.5 + 0.5 * Math.sin(phase)
    const x = path.x + t * path.dx,
      z = path.z + t * path.dz
    const y = model?.floor?.({ x, z }) ?? 0
    const stride = 0.14 * Math.sin(t * 35) * Math.abs(Math.cos(phase))
    const coat = [0x944834, 0x325473, 0x567565, 0xb28c58][index % 4]!
    box([x, y + 1.09, z], [0.4, 0.67, 0.26], coat)
    box([x, y + 1.54, z], [0.245, 0.32, 0.24], 0xb28261)
    box([x, y + 1.665, z], [0.26, 0.15, 0.25], 0x352922)
    for (const side of [-1, 1]) {
      const d = side * stride
      const alongX = path.dx / 9,
        alongZ = path.dz / 9
      box(
        [x + side * 0.11 * alongZ + d * alongX, y + 0.39, z - side * 0.11 * alongX + d * alongZ],
        [0.16, 0.78, 0.18],
        0x293443,
      )
      box(
        [x + side * 0.23 * alongZ - d * alongX, y + 1.12, z - side * 0.23 * alongX - d * alongZ],
        [0.115, 0.55, 0.16],
        coat,
      )
    }
  }
  return {
    frame(v: Eye) {
      if (!paths.length) return
      n = 0
      for (const [i, p] of paths.entries()) {
        if (Math.hypot(p.x - v.x, p.z - v.z, v.height) > 95) continue
        person(p, v.seconds ?? 0, i)
      }
      mesh.count = n
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    },
    dispose() {
      mesh.removeFromParent()
      mesh.dispose()
      mesh.geometry.dispose()
      mesh.material.dispose()
    },
  }
}
