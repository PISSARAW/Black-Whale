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
import { applyAuraContext } from '../../../../../web/src/lib/fighting/nen'
import {
  EMPTY_INPUT,
  type FighterId,
  type FightState,
} from '../../../../../web/src/lib/fighting/types'
import type { ClashAction, ClashCue } from './clashCues'
import {
  machiReattachment,
  prepareMachiPatient,
  reattachMachiArm,
  reattachmentPreparation,
  relaxArms,
} from './machiPreview'

export const previewFps = 60
const previewOriginX = 50

function trainingFight(fighter: FighterId, cue: ClashCue) {
  const reattach = cue.actions.includes(machiReattachment)
  const opponent = fighter === 'chrollo' || reattach ? 'hisoka' : 'chrollo'
  const state = beginFight(
    createFight(fighter, opponent, {
      formatId: 'knockout',
      mode: 'versus-local',
      environment: {
        stageId: 'heavens-arena',
        arenaInteractions: false,
        preparation: reattach ? reattachmentPreparation : undefined,
      },
    }),
  )
  const ready: FightState = {
    ...state,
    player: { ...state.player, x: previewOriginX, aura: 100 },
    opponent: { ...state.opponent, x: previewOriginX + (cue.gap ?? 6), aura: 100 },
  }
  if (reattach) return prepareMachiPatient(ready, state.opponent.x)
  if (!cue.wounded) return cue.prepare?.(ready) ?? ready
  return recordFightInjuries(ready, {
    ...ready,
    player: { ...ready.player, health: ready.player.health - 40 },
  })
}

function perform(state: FightState, action: ClashAction) {
  if (action === machiReattachment) return reattachMachiArm(state)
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

function waitingForCyclotron(state: FightState, cue: ClashCue, index: number) {
  return index > 0 && state.player.hatsuEffects.cyclotronTurns < (cue.cyclotronTurns ?? 0)
}

function canPerform(state: FightState, cue: ClashCue, index: number) {
  return !isRecovering(state) && !waitingForCyclotron(state, cue, index)
}

function startPreview(state: FightState, holdRen: boolean) {
  const input = holdRen ? { ...EMPTY_INPUT, aura: true } : EMPTY_INPUT
  const opening = holdRen ? { ...state, player: applyAuraContext(state.player, input) } : state
  return { input, opening }
}

export function buildClashFrames(fighter: FighterId, cue: ClashCue, holdRen = false) {
  const { input, opening } = startPreview(trainingFight(fighter, cue), holdRen)
  let state = opening
  const frames = [state]
  let actionIndex = 0
  let nextActionAt = cue.firstActionFrame ?? 18
  const stop = Math.round(previewFps * (cue.seconds ?? 3.15))
  const opponentInput = cue.actions.includes(machiReattachment) ? relaxArms : EMPTY_INPUT
  for (let frame = 1; frame <= stop; frame += 1) {
    const action = cue.actions[actionIndex]
    if (action && frame >= nextActionAt && canPerform(state, cue, actionIndex)) {
      const updated = perform(state, action)
      if (updated !== state) {
        state = updated
        actionIndex += 1
        nextActionAt = frame + 12
      }
    }
    frames.push(state)
    state = tickFight(state, input, {
      dt: 1 / previewFps,
      ai: false,
      opponentInput,
    })
  }
  return { frames, started: actionIndex }
}
