import { cyclotronIntent } from './cyclotronAccess'
import { witnessPreparedHatsu } from './hatsuWitness'
import { startFighterAttack } from './fighterAttacks'
import {
  CYCLOTRON_ROTATION_AURA,
  cyclotronCanAct,
  cyclotronPunchReady,
  holdCyclotron,
  pauseCyclotron,
} from './phinksCyclotron'
import { CYCLOTRON_PUNCH } from './cyclotronRules'
import type { AuraAttackOptions } from './auraAttackAction'
import { cyclotronComboRelease } from './phinksComboRelease'
import type { FightState } from './types'

export function performCyclotronAction(options: AuraAttackOptions): FightState | null {
  const { state, side, kind, moveId } = options
  const fighter = state[side]
  // Ordinary blows go on while the arm turns (rotation en mouvement, phinksCyclotron.ts).
  if (kind !== 'special') return null
  const intent = cyclotronIntent(fighter, moveId)
  if (!intent) return null
  if (state.phase !== 'fighting') return state
  if (intent === 'punch' && cyclotronComboRelease(fighter)) return releaseCyclotron(options, true)
  if (!cyclotronCanAct(fighter)) return state
  if (intent === 'punch') return releaseCyclotron(options)
  return toggleWindup(options)
}

function toggleWindup({ state, side }: AuraAttackOptions): FightState {
  const fighter = state[side]
  if (fighter.cyclotronWindup) return { ...state, [side]: pauseCyclotron(fighter) }
  if (fighter.aura < CYCLOTRON_ROTATION_AURA) return state
  const witnessed = witnessPreparedHatsu({
    state,
    side,
    source: 'phinks',
    moveId: state[side].attack?.moveId,
  })
  return {
    ...witnessed,
    [side]: { ...holdCyclotron(witnessed[side]), cyclotronWindup: { frame: 0 } },
  }
}

function releaseCyclotron({ state, side, moveId }: AuraAttackOptions, combo = false): FightState {
  const fighter = state[side]
  if (!combo && !cyclotronPunchReady(fighter)) return state
  const turns = fighter.hatsuEffects.cyclotronTurns
  const prepared = {
    ...pauseCyclotron(fighter),
    hatsuEffects: { ...fighter.hatsuEffects, cyclotronTurns: 0 },
  }
  // The punch is spent on execution, including a miss, block or interrupted startup.
  const started = startFighterAttack({
    fighter: prepared,
    kind: 'special',
    variant: 'standing',
    moveId: CYCLOTRON_PUNCH,
    auraCharged: false,
    concealed: false,
    hatsuSource: 'phinks',
  })
  const executedMove = fighter.id === 'chrollo' ? moveId : CYCLOTRON_PUNCH
  return {
    ...state,
    [side]: {
      ...started,
      attack: {
        ...started.attack!,
        moveId: executedMove,
        cyclotronTurns: turns,
        // A combo release reaches the body the cancelled blow put down.
        ...(combo ? { accel: true as const } : {}),
      },
    },
  }
}

export function cyclotronAiAction(state: FightState): FightState | null {
  const fighter = state.opponent
  if (fighter.id !== 'phinks') return null
  if (!cyclotronCanAct(fighter)) return null
  const gap = Math.abs(fighter.x - state.player.x)
  if (cyclotronPunchReady(fighter) && gap <= 12)
    return performCyclotronAction({
      state,
      side: 'opponent',
      kind: 'special',
      moveId: CYCLOTRON_PUNCH,
      auraCharged: false,
    })
  if (fighter.cyclotronWindup) {
    if (fighter.hatsuEffects.cyclotronTurns < 3) return state
    return { ...state, opponent: pauseCyclotron(fighter) }
  }
  if (gap < 20 || fighter.hatsuEffects.cyclotronTurns > 0) return null
  return performCyclotronAction({ state, side: 'opponent', kind: 'special', auraCharged: false })
}

export { cyclotronIntent, cyclotronMoveResources } from './cyclotronAccess'
