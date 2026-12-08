import { saveArenaHandoff } from '$lib/arena/bridge'
import {
  infiltrationArenaHandoff,
  saveInfiltrationArenaCheckpoint,
} from '$lib/infiltration/arenaBridge'
import type { InfiltrationState } from '$lib/infiltration/state'

export function prepareInfiltrationEscape(game: InfiltrationState, heading: number): boolean {
  const id = `infiltration-${crypto.randomUUID()}`
  const handoff = infiltrationArenaHandoff(game, id, `${location.pathname}${location.search}`)
  if (!handoff) return false
  saveInfiltrationArenaCheckpoint(sessionStorage, {
    version: 1,
    handoffId: id,
    state: game,
    context: { selectedMission: game.mission.id, heading },
  })
  saveArenaHandoff(sessionStorage, handoff)
  return true
}
