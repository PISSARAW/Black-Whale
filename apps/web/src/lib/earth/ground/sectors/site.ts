import type { Scene } from 'three'
import { sectorName } from '../../terrain'
import { landscapeView, type Site } from '../expedition/site'
import { coast, landing, mobius, sea } from './shores'
import { ai, brion, pap, zobae } from './traces'
import { wild, wood, hellbell } from './forest'
const sites: Record<string, Site> = {
  ai: ['ai', ai, -15, 0.21, 180],
  brion: [
    'brion',
    brion,
    -13,
    -0.24,
    410,
    [
      { label: ['Inner court', 'Cour centrale'], x: 0, z: -13, yaw: 0, look: -0.24 },
      { label: ['Galleries', 'Galeries'], x: 0, z: 21, yaw: 1.28, look: -0.12 },
    ],
  ],
  coast: ['coast', coast, -24, -0.21, 225],
  hellbell: ['hellbell', hellbell, -20, -0.08, 197],
  landing: [
    'landing',
    landing,
    -23,
    -0.1,
    220,
    [
      { label: ['Pier', 'Ponton'], x: 0, z: -23, yaw: 0, look: -0.1 },
      { label: ['Beach', 'Plage'], x: 0, z: 13, yaw: Math.PI, look: 0.04 },
    ],
  ],
  mobius: ['mobius', mobius, 1.65, 0.19, 310],
  pap: ['pap', pap, -16, -0.16, 156],
  sea: ['sea', sea, -1, -0.19, 260],
  wild: ['wild', wild, -23, -0.23, 255],
  wood: ['wood', wood, -31, -0.02, 265],
  zobae: ['zobae', zobae, -18, -0.11, 190],
}
export function sectorSite(scene: Scene, id: number) {
  const name = sectorName(id)!
  return landscapeView(scene, sites[name]!, {
    prefix: 'sector',
    overcast: ['sea', 'ai', 'hellbell'].includes(name),
    center: ['brion', 'landing'].includes(name),
  })
}
