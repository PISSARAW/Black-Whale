import type * as T from 'three'
import type { Original } from '../originals'
import { sceneryView } from '../sceneryView'
import { SetPiece } from './kit'
import { harbour, cedar, quiz } from './journey'
import { zaban, station } from './streets'
import { tunnel, hotel, tower } from './trials'
import { swamp, park, split, zevil } from './wild'

// Local metres, with travel distances shortened. Entries follow the Hunterpedia
// manga and anime frame sets in views/catalogue.json (he-019 through he-033).
type Entry = [string, (p: SetPiece, id: number) => void, number, number, number, number, number]
const sites: Record<number, Entry> = {
  19: ['dolle', harbour, 0, -32, 0, -0.13, 155],
  20: ['cedar', cedar, 0, -34, 0, -0.33, 155],
  21: ['quiz', quiz, 0, -9, 0, -0.08, 85],
  22: ['kiriko', cedar, 2, -6, -0.19, -0.18, 98],
  23: ['zaban', zaban, 0, -29, 0, -0.16, 165],
  24: ['restaurant', zaban, 0, 6, 0, -0.03, 13],
  25: ['tunnel', tunnel, 0, -36, 0, -0.09, 12],
  26: ['milsy', swamp, -1.8, -17, 0.04, -0.06, 110],
  27: ['visca', park, 0, -18, 0, -0.09, 130],
  28: ['mafutatsu', split, 0, -4.25, 0, 0.53, 170],
  29: ['trick-tower', tower, 0, -40, 0, -0.51, 180],
  30: ['zevil', zevil, 0, -24, 0, -0.07, 195],
  31: ['hotel', hotel, 0, -13, 0, -0.1, 14],
  32: ['beeskafmarro', station, 1.6, -21, -0.02, -0.13, 148],
  33: ['diksakura', station, 0, 6, 0, -0.03, 12],
}
export function examSite(scene: T.Scene, id: number): Original {
  const [name, build, x, z, yaw, look, extent] = sites[id]!
  const p = new SetPiece()
  build(p, id)
  return sceneryView(scene, p, {
    source: 'hunter-exam/' + name,
    at: [x, z, yaw],
    look,
    extent,
    overcast: id === 26,
    fovWide: id === 29 ? 74 : 67,
  })
}
