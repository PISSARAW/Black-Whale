import { type Walk, placement } from './apparitionPlacement'
import { scoutsAndMarks } from './apparitionScouts'
import { companionsAndGear } from './apparitionCompanions'
import { objectsAndPortals } from './apparitionObjects'
import { guardianBeasts } from './apparitionGuardians'
import { flocksAndDefenders } from './apparitionFlocks'
import { hatsuManifestations } from './hatsuManifestations'
import { type Ship } from './blueprint'
import { type TourWorld } from './hatsu'
import { type Apparition } from '@black-whale/scene-kit/tour/apparition'

/**
 * What Nen puts in the room, as things rather than as state.
 *
 * `$lib/tour/hatsu` says what a technique did; the scene says how the ship
 * looks. Between the two there was a gap: half the fourth and fifth waves
 * changed a field nobody drew, so casting them was a sentence in the read-out
 * and nothing in the walk — an owl attached to no perch, a tunnel with no
 * mouth, a card laid on a room that never showed a card.
 *
 * This is that missing middle, and it is deliberately not three.js. It reads
 * the world and answers with a list of apparitions: what stands where, how big,
 * how high off the deck, in what colour, and whether it takes Gyo to see. The
 * scene builds a mesh per entry and moves it; it never asks what a technique is
 * called. Everything here is pure, so what the walk shows can be tested without
 * a canvas.
 */
export * from '@black-whale/scene-kit/tour/apparition'
export { PORTAL_RADIUS, PORTAL_REACH, wormMouthAt, wormMouths, type Footing } from './wormTunnel'
export {
  OWL,
  BIRDS,
  AVATAR,
  DOUBLE,
  INSECT,
  HEART,
  BOOK,
  ARROW,
  SUN,
  MOON,
  BLOOM_HEART,
  BLOOM_LEAF,
  CHIMERA,
  FUME_COLOURS,
  SPRITES,
  PUFFS,
  FLOWERS,
  LOOSE_NOTES,
  SHOAL,
  GUST,
  PUNCH,
  CYCLOTRON,
  VOLLEY,
} from './apparitionPalette'
export { doorwayOf, coinSpot, coinAt, COIN_REACH, type Walk } from './apparitionPlacement'
export * from './tourFlash'
/**
 * Every apparition in the ship, wherever it is.
 *
 * Not filtered to the deck being walked: the aura shells already draw a hold
 * four decks down, and the scene culls these against the geometry it has in it
 * rather than against a list of rooms. Order is stable, which is what lets the
 * scene diff frame to frame.
 */
export function apparitionsOn(ship: Ship, world: TourWorld, walk: Walk = {}): Apparition[] {
  const context = placement(ship, world, walk)
  scoutsAndMarks(context)
  companionsAndGear(context)
  objectsAndPortals(context)
  guardianBeasts(context)
  flocksAndDefenders(context)
  const { found, visitor, seconds } = context
  return [...found, ...hatsuManifestations(ship, world, { visitor, seconds })]
}
