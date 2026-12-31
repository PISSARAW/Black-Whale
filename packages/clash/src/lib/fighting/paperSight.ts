import { priorityLineOfSight } from './priorityOptics'
import { documentExists, documentPosition, paperBodyRef, samePaperBody } from './paperDocuments'
import { physicalBodyAt } from './fightBodyIdentity'
import { senseDeprived } from './saiyuSenses'
import type { PreparedEntity } from './preparationTypes'
import type { FightSide, FightState } from './types'

/** Sight reads the actual visible surface, not covered ink or another character's memory. */
export function canReadDocument(
  state: FightState,
  side: FightSide,
  entry: PreparedEntity,
): boolean {
  const actor = state[side]
  if (!documentExists(state, entry) || actor.health <= 0 || senseDeprived(actor, 'sight'))
    return false
  const holder = entry.document!.holder
  if (holder && samePaperBody(holder, paperBodyRef(state, side))) return !entry.document!.outward
  const point = documentPosition(state, entry)
  if (!readableDocumentPoint(state, side, point)) return false
  return !holder || outwardDocumentFaces(state, side, entry)
}

function readableDocumentPoint(
  state: FightState,
  side: FightSide,
  point: { x: number; y: number },
): boolean {
  const actor = state[side]
  return (
    Math.abs(point.x - actor.x) <= 6 &&
    Math.abs(point.y - actor.y) <= 9 &&
    (point.x - actor.x) * actor.facing >= -1 &&
    priorityLineOfSight(state, {
      x: actor.x,
      y: actor.y + 10,
      targetX: point.x,
      targetY: point.y + 0.2,
    })
  )
}

function outwardDocumentFaces(state: FightState, side: FightSide, entry: PreparedEntity): boolean {
  const holder = entry.document!.holder!
  const actor = physicalBodyAt(state, holder.owner, holder.member)
  return Boolean(actor && entry.document!.outward && (state[side].x - actor.x) * actor.facing >= 0)
}
