import { sleepingBody } from './hanzoProjection'
import { visibleBodyAppearance } from './fightBodyIdentity'
import { liveEntity } from './preparationWorld'
import type { LittleEyeScreen } from './littleEyeTypes'
import type { PreparedEntity } from './preparationTypes'
import type { ArcadeFighter, FightState } from './types'

/** The subject's natural field of vision; arena distances are scenario tuning. */
export function animalSeesPoint(
  state: FightState,
  animal: PreparedEntity,
  point: { x: number; y: number },
): boolean {
  if ((point.x - animal.x) * (animal.littleEye?.facing ?? 1) < 0) return false
  if (Math.hypot(point.x - animal.x, point.y - animal.y) > 80) return false
  return !(state.battlefield?.entities ?? []).some((entry) => {
    if (!entry.arena || !liveEntity(entry)) return false
    const fraction = (entry.x - animal.x) / (point.x - animal.x)
    if (fraction <= 0 || fraction >= 1) return false
    const height = animal.y + 0.5 + (point.y + 4 - animal.y - 0.5) * fraction
    return height >= entry.y && height <= entry.y + entry.arena.height
  })
}

export function animalPictures(
  state: FightState,
  animal: PreparedEntity,
  observerGyo: boolean,
): LittleEyeScreen['pictures'] {
  return (['player', 'opponent'] as const).flatMap((side) => {
    const actor = state[side]
    if (actor.clothCapture) return []
    const body = sleepingBody(actor)
    const pictures: LittleEyeScreen['pictures'][number][] = animalSeesPoint(state, animal, body)
      ? [
          {
            appearance: visibleBodyAppearance(actor),
            x: body.x,
            y: body.y,
            auraVisible: visibleAura(actor, observerGyo),
          },
        ]
      : []
    if (actor.hanzoProjection && animalSeesPoint(state, animal, actor))
      pictures.push({
        appearance: visibleBodyAppearance(actor),
        x: actor.x,
        y: actor.y,
        projection: true,
        auraVisible: true,
      })
    return pictures
  })
}

function visibleAura(actor: ArcadeFighter, observerGyo: boolean): boolean {
  return actor.nen.mode !== 'zetsu' && actor.aura > 0 && (!actor.nen.in || observerGyo)
}
