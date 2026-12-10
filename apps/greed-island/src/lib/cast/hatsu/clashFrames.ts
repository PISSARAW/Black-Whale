import {
  beginFight,
  createFight,
  performAuraAttack,
  performMove,
  tickFight,
} from '../../../../../web/src/lib/fighting/engine'
import {
  combatRouteAction,
  combatRouteInput,
} from '../../../../../web/src/lib/fighting/combatRouteFight'
import { performArsenalAction } from '../../../../../web/src/lib/fighting/arsenalExecution'
import { toggleEmperorTime } from '../../../../../web/src/lib/fighting/kurapikaActions'
import { recordFightInjuries } from '../../../../../web/src/lib/fighting/feitanPain'
import {
  EMPTY_INPUT,
  type FighterId,
  type FightState,
} from '../../../../../web/src/lib/fighting/types'
import type { ClashAction, ClashCue } from './clashCues'

export const previewFps = 60
const previewOriginX = 50

function trainingFight(fighter: FighterId, cue: ClashCue) {
  const opponent = fighter === 'chrollo' ? 'hisoka' : 'chrollo'
  const state = beginFight(
    createFight(fighter, opponent, {
      formatId: 'knockout',
      mode: 'versus-local',
      environment: { stageId: 'heavens-arena', arenaInteractions: false },
    }),
  )
  const ready: FightState = {
    ...state,
    player: { ...state.player, x: previewOriginX, aura: 100 },
    opponent: { ...state.opponent, x: previewOriginX + (cue.gap ?? 6), aura: 100 },
  }
  if (!cue.wounded) return ready
  return recordFightInjuries(ready, {
    ...ready,
    player: { ...ready.player, health: ready.player.health - 40 },
  })
}

function perform(state: FightState, action: ClashAction) {
  if (action === 'emperor-time') return toggleEmperorTime(state, 'player')
  if (action === 'cookie')
    return performArsenalAction(
      { state, side: 'player', command: { action: 'cookie-massage' } },
      performAuraAttack,
    )
  if (action === 'ranged')
    return performAuraAttack({ state, side: 'player', kind: 'ranged', auraCharged: false })
  return performMove({
    state,
    side: 'player',
    action: combatRouteAction(action.move),
    input: combatRouteInput(action.move, state.player.facing),
  })
}

function isRecovering(state: FightState) {
  const actor = state.player
  return Boolean(
    state.hitstop ||
    actor.attack ||
    actor.preparationRecovery ||
    actor.battleCantabile?.preparation,
  )
}

export function buildClashFrames(fighter: FighterId, cue: ClashCue) {
  let state = trainingFight(fighter, cue)
  const frames = [state]
  let actionIndex = 0
  let nextActionAt = 18
  const stop = Math.round(previewFps * (cue.seconds ?? 3.15))
  for (let frame = 1; frame <= stop; frame += 1) {
    const action = cue.actions[actionIndex]
    if (action && frame >= nextActionAt && !isRecovering(state)) {
      const updated = perform(state, action)
      if (updated !== state) {
        state = updated
        actionIndex += 1
        nextActionAt = frame + 12
      }
    }
    frames.push(state)
    state = tickFight(state, EMPTY_INPUT, {
      dt: 1 / previewFps,
      ai: false,
      opponentInput: EMPTY_INPUT,
    })
  }
  return { frames, started: actionIndex }
}
