import type { Scene } from 'three'
import { SetPiece } from '../exam/kit'
import type { Original } from '../originals'
import { sceneryView } from '../sceneryView'
import { grounds } from './grounds'
import { region } from './landscape'
import { cell, residence, isolation } from './rooms'

// See views/catalogue.json, he-034 through he-043. Distances are compressed.
// The family home is represented by Silva's room, not a speculative exterior.
type Site = [
  string,
  (p: SetPiece) => void | ReturnType<typeof grounds>,
  number,
  number,
  number,
  number,
  number,
]
const sites: Record<number, Site> = {
  34: ['padokia', region, 0, -55, 0, 0.055, 330],
  35: ['dentora', region, 0, 9.2, 0, -0.18, 270],
  36: ['kukuru', region, 0, 47, 0, -0.21, 305],
  37: ['estate', grounds, 0, 28, 0, -0.06, 180],
  38: ['testing-gate', grounds, 0, -38, 0, -0.32, 162],
  39: ['guards', grounds, 7.3, 3.4, 0.32, -0.14, 155],
  40: ['butlers', grounds, 0, 56, 0, -0.15, 160],
  41: ['residence', residence, 0, -7.3, 0, -0.07, 13],
  42: ['cell', cell, 0, -6, 0, -0.13, 13],
  43: ['isolation', isolation, 0, -5.7, 0, -0.07, 13],
}
export function estateSite(scene: Scene, id: number): Original {
  const [name, build, x, z, yaw, look, extent] = sites[id]!
  const p = new SetPiece()
  const onFrame = build(p)
  return sceneryView(scene, p, {
    source: 'zoldik/' + name,
    at: [x, z, yaw],
    look,
    extent,
    onFrame: onFrame || undefined,
  })
}
