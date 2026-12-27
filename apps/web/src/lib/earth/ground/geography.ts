import type { Anchor, Region } from '../nature/region'
import { radius, span, vertical } from '../projection-scale'
import { regionalZoom, smooth } from '../urban/approach'
import type { Visitor } from './arrival'
import type { Original } from './originals'
import type { PerspectiveCamera } from 'three'

// One metric frame for the atlas, independent of the size of the authored set.
export const meridian = 130000
export function coordinates(anchor: Anchor, east: number, south: number) {
  const [u, v] = anchor.at
  const aspect = anchor.region.flat ? 0.6 : vertical / (span * Math.cos((v - 0.5) * vertical))
  return [u + (east * aspect) / meridian, v + south / meridian] as const
}

export function approachHeight(anchor: Anchor, camera: PerspectiveCamera, level: number) {
  const zoom = regionalZoom(anchor) ? 36 + (level - 20) / 1.25 : level
  const r = radius(
    { width: camera.aspect, height: 1 },
    { zoom, x: 0, y: 0, flat: !!anchor.region.flat },
  )
  const scale = r * (anchor.region.flat ? 1.2 : vertical)
  return meridian / (2 * scale * Math.tan((camera.fov * Math.PI) / 360))
}

// At the first visible frame one metre projects to the same number of pixels
// in both canvases. Converge on the actual visitor before the close flyover.
export function align(
  camera: PerspectiveCamera,
  anchor: Anchor,
  site: { model: Original; level: number },
) {
  const { model, level } = site
  const weight = 1 - smooth(24, 36, level)
  if (!weight) return
  const [x, z] = model.at
  const p = camera.position
  const high = Math.max(p.y, approachHeight(anchor, camera, Math.max(24, level)))
  p.y = Math.expm1(Math.log1p(Math.max(0, p.y)) * (1 - weight) + Math.log1p(high) * weight)
  p.x += (x - p.x) * weight
  p.z += (z - p.z) * weight
  const rotation = camera.rotation
  const turn = Math.atan2(Math.sin(rotation.y), Math.cos(rotation.y))
  rotation.set(
    rotation.x * (1 - weight) - (Math.PI / 2) * weight,
    turn * (1 - weight),
    rotation.z * (1 - weight),
    'YXZ',
  )
}

type ReturnPoint = Visitor & { look: number }
const visits = new WeakMap<Region, Map<string, ReturnPoint>>()
export function returnPoint(anchor: Anchor, source: string) {
  const points = visits.get(anchor.region) ?? new Map<string, ReturnPoint>()
  visits.set(anchor.region, points)
  const key = anchor.id + '/' + source
  return {
    restore(v: Visitor, model: Pick<Original, 'accepts' | 'look'>) {
      const saved = points.get(key)
      if (!saved || !model.accepts(saved)) return model.look ?? 0
      const { x, z, yaw, walked, look } = saved
      Object.assign(v, { x, z, yaw, walked })
      return look
    },
    save(v: Visitor, look: number) {
      points.delete(key)
      points.set(key, { ...v, look })
      if (points.size > 196) points.delete(points.keys().next().value!)
    },
  }
}
