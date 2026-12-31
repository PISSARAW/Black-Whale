import { everywhere } from '../terrain'
import type { Atlas, Pin, Pose, Size } from '../types'
import type { Project } from '../sphere'

export type Approach = {
  pin: Pick<Pin, 'at' | 'id' | 'label' | 'estimated' | 'island' | 'survey'>
  dx: number
  dy: number
  zoom: number
}
export function smooth(a: number, b: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// Delay the street layer over the island to leave room for its regional roads.
type ZoomPin = Partial<Pick<Pin, 'id' | 'island'>>
export function regionalZoom(pin?: ZoomPin) {
  return pin?.island || pin?.id === 'he-066' || pin?.id?.startsWith('free-')
}
export function streetZoom(pin: ZoomPin, zoom: number) {
  return regionalZoom(pin) ? 20 + (zoom - 36) * 1.25 : zoom
}
function selected(pin: Pin, radius: number, chosen?: Pin | null) {
  return radius < 1e-6 && chosen?.id === pin.id
}
export function approach(atlas: Atlas) {
  const canRoam = (zoom: number) => zoom >= 34 && atlas.roam
  return (project: Project, view: { pose: Pose; size: Size; chosen?: Pin | null }) => {
    const { pose, size } = view
    if (pose.zoom < 15) return
    let nearest: { pin: Pin; dx: number; dy: number; zoom: number } | undefined
    let radius = Math.min(size.width, size.height) * 0.14
    for (const pin of atlas.pins) {
      const zoom = streetZoom(pin, pose.zoom)
      if (zoom < 15 && pose.zoom < 20) continue
      const p = project(pin.at)
      const dx = p.x - size.width / 2,
        dy = p.y - size.height / 2
      if (p.z <= 0 || Math.hypot(dx, dy) > radius) continue
      radius = Math.hypot(dx, dy)
      nearest = { pin, dx, dy, zoom }
      // A ship and its rooms, or two editions of the same site, can share one point.
      if (selected(pin, radius, view.chosen)) break
    }
    if (!nearest && canRoam(pose.zoom)) {
      return {
        pin: everywhere(atlas, pose),
        dx: 0,
        dy: 0,
        zoom: streetZoom({ island: true }, pose.zoom),
      }
    }
    return nearest
  }
}
// Interpolate in log altitude. Approach vertically over a walkable point so
// that even a narrow street never takes the eye through a neighbouring tower.
export function descentView(zoom: number) {
  const t = Math.max(0, Math.min(1, (zoom - 20) / 80))
  const rise = Math.expm1(Math.log(1401) * (1 - t))
  const lag = 65 * smooth(72, 200, rise) * (1 - smooth(200, 720, rise))
  return { rise, lag, pitch: Math.atan2(rise, 7 + lag) }
}
