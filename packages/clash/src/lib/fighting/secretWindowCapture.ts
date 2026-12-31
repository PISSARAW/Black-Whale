import { physicalBodyAt } from './fightBodyIdentity'
import { changeDolphinBody } from './dolphinBodies'
import { arsenalMindAvailable } from './arsenalMind'
import { sleepingBody } from './hanzoProjection'
import { secretWindowNenActive } from './secretWindowAccess'
import { journalOverheard } from './secretWindowJournal'
import type { ArcadeFighter, FightSide, FightState } from './types'

/** Voice radius is scenario tuning; barriers do not block this attested eavesdropping. */
export function captureShoulderWindowSpeech(
  state: FightState,
  speech: { side: FightSide; text: string },
): FightState {
  if (state.pvpSeat) return state
  let next = state
  for (const owner of ['player', 'opponent'] as const) {
    const count = state.teamMatch?.seats[owner].members.length ?? 1
    for (let member = 0; member < count; member++) {
      const actor = physicalBodyAt(state, owner, member)
      if (!actor || !listeningMind(actor)) continue
      const anchor = sleepingBody(actor)
      if (Math.hypot(state[speech.side].x - anchor.x, state[speech.side].y - anchor.y) > 36)
        continue
      next = changeDolphinBody(next, { owner, member }, (body) => ({
        ...body,
        secretWindowListening: journalOverheard(body.secretWindowListening!, {
          frame: state.frame,
          text: speech.text,
        }),
      }))
    }
  }
  return next
}

function listeningMind(actor: ArcadeFighter): boolean {
  return (
    Boolean(actor.secretWindowListening) &&
    secretWindowNenActive(actor) &&
    arsenalMindAvailable(actor)
  )
}
