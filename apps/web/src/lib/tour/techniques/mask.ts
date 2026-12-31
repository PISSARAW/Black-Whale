import { type TourWorld } from '../cast/types'

/**
 * Put on the face of the body down the reticle, or take it off again.
 *
 * Cast at the same person twice and the layer comes off, because the walk has
 * no other gesture for taking it off and a mask that could only ever go on
 * would be a claim the manga does not make. Nothing is written about the person
 * the face was copied from: `cast/reach.ts` gives them back unchanged, and this
 * is the whole of what the technique does to the world.
 */
export const wearTheMask = (world: TourWorld, characterId: string): TourWorld => ({
  ...world,
  body: { ...world.body, masked: world.body.masked === characterId ? null : characterId },
})
