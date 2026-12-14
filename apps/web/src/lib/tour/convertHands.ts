import type { Apparition } from './apparitions'
import type { TourWorld } from './hatsu'

export function exchangeHands(world: TourWorld, characterId: string): TourWorld {
  const convertedWith = world.body.convertedWith === characterId ? null : characterId
  return { ...world, body: { ...world.body, convertedWith } }
}

/** The disguise changes the model; the cast member retains their own id and gait. */
export function convertedAppearance(actor: Apparition, characterId?: string | null): Apparition {
  if (!characterId || actor.id !== `cast:${characterId}` || !actor.human) return actor
  return {
    ...actor,
    human: {
      ...actor.human,
      identity: 'chrollo-lucilfer',
      dress: 'suit',
      royalCostume: undefined,
      bonolenovDisguise: undefined,
      plainSuit: false,
    },
  }
}
