import type { Scene } from 'three'
import { SetPiece } from '../exam/kit'
import { sceneryView } from '../sceneryView'
import { tsubashi, sengi, caveau, wig, cards, treasury } from './shops'
import { forest, kirimori, zazan, cave, ruins } from './wild'
import { campus, shanha, glam, show, sunaka } from './towns'
import { raoul, wrecks, battleship, midonite } from './coast'

type Site = [string, (p: SetPiece, id: number) => void, number, number, number?]
const sites: Record<number, Site> = {
  153: ['tsubashi', tsubashi, -17, -0.16],
  154: ['sengi', sengi, -5, -0.09, 44],
  155: ['riquewihr', caveau, -7, 0.07, 42],
  156: ['wig-pen', wig, -9, -0.21],
  157: ['antokiba-trade', cards, -4, -0.08, 42],
  158: ['spell-cards', cards, -3, -0.11, 42],
  159: ['masadora-trade', cards, -5, -0.11, 42],
  160: ['uga', forest, -12, -0.18],
  161: ['kirimori', kirimori, -14, -0.15],
  162: ['zazan', zazan, -25, -0.31],
  163: ['congo', cave, -11, -0.08, 38],
  164: ['lurka', ruins, -19, -0.12],
  165: ['lapet', campus, -23, -0.26],
  166: ['yul-treasury', treasury, -6, -0.09, 42],
  167: ['fanlin', campus, -18, -0.21],
  168: ['varvard', campus, -24, -0.27],
  169: ['miwal', campus, -22, -0.23],
  170: ['raoul', raoul, -13, -0.28],
  171: ['shipwrecks', wrecks, -13, -0.07],
  172: ['battleship', battleship, -16, -0.12],
  173: ['shanha', shanha, -11, -0.09],
  174: ['totoria', shanha, -16, -0.26],
  175: ['glam', glam, -16, -0.25],
  176: ['bar-jack', show, -6, -0.14, 50],
  177: ['royal-glam', show, -11, -0.15, 50],
  178: ['sunaka', sunaka, -10, -0.18],
  179: ['midonite', midonite, -15, -0.1],
  180: ['wollow', forest, -11, -0.1],
  181: ['forest-ruins', ruins, -12, -0.17],
  182: ['crystal-cave', cave, -13, -0.13, 39],
  183: ['underground-ruins', cave, -12, -0.11, 39],
  184: ['zegin', campus, -17, -0.19],
  185: ['dragon-vein', cave, -7, -0.16, 39],
}
export function atlasSite(scene: Scene, id: number) {
  const [name, build, z, look, extent = 140] = sites[id]!
  const p = new SetPiece()
  build(p, id)
  return sceneryView(scene, p, {
    source: (id < 170 ? 'atlas/' : 'adaptations/') + name,
    at: [0, z, 0],
    look,
    extent,
  })
}
