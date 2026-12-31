import { decodeFightSnapshot } from '@black-whale/clash/fightReplaySnapshot'
import { applyPanelReplay } from '@black-whale/clash/fightReplayPanels'
import {
  beginFight,
  createFight,
  nextRound,
  tickFight,
  type FightTickOptions,
} from '@black-whale/clash/engine'
import { performTrainingAction } from '@black-whale/clash/trainingAction'
import { toggleEmperorTime } from '@black-whale/clash/kurapikaActions'
import { performEasterEgg } from '@black-whale/clash/easterEggs'
import { unpackReplayInput } from '@black-whale/clash/fightReplayInput'
import type { ReplayCommand, ReplayPacket, ReplaySetup } from '@black-whale/clash/fightReplayTypes'
import type { FightState } from '@black-whale/clash/types'
import { performFuturePerceptionAction } from '@black-whale/clash/futurePerception'
import { performPerceivedResult } from '@black-whale/clash/futurePerceptionResults'

export function initialReplayState(setup: ReplaySetup): FightState {
  if (setup.initial) return decodeFightSnapshot(setup.initial, setup)
  const state = createFight(setup.player, setup.opponent, setup)
  return setup.seed === undefined ? state : { ...state, rng: setup.seed }
}
export function applyReplayCommand(state: FightState, command: ReplayCommand): FightState {
  const perception =
    'side' in command
      ? performFuturePerceptionAction(state, command.side, (current) =>
          applyReplayCommand(current, command),
        )
      : null
  if (perception) return perception
  switch (command.kind) {
    case 'perceived-result':
      return performPerceivedResult(state, command.action)
    case 'panel':
      return applyPanelReplay(state, command)
    case 'start':
      return beginFight(state)
    case 'round':
      return beginFight(nextRound(state))
    case 'emperor':
      return toggleEmperorTime(state, command.side)
    case 'easter':
      return performEasterEgg(state, command.side, command.slot)
    case 'move':
      return performTrainingAction({
        state,
        side: command.side,
        action: command.action,
        input: unpackReplayInput(command.input),
      })
  }
}
export function executeReplayPacket(state: FightState, packet: ReplayPacket): FightState {
  return executeObservedReplayPacket(state, packet)
}
export function executeObservedReplayPacket(
  state: FightState,
  packet: ReplayPacket,
  observe: Pick<FightTickOptions, 'onFrame'> = {},
): FightState {
  const [dt, player, opponent, commands] = packet
  const next = commands.reduce(applyReplayCommand, state)
  return tickFight(next, unpackReplayInput(player), {
    dt,
    opponentInput: next.mode === 'versus-ai' ? undefined : unpackReplayInput(opponent),
    ai: next.mode === 'versus-ai',
    onFrame: observe.onFrame,
  })
}
