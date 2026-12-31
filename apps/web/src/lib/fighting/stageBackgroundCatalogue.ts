import { describeStageBackground } from './stageBackgroundDescriptions'
import { SHIP_BACKGROUNDS } from './stageBackgroundShip'
import { ROYAL_BACKGROUNDS } from './stageBackgroundRoyal'
import type { CatalogueFightStageId, FightStageId } from '@black-whale/clash/stages'
import type { StageBackgroundDefinition } from './stageBackgroundTypes'
import { fighterDefinition } from '@black-whale/clash/roster'
import type { FightState } from '@black-whale/clash/types'

export const STAGE_BACKGROUNDS = {
  ...SHIP_BACKGROUNDS,
  ...ROYAL_BACKGROUNDS,
} satisfies Record<CatalogueFightStageId, StageBackgroundDefinition>

export function backgroundParticipants(state?: FightState): string[] {
  if (!state) return []
  return [state.player.id, state.opponent.id].map((id) => fighterDefinition(id).modelId)
}

export function stageBackgroundDescription(
  stage: FightStageId,
  participants: readonly string[],
  language: 'fr' | 'en' = 'fr',
): string {
  if (stage === 'shiso-prairie') return ''
  return describeStageBackground({
    stage,
    definition: STAGE_BACKGROUNDS[stage],
    participants,
    language,
  })
}
