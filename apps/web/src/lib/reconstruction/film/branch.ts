import { compareWorldBranches, type ComparableWorldState } from '../v3/comparison'
import { defineReconstructionScenario } from '../v3/scenario'
import { encodeSharedScenario } from '../v3/share'
import type { Actor, Frame, Venue } from './model'

function stateOf(actors: Actor[]): ComparableWorldState {
  return {
    presences: Object.fromEntries(
      actors.map((a) => [
        a.entityId,
        { locationId: a.locationId ?? undefined, precision: a.precision, certainty: a.certainty },
      ]),
    ),
    bodyStates: {},
    consciousnessByBody: {},
    abilitiesByOwner: {},
  }
}
export function movePreview(frame: Frame, actor: Actor, room: Venue & { companion?: string }) {
  if (frame.subjective || !actor.shown || actor.locationId === room.id) return null
  const original = stateOf(frame.actors)
  const companion = frame.actors.find(
    (person) =>
      person.shown && person.entityId === room.companion && person.locationId === actor.locationId,
  )
  const moving = new Set([actor.entityId, companion?.entityId])
  const branch = { ...original, presences: { ...original.presences } }
  for (const id of moving)
    if (id) branch.presences[id] = { ...original.presences[id], locationId: room.id }
  const colleagues = (id: Actor['locationId']) =>
    frame.actors
      .filter((a) => a.shown && !moving.has(a.entityId) && a.locationId === id)
      .map((a) => a.name)
  return {
    changes: compareWorldBranches(original, branch),
    left: colleagues(actor.locationId),
    joined: colleagues(room.id),
  }
}
export function scenarioLink(event: string, actor: Actor, room: Venue & { companion?: string }) {
  const scenario = defineReconstructionScenario({
    id: 'replay',
    title: `${actor.name} → ${room.name}`,
    forkEventId: event,
    mode: 'rule-compatible',
    seed: 3,
    decisions: [actor.entityId, room.companion]
      .filter((id): id is string => !!id)
      .map((id, i) => ({
        id: 'decision-' + (i + 1),
        kind: 'MOVE_ENTITY',
        actorId: id,
        targetIds: [room.id],
        parameters: {},
        preconditions: [],
      })),
  })
  return '/reconstruction/v3?scenario=' + encodeURIComponent(encodeSharedScenario(scenario))
}
