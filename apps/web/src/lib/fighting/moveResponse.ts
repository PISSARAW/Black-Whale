import { GUARD_LABELS } from './combatProperties'
import { COUNTERPLAY_TEXT } from './counterplayText'
import { followUpPhysicsFor } from './moveFollowUpPhysics'
import { moveFrameAdvantage } from './moveFrameAdvantage'
import { techniqueResponse } from './techniqueResponses'
import type { FighterMove } from './movesetTypes'
import type { FighterId } from './types'

export function moveResponse(id: FighterId, move: FighterMove) {
  const special = move.category === 'special' || move.category === 'finisher'
  const advice = techniqueResponse(move.id)
  if (advice) return { kind: 'technique', text: advice }
  if (special && (id === 'theta' || id === 'franklin'))
    return { kind: 'technique', text: COUNTERPLAY_TEXT.projectile }
  if (move.tuning.damage === 0 && move.category !== 'throw') return null
  return contactResponse(move)
}

function contactResponse(move: FighterMove) {
  const guard = followUpPhysicsFor(move.id)?.guard ?? move.guard
  const frames = moveFrameAdvantage(move)
  const text = GUARD_LABELS[guard]
  if (!frames || frames.onBlock >= 0 || move.cancelOnBlockInto.length)
    return { kind: 'guard', text }
  const margin = -frames.onBlock
  return {
    kind: 'guard',
    text: [
      text[0] + ' · Avantage en garde de ' + margin + ' f au premier contact. Vérifiez la portée.',
      text[1] + ' · ' + margin + 'f advantage on first active frame block. Check range.',
    ] as const,
  }
}
