// Two straight lanes connected by tangent semicircles. Each half-lap spans three fronts.
const radius = 1.2
const end = (36 - Math.PI * radius) / 2
export function lane(distance: number) {
  const d = (((distance + end) % 72) + 72) % 72
  const side = d < 36 ? 1 : -1
  const z = (d % 36) - end
  const turn = Math.max(0, z - end) / radius
  return {
    x: side * radius * Math.cos(turn),
    z: side * (Math.min(z, end) + radius * Math.sin(turn)),
    yaw: (side === 1 ? 0 : Math.PI) - turn,
  }
}
