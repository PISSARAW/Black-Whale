import type { Character } from '@black-whale/contracts'
import { planTrajectory, type PlannedLeg } from './trajectory.js'

type Route = Pick<Character, 'id' | 'mapTrajectory'>

function boundary(leg: PlannedLeg) {
  if (leg.presenceKind === 'SIGHTING') return 'event'
  if (!leg.until) return 'open'
  return leg.until.exclusive ? 'explicit' : 'handoff'
}

/** Editorial report over the complete catalogue, before event resolution. Never serve as reader data. */
export function auditTrajectories(characters: readonly Route[]) {
  const legs = characters.flatMap(({ id, mapTrajectory = [] }) =>
    planTrajectory(mapTrajectory).map((leg) => ({
      ...leg,
      characterId: id,
      boundary: boundary(leg),
      implicitCertainty: mapTrajectory[leg.index]!.certainty === undefined,
    })),
  )
  const withoutRoute = characters.filter((row) => !row.mapTrajectory?.length).map(({ id }) => id)
  const summary = {
    characters: characters.length,
    withRoute: characters.length - withoutRoute.length,
    legs: legs.length,
    implicitCertainty: legs.filter((leg) => leg.implicitCertainty).length,
    open: legs.filter((leg) => leg.boundary === 'open').length,
    handoff: legs.filter((leg) => leg.boundary === 'handoff').length,
    explicit: legs.filter((leg) => leg.boundary === 'explicit').length,
    sightings: legs.filter((leg) => leg.presenceKind === 'SIGHTING').length,
    continuous: legs.filter((leg) => leg.presenceKind === 'CONTINUOUS').length,
    needsReview: legs.filter((leg) => leg.presenceKind === 'UNSPECIFIED').length,
  }
  return { summary, withoutRoute, legs }
}
