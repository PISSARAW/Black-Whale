import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { EN_COST } from '../nen/en'
import { spend } from '../aura'
import type { NavGraph } from '../navmesh'
import { INSPECT_COST } from './inspect'
import { distance } from '../walkable'
import { initialBelief, type Percept } from './belief'
import type { HunterIntents, HunterState, HunterWorld } from './patrol'
import { hunterProfile } from './profiles'

const TUBEPPA = 'tier-1-royal-residential-sector-room-1005-'
export const TUBEPPA_EXIT = TUBEPPA + 'kitchen'
export const TUBEPPA_VESTIBULE = TUBEPPA + 'entrance'
export const TUBEPPA_SALON = TUBEPPA + 'living'
export const TUBEPPA_DINING = TUBEPPA + 'dining'

export const ROYAL_AURA_RESERVE = 40
const ROYAL_SEARCH_SECONDS = 8
const SEARCH_AURA = 25
const CUE_MEMORY_SECONDS = 10

export interface RoyalTactics {
  elapsed: number
  spent: number
  heard: Record<string, number>
  sightGrace: number
  waypoint: number
}

export function startRoyalTactics(): RoyalTactics {
  return { elapsed: 0, spent: 0, heard: {}, sightGrace: 0, waypoint: 0 }
}

export function freshRoyalPercept(state: HunterState, world: HunterWorld) {
  const tactics = state.royal ?? startRoyalTactics()
  const heard = Object.fromEntries(
    Object.entries(tactics.heard)
      .map(([key, time]) => [key, time - world.dt] as const)
      .filter(([, time]) => time > 0),
  )
  const seen = world.percept?.kind === 'sight'
  const sightGrace = seen ? 1 : Math.max(0, tactics.sightGrace - world.dt)
  let percept = listensTo(state, world.percept) ? world.percept : null
  if (seen && tactics.sightGrace > 0 && state.mode !== 'search') percept = null
  const key = cueKey(percept)
  if (key) {
    if (heard[key]) percept = null
    heard[key] = CUE_MEMORY_SECONDS
  }
  return { percept, royal: { ...tactics, heard, sightGrace } }
}

function listensTo(state: HunterState, cue: Percept | null): boolean {
  const guarding = state.mode === 'listen' && state.spaceId === TUBEPPA_EXIT
  return !guarding || !cue || cue.spaceId === TUBEPPA_EXIT || (cue.kind === 'sound' && cue.sharp)
}

function cueKey(percept: Percept | null): string | null {
  if (percept?.kind !== 'sound') return null
  return percept.trailId ?? 'room/' + percept.spaceId
}

export function endRoyalSearch(state: HunterState): HunterState {
  return {
    ...state,
    mode: 'patrol',
    belief: initialBelief(),
    path: [],
    walk: undefined,
    royal: { ...state.royal!, elapsed: 0, spent: 0 },
  }
}

export function limitRoyalSearch(state: HunterState): HunterState {
  const tactics = state.royal
  if (!tactics || state.mode !== 'search') return state
  return tactics.elapsed + 1e-8 >= ROYAL_SEARCH_SECONDS ? endRoyalSearch(state) : state
}

export function royalIntents(state: HunterState, intents: HunterIntents): HunterIntents {
  const tactics = state.royal
  if (!tactics) return intents
  return {
    sweep:
      intents.sweep &&
      state.mode === 'listen' &&
      state.pool.available >= ROYAL_AURA_RESERVE + EN_COST,
    inspect:
      intents.inspect &&
      state.belief.at !== null &&
      state.spaceId === state.belief.spaceId &&
      distance(state.position, state.belief.at) < 3 &&
      tactics.spent + INSPECT_COST < SEARCH_AURA &&
      state.pool.available >= ROYAL_AURA_RESERVE + INSPECT_COST,
  }
}

export function payRoyalSearch(state: HunterState, dt: number, intents: HunterIntents) {
  const tactics = state.royal!
  const inspection = intents.inspect ? INSPECT_COST : 0
  const drain = Math.max(
    0,
    Math.min(
      hunterProfile(state.profileId).searchDrain * dt,
      state.pool.available - ROYAL_AURA_RESERVE - inspection,
      SEARCH_AURA - tactics.spent - inspection,
    ),
  )
  return {
    pool: spend(state.pool, drain),
    royal: { ...tactics, elapsed: tactics.elapsed + dt, spent: tactics.spent + drain + inspection },
  }
}

// The kitchen is a dead end. The bedroom and bathroom give the player a
// full out-and-back interval on the far side of the salon.
const ROUND = [
  TUBEPPA_EXIT,
  TUBEPPA_DINING,
  TUBEPPA_SALON,
  TUBEPPA + 'bedroom',
  TUBEPPA + 'bathroom',
  TUBEPPA_SALON,
  TUBEPPA_DINING,
]
const GUARD_SECONDS = 5
const BRANCH_LOOK_SECONDS = 3

export function tubeppaRoute(state: HunterState, graph: NavGraph): HunterState | null {
  const tactics = state.royal
  if (!tactics || !graph.centers.has(TUBEPPA_EXIT)) return null
  return { ...state, walk: undefined, path: [ROUND[tactics.waypoint]] }
}

export function royalArrival(state: HunterState, graph: NavGraph) {
  const room = state.path[0]
  const door = graph.centers.get(TUBEPPA_DINING)
  const tactics = state.royal!
  const waypoint = (tactics.waypoint + 1) % ROUND.length
  const pauses = room === TUBEPPA_EXIT ? GUARD_SECONDS : BRANCH_LOOK_SECONDS
  return {
    royal: { ...tactics, waypoint },
    ...(room === TUBEPPA_EXIT && door
      ? {
          heading: [door[0] - state.position[0], door[1] - state.position[1]] as Vec2,
        }
      : {}),
    listening: room === TUBEPPA_SALON || room === TUBEPPA_DINING ? 0.1 : pauses,
  }
}

export function isTubeppaWaypoint(state: HunterState): boolean {
  return Boolean(state.royal && state.path[0]?.startsWith(TUBEPPA))
}

export function plannedMove(state: HunterState, terrain: string | null) {
  const planned = terrain === 'tubeppa' && state.royal ? ROUND[state.royal.waypoint] : null
  return {
    room:
      state.mode === 'search' ? state.belief.spaceId : (state.path[0] ?? planned ?? state.spaceId),
    delay: state.held + (state.mode === 'listen' ? state.listening : 0),
  }
}
