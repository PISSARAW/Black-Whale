import type { Point } from '../metres'
import { homes, villageHomes } from '$lib/scenery/kurta/villageHomes'
import { batch } from '$lib/scenery/kurta/forms'
import { villageDetail } from '$lib/scenery/kurta/dressing'
import { terrain, departureGrove, trailHeight } from '$lib/scenery/kurta/terrain'
import { Group } from 'three'
import { SetBuilder, wood, brass } from '$lib/scenery/kurta/scenery'
import type { Layout } from './site'
const trunks = [
  [-4.7, 3.3, 0.81],
  [4.3, 2, 0.73],
  [-5.65, -4, 0.71],
  [3.35, -7, 0.65],
] as const
function inClearing({ x, z }: Point) {
  if (z > 7) return z < 23 && Math.abs(x) < 1.17
  if (Math.hypot(x, z) > 8.4) return false
  const path = 0.42 * Math.sin(((z + 1.42) * 0.5) / 0.9)
  if (z > -1.7 && z < 6.2 && (z < 0.7 || z > 5.5) && Math.abs(Math.abs(x - path) - 2.34) < 0.35)
    return false
  return (
    !homes.some(([a, b, r]) => Math.hypot(x - a, z - b) < 2.7 * r + 0.22) &&
    !trunks.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.22)
  )
}
export function village(root: Group): Layout {
  terrain(root, false)
  departureGrove(root)
  villageDetail(root, true)
  const land = new Group()
  villageHomes(land)
  batch(land)
  root.add(land)
  const b = new SetBuilder()
  for (const s of [-1, 1])
    for (const z of [6.45, 10, 15, 20]) {
      const x = s * 1.68,
        y = trailHeight(x, z)
      b.post(wood, [x, y + 0.72, z], { radius: 0.07, height: 1.58 })
      b.post(brass, [x, y + 1.48, z], { radius: 0.21, height: 0.1 })
      b.glow(0xffdb8b, [x, y + 1.68, z], [0.23, 0.32, 0.23])
      b.post(0x305958, [x, y + 1.92, z], { radius: 0.31, height: 0.19, top: 0.04 })
      for (const a of [-0.12, 0.12])
        for (const c of [-0.12, 0.12])
          b.post(wood, [x + a, y + 1.68, z + c], { radius: 0.019, height: 0.34 })
    }
  for (let i = 0; i < 240; i++) {
    const z = b.rand() * 23 - 1,
      x = b.rand() * 2.2 - 0.8
    b.stone(i % 2 ? 0xa58660 : 0xc2a275, [x, trailHeight(x, z), z], { size: [0.07, 0.025, 0.044] })
  }
  b.mount(root, 'Sentier du départ')
  return {
    source: 'village',
    extent: 58,
    accepts: inClearing,
    floor: (p) => trailHeight(p.x, p.z),
    stops: [
      { label: ['Village', 'Village'], x: 0, z: 7, yaw: Math.PI, look: -0.07 },
      { label: ['Clearing', 'Clairière'], x: 0, z: 2.6, yaw: 4.39, look: -0.1 },
      { label: ['Departure trail', 'Sentier du départ'], x: 0, z: 8.2, yaw: 0, look: 0.02 },
      { label: ['Edge of the woods', 'Lisière'], x: 0, z: 17, yaw: Math.PI, look: 0.06 },
    ],
  }
}
