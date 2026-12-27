import { commute } from './commute'
import type { Scene } from 'three'
import type { Original } from '../originals'
import { sceneryView } from '../sceneryView'
import { District, downtown, overlook } from './city'
import { hall, cemetery, vault } from './auction'
import { market, bayloke, beitacle } from './commerce'
import { airport, desert, hideout, manor, park } from './outskirts'
const sites: Record<
  number,
  [string, (p: District) => void, number, number, number, number, number]
> = {
  47: ['york-shin', overlook, 0, -68, 0, -0.08, 190],
  48: ['southernpiece', hall, 0, -12, 0, -0.14, 13],
  49: ['cemetery', cemetery, 0, -29, 0, -0.39, 150],
  50: ['vault', vault, 0, -3, 0, -0.19, 10],
  51: ['market', market, 0, -33, 0, -0.055, 135],
  52: ['saloma', market, 0, 5, 0, -0.14, 15],
  53: ['continental', downtown, 0, -26, 0, -0.19, 170],
  54: ['motoba', downtown, 0, 14, 0, -0.48, 170],
  55: ['bayloke', bayloke, 0, -10, 0, -0.19, 13],
  56: ['beitacle', beitacle, -5, -23, 0.2, -0.29, 160],
  57: ['lingon', airport, 0, -9, 0, -0.18, 13],
  58: ['gordeau', desert, 0, -10, 0, 0.24, 160],
  59: ['hideout', hideout, 0, -11, 0, -0.25, 18],
  128: ['nostrade', manor, 0, -30, 0, -0.16, 150],
  129: ['dayroad', park, 0, -18, 0, -0.08, 146],
}
export function yorkSite(scene: Scene, id: number): Original {
  const [name, build, x, z, yaw, look, extent] = sites[id]!
  const p = new District()
  build(p)
  p.skyline()
  const animate = [47, 53, 54].includes(id) ? commute(p.root) : undefined
  return sceneryView(scene, p, {
    source: 'york-shin/' + name,
    at: [x, z, yaw],
    look,
    extent,
    fovWide: id === 54 ? 80 : 67,
    onFrame: (v) => {
      p.night.value = v.darkness ?? Number(!!v.night)
      animate?.(v.seconds ?? 0, p.night.value)
    },
  })
}
