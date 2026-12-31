import { beginFight, createFight } from '@black-whale/clash/engine'
import { attackPhase } from '@black-whale/clash/frameData'
import { executeReplayPacket } from '../../src/lib/fighting/fightReplayCommands'
import { createReplayRecorder } from '../../src/lib/fighting/fightReplayRecorder'
import { localPerspective } from '@black-whale/clash/pvp/view'
import { trainingCanAct } from '@black-whale/clash/trainingMeasurement'
import { packReplayInput } from '@black-whale/clash/fightReplayInput'
import {
  EMPTY_INPUT,
  type FighterId,
  type FightSide,
  type FightState,
} from '@black-whale/clash/types'
import type { ReplayCommand, ReplayPacket } from '@black-whale/clash/fightReplayTypes'

/** A real low heavy is guarded, then either left unanswered or actually punished.
 * Initial positions are explicit lab premises; contacts and timings are never forced. */
export function coachFixtureReplay(
  options: {
    fighter?: FighterId
    side?: FightSide
    punished?: boolean
    answer?: boolean
    batch?: number
    highGuard?: boolean
  } = {},
) {
  const side = options.side ?? 'player'
  const enemy: FightSide = side === 'player' ? 'opponent' : 'player'
  let state = beginFight(
    createFight(options.fighter ?? 'bill', 'franklin', {
      mode: 'versus-local',
      formatId: 'knockout',
    }),
  )
  state = {
    ...state,
    player: { ...state.player, x: 7, facing: 1 },
    opponent: { ...state.opponent, x: 13, facing: -1 },
  }
  if (side === 'opponent') state = localPerspective(state, true) as FightState
  const recorder = createReplayRecorder(state)!
  let answered = false
  const initial = state
  const activeSide = options.punished ? side : enemy
  const responder = options.punished ? enemy : side
  const guard = packReplayInput({ ...EMPTY_INPUT, guard: true, down: !options.highGuard })
  const down = packReplayInput({ ...EMPTY_INPUT, down: true })
  function commandsAt(index: number) {
    const commands: ReplayCommand[] = []
    if (index === 15)
      commands.push({ kind: 'move', side: activeSide, action: 'heavy', input: down })
    if (
      !answered &&
      state.hitstop === 0 &&
      trainingCanAct(state[responder]) &&
      attackPhase(state[activeSide]) === 'recovery' &&
      (options.answer || options.punished)
    ) {
      answered = true
      commands.push({ kind: 'move', side: responder, action: 'light', input: 0 })
    }
    return commands
  }
  function replayPacket(commands: ReplayCommand[]) {
    const packet: ReplayPacket = [
      (options.batch ?? 1) / 60,
      responder === 'player' ? guard : 0,
      responder === 'opponent' ? guard : 0,
      commands,
    ]
    return packet
  }
  for (let index = 0; index < 90; index++) {
    const commands = commandsAt(index)
    const packet = replayPacket(commands)
    const after = executeReplayPacket(state, packet)
    recorder.append(state, packet, after)
    state = after
  }
  return { replay: recorder.snapshot()!, initial, final: state }
}
