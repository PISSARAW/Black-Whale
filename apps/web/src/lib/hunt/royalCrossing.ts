import type { Percept } from './hunter/belief'
import type { NavGraph } from './navmesh'
import {
  TUBEPPA_DINING,
  TUBEPPA_EXIT,
  TUBEPPA_SALON,
  TUBEPPA_VESTIBULE,
} from './hunter/royalTactics'
import type { HuntState } from './state'
import { appendTrace } from './traces'
import { distance } from './walkable'

export const DIVERSION_DELAY = 6
const AUDIBLE_FOR = 1.5
const NOISE_RANGE = 24
const DISTANT_NOISE_RANGE = 19
const EXFIL_RADIUS = 2
const GUARD_RADIUS = 3.5

export function canPrepareDiversion(state: HuntState): boolean {
  return (
    state.terrain === 'tubeppa' &&
    Boolean(state.hunter.royal) &&
    state.player.spaceId === TUBEPPA_VESTIBULE &&
    state.player.atRest &&
    state.outcome === 'playing' &&
    state.diversionAt === undefined
  )
}

export function prepareDiversion(state: HuntState): HuntState {
  if (!canPrepareDiversion(state)) return state
  const diversionAt = state.clock + DIVERSION_DELAY
  return {
    ...state,
    diversionAt,
    traces: appendTrace(state.traces, {
      kind: 'noise',
      actor: 'player',
      terrain: 'tubeppa',
      spaceId: TUBEPPA_VESTIBULE,
      position: state.player.position,
      createdAt: diversionAt,
      strength: 1,
      falseTrail: true,
    }),
  }
}

export function heardDiversion(state: HuntState, graph: NavGraph): Percept | null {
  const { hunter } = state
  if (!hunter.royal || !hunter.spaceId) return null
  const noise = state.traces.findLast(
    (event) =>
      event.kind === 'noise' &&
      event.terrain === state.terrain &&
      event.createdAt <= state.clock &&
      state.clock - event.createdAt <= AUDIBLE_FOR,
  )
  if (!noise) return null
  if (
    !canHearNoise(hunter.spaceId, noise.spaceId, {
      graph,
      gap: distance(noise.position, hunter.position),
    })
  )
    return null
  return {
    kind: 'sound',
    at: noise.position,
    spaceId: noise.spaceId,
    sharp: true,
    trailId: [noise.terrain, noise.spaceId, noise.createdAt].join('/'),
  }
}

function canHearNoise(
  room: string,
  source: string,
  { graph, gap }: { graph: NavGraph; gap: number },
): boolean {
  if (gap > NOISE_RANGE) return false
  const throughKitchen =
    room === TUBEPPA_EXIT &&
    graph.edges.get(TUBEPPA_DINING)?.includes(TUBEPPA_SALON) &&
    gap < DISTANT_NOISE_RANGE
  const adjacent = graph.edges.get(room) ?? []
  return Boolean(
    throughKitchen ||
    room === source ||
    adjacent.includes(TUBEPPA_SALON) ||
    adjacent.includes(source),
  )
}

export function royalExit(state: HuntState, graph: NavGraph): string | null {
  if (!state.hunter.royal || state.targetSpaceId !== TUBEPPA_EXIT) return state.targetSpaceId
  const exit = graph.centers.get(TUBEPPA_EXIT)
  if (!exit || distance(exit, state.player.position) > EXFIL_RADIUS) return null
  const hunter = state.hunter
  const guarded =
    !hunter.neutralized &&
    hunter.held <= 0 &&
    hunter.spaceId === TUBEPPA_EXIT &&
    distance(exit, hunter.position) <= GUARD_RADIUS
  return guarded ? null : TUBEPPA_EXIT
}

export function diversionConfirmed(state: HuntState): boolean {
  const id = ['tubeppa', TUBEPPA_VESTIBULE, state.diversionAt].join('/')
  return Boolean(state.misdirections?.includes(id))
}
