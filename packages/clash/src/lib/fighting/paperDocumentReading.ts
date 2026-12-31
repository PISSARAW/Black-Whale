import { canReadDocument } from './paperSight'
import { touchesDocument } from './paperDocuments'
import { paperBodyRef, samePaperBody } from './paperOwnership'
import { displayedDocumentText } from './paperSurface'
import { resolveJudgmentCommunication } from './judgmentCommunication'
import { replaceDocument } from './replaceDocument'
import { visibleArenaMap } from './arenaMap'
import type { PreparedEntity } from './preparationTypes'
import type { FightSide, FightState } from './types'

export function readDocument(
  state: FightState,
  side: FightSide,
  entry: PreparedEntity,
): FightState {
  if (!canReadDocument(state, side, entry)) return state
  return {
    ...state,
    [side]: {
      ...state[side],
      documentReading: {
        id: entry.id,
        text: displayedDocumentText(state, entry),
        frame: state.frame,
        round: state.roundNumber,
        ...(visibleArenaMap(state, entry) ? { arenaMap: visibleArenaMap(state, entry) } : {}),
      },
    },
  }
}

/** An addressed, delivered visual message uses Judgment's ordinary communication contract. */
export function showDocument(
  state: FightState,
  side: FightSide,
  entry: PreparedEntity,
): FightState {
  const holder = entry.document!.holder
  if (!holder || !samePaperBody(holder, paperBodyRef(state, side))) return state
  if (!touchesDocument(state, side, entry)) return state
  const other = side === 'player' ? 'opponent' : 'player'
  const shown = replaceDocument(state, {
    ...entry,
    document: { ...entry.document!, outward: true },
  })
  const document = shown.battlefield!.entities.find((current) => current.id === entry.id)!
  if (!canReadDocument(shown, other, document)) return state
  const communicated = resolveJudgmentCommunication(shown, side, shown[other].id)
  return readDocument(communicated, other, document)
}

export { canReadDocument } from './paperSight'
