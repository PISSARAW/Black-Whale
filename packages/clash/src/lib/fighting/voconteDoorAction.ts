import { doorCanPrepare } from './doorAccess'
import { startFighterAttack } from './fighterAttacks'
import { witnessPreparedHatsu } from './hatsuWitness'
import { hatsuSourceFor } from './hatsuAvailability'
import { DOOR_MOVE } from './voconteDoors'
import type { AuraAttackOptions } from './auraAttackAction'
import type { FightState } from './types'

export function performVoconteDoorAction(options: AuraAttackOptions): FightState | null {
  const { state, side, kind, moveId } = options
  const fighter = state[side]
  if (kind !== 'special' || hatsuSourceFor(fighter, moveId) !== 'voconte') return null
  if (state.phase !== 'fighting' || !doorCanPrepare(fighter)) return state
  const witnessed = witnessPreparedHatsu({
    state,
    side,
    source: 'voconte',
    moveId: state[side].attack?.moveId,
  })
  const started = startFighterAttack({
    fighter: witnessed[side],
    kind: 'special',
    moveId: DOOR_MOVE,
    variant: 'standing',
    auraCharged: false,
    concealed: false,
    hatsuSource: 'voconte',
  })
  const doors = state.voconteDoors ?? { networks: {}, transported: [] }
  const active = doors.networks[side]?.active ?? false
  return {
    ...witnessed,
    [side]: { ...started, attack: { ...started.attack!, moveId: moveId ?? DOOR_MOVE } },
    voconteDoors: {
      ...doors,
      networks: { ...doors.networks, [side]: { active, pending: { open: !active } } },
    },
  }
}

export { doorCanPrepare, voconteMoveResources } from './doorAccess'
