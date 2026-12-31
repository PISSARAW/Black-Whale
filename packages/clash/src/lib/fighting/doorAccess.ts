import { canPrepareLightAttack } from './attackReadiness'
import { hatsuSourceFor } from './hatsuAvailability'
import { doorNenAvailable, DOOR_SETUP_AURA } from './voconteDoors'
import type { ArcadeFighter } from './types'

export function doorCanPrepare(fighter: ArcadeFighter): boolean {
  return (
    doorNenAvailable(fighter) &&
    fighter.aura >= DOOR_SETUP_AURA &&
    fighter.y === 0 &&
    !fighter.attack &&
    !fighter.chainJail &&
    !fighter.drainingChain &&
    canPrepareLightAttack(fighter)
  )
}

export function voconteMoveResources(fighter: ArcadeFighter, moveId: string): boolean | null {
  return hatsuSourceFor(fighter, moveId) === 'voconte' ? doorCanPrepare(fighter) : null
}
