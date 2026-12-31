import { callHanzoBody } from '@black-whale/clash/hanzoBodyCall'
import { observeFightCommand } from '@black-whale/clash/commandFeedback'
import { speakBattleWords } from '@black-whale/clash/battleConversation'
import { performAuraAttack } from '@black-whale/clash/engine'
import type { FightSide, FightState } from '@black-whale/clash/types'

export function battleStageCallbacks(queue: (action: (state: FightState) => FightState) => void) {
  return {
    onTalk: (side: FightSide) => queue((state) => speakBattleWords(state, side)),
    onBattleAction: (side: FightSide, moveId: string) =>
      queue((state) =>
        observeFightCommand(state, { side, action: 'special', moveId }, (current) =>
          performAuraAttack({ state: current, side, moveId, kind: 'special', auraCharged: false }),
        ),
      ),
  }
}

export function callFightBody(state: FightState): FightState {
  return observeFightCommand(state, { side: 'player', action: 'utility' }, (current) =>
    callHanzoBody(current, 'player'),
  )
}
