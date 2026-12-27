import type { Scene } from 'three'
import type { Original } from '../originals'
import { SetPiece } from '../exam/kit'
import { sceneryView } from '../sceneryView'
import { survey, ngl, border, clearing, factory, village } from './forest'
import { beach, nest, range } from './coast'
import { mitene, rokario, hass, west, east, nebaska, hotel, peijin } from './regions'
import { palace, stairs, gungi } from './palace'
type Site = [name: string, build: (p: SetPiece) => void, z: number, look: number, extent?: number]
const sites: Record<number, Site> = {
  82: ['survey', survey, -10, -0.09],
  83: ['mitene', mitene, -14, 0.13],
  84: ['ngl', ngl, -20, -0.23],
  85: ['rokario', rokario, -14, -0.09],
  86: ['hass', hass, -7, -0.08],
  87: ['west', west, -8, -0.08],
  88: ['east', east, -16, -0.19],
  89: ['border', border, -12, -0.22],
  90: ['beach', beach, -17, -0.12],
  91: ['nest', nest, -35, -0.35],
  92: ['clearing', clearing, -12, -0.16],
  93: ['factory', factory, -24, -0.19, 12],
  94: ['village', village, -14, -0.09],
  95: ['nebaska', nebaska, -7, -0.11],
  96: ['tri-orb', hotel, -11, -0.29],
  97: ['peijin', peijin, -17, -0.19],
  98: ['palace', palace, -19, -0.29, 180],
  99: ['esplanade', palace, -55, -0.13, 180],
  100: ['stairs', stairs, -16, -0.23, 14],
  101: ['gungi', gungi, -3.3, 0.24, 6],
  102: ['range', range, -16, 0.15],
  130: ['cave', beach, 4, -0.23, 9],
}
export function antSite(scene: Scene, id: number): Original {
  const [name, build, z, look, extent = 145] = sites[id]!
  const p = new SetPiece()
  build(p)
  return sceneryView(scene, p, { source: 'chimera/' + name, at: [0, z, 0], look, extent })
}
