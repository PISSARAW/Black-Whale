export const bays = 10
export const step = (2 * Math.PI) / bays
export const radius = 9.6
export const floorRadius = 6.38
export const wrap = (i: number, count: number) => ((i % count) + count) % count
export const arc = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a))

// Keep consecutive screens together even when the chapter limit closes some bays.
export function stop(index: number, offset = 0.88) {
  const theta = step * index
  return {
    x: Math.sin(theta) * 3.9 - Math.cos(theta) * offset,
    z: -Math.cos(theta) * 3.9 - Math.sin(theta) * offset,
  }
}
export function bySight(x: number, z: number, view: { angle: number; count: number }) {
  let nearest = 0
  let best = Infinity
  for (let i = 0; i < view.count; i++) {
    const bearing = Math.atan2(radius * Math.sin(i * step) - x, radius * Math.cos(i * step) + z)
    const d = Math.abs(arc(view.angle, bearing))
    if (d < best) {
      best = d
      nearest = i
    }
  }
  return nearest
}
