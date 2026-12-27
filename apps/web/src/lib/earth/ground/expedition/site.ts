import { type Scene, Mesh, ShaderMaterial } from 'three'
import { smooth } from '../../urban/approach'
import type { Original, ViewStop } from '../originals'
import { sceneryView } from '../sceneryView'
import { District } from '../york/city'
import { agency, archive, hotel } from './agency'
import { lake, boundary, relay, landing } from './water'
import { dark, forest, gate, pap, swamp, spring, harvest } from './wild'
import { ruins } from './ruins'
export type Site = [
  name: string,
  build: (p: District) => void,
  z: number,
  look: number,
  extent: number,
  stops?: ViewStop[],
]
const sites: Record<number, Site> = {
  109: ['mobius', lake, -29.8, 0.53, 590],
  110: ['dark-continent', dark, -21, -0.24, 210],
  111: ['agency', agency, -44, -0.45, 195],
  112: ['basement', archive, -23, -0.1, 7],
  113: ['hoihoi', hotel, -15, -0.16, 11],
  118: ['boundary', boundary, 3, -0.08, 165],
  119: ['relay', relay, -32, -0.13, 330],
  120: [
    'new-continent',
    landing,
    -6,
    -0.19,
    184,
    [
      { label: ['Landing', 'Débarquement'], x: 0, z: -6, yaw: 0, look: -0.19 },
      { label: ['Sea view', 'Vue sur le lac'], x: 0, z: 13, yaw: Math.PI, look: 0.04 },
    ],
  ],
  121: ['gate', gate, -28, -0.33, 195],
  122: ['pap', pap, -22, -0.13, 188],
  123: ['forest', forest, -21, -0.36, 154],
  124: [
    'labyrinth',
    ruins,
    -42,
    -0.34,
    410,
    [
      { label: ['Entrance', 'Entrée'], x: 0, z: -42, yaw: 0, look: -0.34 },
      { label: ['Sanctuary', 'Sanctuaire'], x: 0, z: 29, yaw: 0, look: -0.27 },
    ],
  ],
  125: ['hellbell', swamp, 0, 0.03, 155],
  126: ['minbo', spring, -12, -0.14, 155],
  127: ['metallion', harvest, -5, -0.05, 155],
}
export function expeditionSite(scene: Scene, id: number): Original {
  return landscapeView(scene, sites[id]!, {
    prefix: 'expedition',
    overcast: [118, 123, 125].includes(id),
    center: id === 119 || id === 124,
  })
}
export function landscapeView(
  scene: Scene,
  site: Site,
  options: { prefix: string; overcast?: boolean; center?: boolean },
): Original {
  const [name, build, z, look, extent, stops] = site
  const p = new District()
  build(p)
  p.skyline()
  const clock = p.root.children.find(
    (o) => o instanceof Mesh && o.material instanceof ShaderMaterial && o.material.uniforms.time,
  )
  const animate =
    clock instanceof Mesh && !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const model = sceneryView(scene, p, {
    source: options.prefix + '/' + name,
    at: [0, z, 0],
    look,
    extent,
    overcast: options.overcast ?? false,
    onFrame: (v) => {
      p.night.value = v.darkness ?? Number(!!v.night)
      if (animate) clock.material.uniforms.time.value = v.seconds ?? 0
    },
  })
  if (options.center) centerFlyover(model)
  return { ...model, stops }
}
// Centre the whole site from either end of the maze or the pier.
function centerFlyover(model: Original) {
  const frame = model.frame!
  model.frame = (camera, v) => {
    const t = smooth(14, 49, v.height)
    camera.position.x *= 1 - t
    camera.position.z = camera.position.z * (1 - t) - 6 * t
    frame(camera, v)
  }
}
