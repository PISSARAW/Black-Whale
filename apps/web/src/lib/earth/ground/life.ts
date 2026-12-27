import type { Scene } from 'three'
import { isCity } from './neighborhood/profiles'
import { pedestrians, type Route } from './street/pedestrians'
import { hash } from '../nature/field'
import type { Original } from './originals'

import { terrain } from '../terrain'
import type { LocatedCity } from '../urban/cache'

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
function population(city: LocatedCity, model: Original) {
  const seed = city.s.seed
  if ([47, 53, 54].includes(seed))
    return Array.from({ length: 26 }, (_, i) => ({
      x: (i % 2 ? 1 : -1) * (8.15 + (i % 3) * 0.18),
      z: -32,
      dx: 0,
      dz: 66,
      phase: i * 2.4,
    }))
  if ([114, 115, 116, 117].includes(seed)) return []
  const kind = terrain(city.anchor?.id ?? 'he-' + seed)
  return isCity(seed) || ['town', 'port', 'palace'].includes(kind) ? footpaths(model, seed) : []
}
export function localLife(scene: Scene, city: LocatedCity, model?: Original) {
  if (!model || model.nav || model.indoor || model.extent < 60) return
  const paths = population(city, model)
  return paths.length ? pedestrians(scene, paths, model) : undefined
}
