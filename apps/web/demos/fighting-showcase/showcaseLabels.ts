import { FIGHT_STAGES } from '@black-whale/clash/stages'
import type { FightStageId } from '@black-whale/clash/stages'

export function showcaseStageName(stageId: FightStageId, ballroom = false) {
  return ballroom
    ? 'SALLE DE BAL'
    : FIGHT_STAGES.find((stage) => stage.id === stageId)!.nameFr.toUpperCase()
}
