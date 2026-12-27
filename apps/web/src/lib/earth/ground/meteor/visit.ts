import type { Original, ViewStop } from '../originals'
import { lanes, inside } from '../../../../routes/tour/meteor-city/walking'
import type { Point } from '../metres'

const stops: Record<string, ViewStop> = {
  quartier: { label: ['Market street', 'Rue du marché'], x: 0, z: 9, yaw: Math.PI, look: -0.065 },
  abords: { label: ['Church square', 'Parvis'], x: 0, z: -17, yaw: Math.PI, look: -0.19 },
  eglise: { label: ['Nave', 'Nef'], x: 0, z: -38.7, yaw: Math.PI, look: -0.12 },
  decharge: { label: ['Junkyard', 'Décharge'], x: -0.54, z: 16, yaw: 0.065, look: -0.055 },
  tapes: { label: ['VHS tapes', 'Cassettes VHS'], x: 1.55, z: 23.85, yaw: 0.59, look: 0.48 },
  ridge: { label: ['Scrap heap', 'Tas d’Uvô'], x: 0, z: 26.2, yaw: 0.98, look: -0.28 },
}
export function itinerary(key: string, late: boolean) {
  if (!late) return []
  const route = ['quartier', 'abords', 'eglise', 'decharge', 'tapes', 'ridge']
  const i = route.indexOf(key)
  return [...route.slice(i), ...route.slice(0, i)].map((k) => stops[k]!)
}
export function street(p: Point, late: boolean) {
  if (!late) return Math.abs(p.x) < 2.85 && Math.abs(p.z) < 13
  if (p.z < -51 || p.z > 44 || Math.abs(p.x) > 4.65) return false
  if (p.z < -36.1 && p.z > -38.2 && Math.abs(p.x) > 0.88) return false
  return lanes.city.some((r) => inside(p, r))
}

// Tilt the flyover towards the dome or the salvage road, keeping the visitor
// in the foreground. Preserve free head movement on the ground.
export const panorama: NonNullable<Original['frame']> = (camera, v) => {
  const t = Math.min(1, Math.max(0, (v.height - 5) / 16))
  if (!t) return
  camera.position.x -= Math.sin(v.yaw) * t * 9
  camera.position.z -= Math.cos(v.yaw) * t * 9
  camera.rotation.set(-v.pitch * (1 - t) - 0.68 * t, v.yaw + Math.PI, v.roll, 'YXZ')
}
