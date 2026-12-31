import { Group } from 'three'
import { marketSquare, facade } from '$lib/scenery/kurta/marketSquare'
import { shopSet } from '$lib/scenery/kurta/shopSet'
import { SetBuilder } from '$lib/scenery/kurta/scenery'
import type { Layout } from './site'
import type { Point } from '../metres'

function aisle(x: number, z: number) {
  if (Math.abs(x) > 5 || Math.abs(z) > 6.1) return false
  if (Math.abs(x + 0.94) < 0.6 && Math.abs(z - 0.61) < 0.84) return false
  return Math.abs(Math.abs(x) - 2.54) > 0.8 || Math.abs(z + 0.7) > 4.47
}
function lanes({ x, z }: Point) {
  if (x > 150) return aisle(x - 200, z)
  if (Math.abs(x) > 8.95 || z < -9.48 || z > 11.8) return false
  if (Math.abs(Math.abs(x) - 2.86) < 0.42 && [-8, 1, 9].some((a) => Math.abs(a - z) < 0.42))
    return false
  return ![-6, -1.33, 3.34, 8.01].some(
    (a) => Math.abs(Math.abs(x) - 4.85) < 2.33 && Math.abs(a - z) < 2.18,
  )
}
export function nancha(root: Group): Layout {
  const market = new Group(),
    shop = new Group()
  marketSquare(market)
  const b = new SetBuilder()
  b.block(0x9b947e, [0, -0.38, 0], { size: [320, 0.42, 320] })
  for (let i = 0; i < 78; i++) {
    const a = i * 2.4,
      r = 29 + b.rand() * 38,
      h = 4 + b.rand() * 10
    const x = r * Math.sin(a),
      z = r * Math.cos(a)
    b.block([0xbaa084, 0xd1bb93, 0xbfb8a7][i % 3]!, [x, h / 2 - 0.2, z], { size: [7, h, 7] })
    b.block(0x706459, [x, h - 0.16, z], { size: [7.36, 0.35, 7.36] })
    for (let y = 2; y < h - 1; y += 2.6)
      for (const u of [-2, 0, 2])
        b.block(0x4c6061, [x + u, y, z + 3.5], { size: [1.05, 1.43, 0.12] })
  }
  for (let i = -3; i <= 3; i++)
    if (i !== 0) facade(market, [i * 5.96, 15], { yaw: Math.PI, index: i + 4 })
  b.mount(market, 'Nancha · quartier marchand')
  shopSet(shop, true)
  const walls = new SetBuilder()
  for (const s of [-1, 1]) walls.block(0xcabda6, [s * 6.92, 1.96, 0], { size: [0.2, 4, 14] })
  walls.mount(shop, 'Nancha · murs latéraux')
  shop.position.x = 200
  root.add(market, shop)
  return {
    source: 'nancha',
    extent: 64,
    accepts: lanes,
    frame(camera, v) {
      const inside = v.x > 150
      shop.visible = inside && v.height < 5
      market.visible = !shop.visible
      if (inside && !shop.visible) {
        camera.position.set(0, v.height, 7)
        camera.rotation.y = 0
      }
    },
    stops: [
      { label: ['Square', 'Place'], x: 0, z: 7, yaw: Math.PI, look: -0.15 },
      { label: ['Market stalls', 'Étals'], x: 0.23, z: 0.6, yaw: 2, look: 0.08 },
      { label: ['Department store', 'Grand magasin'], x: 200, z: 5.72, yaw: Math.PI, look: 0.05 },
      { label: ['Toy aisle', 'Rayon des jouets'], x: 200.32, z: 0.3, yaw: 1.75, look: 0.12 },
    ],
  }
}
