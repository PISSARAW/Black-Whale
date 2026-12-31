import { expeditionCastAppearance } from '../cast/expeditionLook'
import { buildCastHuman } from '@black-whale/island-kit/cast/tourModel'
import type { PedestrianLook } from './tourPedestrian'

export function castPedestrianLook(id: string, castId: string): PedestrianLook {
  const primary = expeditionCastAppearance(castId)
  if (!primary) return { id, profile: {} }
  return {
    id,
    alternate: expeditionCastAppearance(castId, 2)?.version !== primary.version,
    build(edition) {
      return buildCastHuman(expeditionCastAppearance(castId, edition) ?? primary).figure
    },
  }
}
