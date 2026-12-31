import type * as Three from 'three'
import { BanquetDetailBuilder } from '../tour/banquetDetailBuilder'
import { dressRoundHatch } from '../tour/podCabinEquipment'
import type { Structure } from '@black-whale/scene-kit/tour/types'

export const LIFEBOAT_BAY = 'tier-1-lifeboats-port'

export function buildLaunchPod(THREE: typeof Three, placement: Structure) {
  const root = new THREE.Group()
  root.name = placement.id + '-launch-pod'
  const [length, width] = placement.size
  const radius = width * 0.55
  const into = new BanquetDetailBuilder(THREE)
  const body = new THREE.SphereGeometry(1, 40, 20).scale(length * 0.5, 1.27, radius)
  into.add(body, { at: [0, 1.58, 0], colour: 0xd8d0c1 })
  const alongHull = [-length * 0.32, length * 0.32]
  for (const x of alongHull) {
    const profile = Math.sqrt(1 - (x / (length / 2)) ** 2)
    into.add(new THREE.TorusGeometry(1, 0.018, 5, 36).scale(radius * profile, 1.27 * profile, 1), {
      at: [x, 1.58, 0],
      rotation: [0, Math.PI / 2, 0],
      colour: 0x83837e,
    })
  }
  root.add(into.finish('capsule-hull'))
  const supports = new BanquetDetailBuilder(THREE)
  for (const x of [-length * 0.24, length * 0.25]) {
    supports.box([0.86, 0.32, 2.3], { at: [x, 0.16, 0], colour: 0x4e535a })
    for (const side of [-1, 1]) {
      supports.box([0.8, 0.44, 0.18], {
        at: [x, 0.36, side * 0.81],
        rotation: [side * 0.29, 0, 0],
        colour: 0x747175,
      })
      supports.box([0.21, 0.065, 0.19], { at: [x, 0.032, side * 1.09], colour: 0x8d8172 })
    }
  }
  const cradle = supports.finish('launch-cradle')
  root.add(cradle)
  const hatchAt = [-1.94, radius * 0.96] as const
  const fixed = new BanquetDetailBuilder(THREE)
  dressRoundHatch({ into: fixed, floor: 0.13, at: hatchAt })
  const closed = fixed.finish('closed-pod-hatch')
  root.add(closed)
  return { root, cradle, closed, hatchAt }
}
