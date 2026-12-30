import type { Exhibitor } from './catalog'

export const bounds = { x: 5.48, front: -5.85, back: 8.3 }

function stand(x: number, z: number, angle: number) {
  const yaw = (angle * Math.PI) / 180
  // Stand left of the sightline so the avatar leaves the poster caption readable.
  const stop = {
    x: x + Math.sin(yaw) * 3.65 - Math.cos(yaw) * 1.25,
    z: Math.min(bounds.back - 0.1, z + Math.cos(yaw) * 3.65 + Math.sin(yaw) * 1.25),
  }
  return { x, z, yaw, stop }
}
export const stands = [
  stand(0, -9, 0),
  stand(-4.83, -7.76, 32),
  stand(4.83, -7.76, -32),
  stand(-7.3, -3.3, 90),
  stand(7.3, -3.3, -90),
  stand(-7.3, 2, 90),
  stand(7.3, 2, -90),
  stand(-7.3, 7.3, 90),
  stand(7.3, 7.3, -90),
]
export function exhibition<T extends Exhibitor>(artists: T[], anchor: number, room: number) {
  const start = anchor + room * stands.length
  const count = Math.max(0, Math.min(artists.length - room * stands.length, stands.length))
  return Array.from({ length: count }, (_, i) => artists[(start + i) % artists.length])
}
export function nearest(x: number, z: number) {
  return stands.findIndex((s) => Math.hypot(s.stop.x - x, s.stop.z - z) < 1.17)
}
