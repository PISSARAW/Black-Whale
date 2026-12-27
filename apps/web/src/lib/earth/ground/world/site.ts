import type { Scene } from 'three'
import { landscapeView, type Site } from '../expedition/site'
import { yorbian, azian, ochima, begerosse } from './coasts'
import { minbo, kukanyu, saherta, kakin } from './capitals'
import { jappon, kotoritana, egypersia, yul, lubo } from './countries'
import { relief } from './relief'
// The atlas establishes the outlines. The walks are imagined local views,
// not surveyed positions of cities or replicas of the expedition sites.
const sites: Record<number, Site> = {
  1: ['yorbian', yorbian, -5, -0.17, 320],
  2: ['azian', azian, 3, -0.09, 270],
  3: ['minbo', minbo, -22, -0.17, 245],
  4: ['kukanyu', kukanyu, -22, -0.22, 255],
  5: ['saherta', saherta, -24, -0.49, 320],
  6: ['begerosse', begerosse, 1, -0.3, 245],
  7: ['ochima', ochima, -22, -0.08, 240],
  8: ['kakin', kakin, -22, -0.23, 270],
  9: ['jappon', jappon, -29, -0.13, 236],
  10: ['kotoritana', kotoritana, -24, -0.12, 225],
  11: ['egypersia', egypersia, -25, -0.2, 260],
  12: ['yul', yul, -22, -0.15, 13],
  13: ['lubo', lubo, -22, -0.1, 175],
}
export function worldSite(scene: Scene, id: number) {
  const site = sites[id]!
  const [name, build, z, look, extent] = site
  const mapped = id <= 8
  return landscapeView(
    scene,
    [
      name,
      (p) => {
        build(p)
        if (mapped) relief(p, id)
      },
      z,
      look,
      extent,
      mapped
        ? [
            { label: ['Panorama', 'Panorama'], x: 0, z, yaw: 0, look },
            { label: ['Map', 'Carte'], x: 4, z: -22.6, yaw: Math.PI, look: -0.06 },
          ]
        : undefined,
    ],
    { prefix: 'world', overcast: id === 13 },
  )
}
