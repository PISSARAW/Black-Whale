import type { Vec2, WallSegment } from '@black-whale/scene-kit/tour/types'
import { canSeeAtDistance, environmentModifiers } from './environment'
import { HEARING_RANGE, THROUGH_A_WALL, senseAround } from './feedback'
import type { ContractEnvironment } from './contracts/types'
import type { Percept } from './hunter/belief'
import type { HunterState } from './hunter/patrol'
import type { NavGraph } from './navmesh'
import { CONTACT_RANGE } from './outcome'
import type { HuntState } from './state'
import { distance, segmentClear } from './walkable'
import { heardDiversion } from './royalCrossing'

interface TerrainPerception {
  graph: NavGraph
  environment: ContractEnvironment
  walls: readonly WallSegment[]
}

function earshot(player: string | null, hunter: string | null, graph: NavGraph) {
  if (!player || !hunter) return 'apart'
  if (player === hunter) return 'same'
  return graph.edges.get(player)?.includes(hunter) ? 'adjacent' : 'apart'
}

export function hunterPercept(state: HuntState, terrain: TerrainPerception): Percept | null {
  const { player, hunter } = state
  const gap = distance(player.position, hunter.position)
  const spaces = earshot(player.spaceId, hunter.spaceId, terrain.graph)
  const diversion = heardDiversion(state, terrain.graph)
  if (spaces === 'apart') return diversion
  if (hunterSees(state, terrain, gap))
    return { kind: 'sight', at: player.position, spaceId: player.spaceId, sharp: true }
  if (diversion || player.atRest) return diversion
  const range = HEARING_RANGE * environmentModifiers(terrain.environment).hearing
  const volume = Math.max(0, 1 - gap / range) * (spaces === 'adjacent' ? THROUGH_A_WALL : 1)
  return volume > footstepThreshold(state) ? footstepClue(state, terrain.graph) : null
}

function hunterSees(
  { player, hunter }: HuntState,
  { walls, environment }: TerrainPerception,
  gap: number,
) {
  return (
    hunter.heading &&
    facing(hunter.heading, [
      player.position[0] - hunter.position[0],
      player.position[1] - hunter.position[1],
    ]) &&
    canSeeAtDistance(environment, { distance: gap, gyo: false, targetAuraVisible: false }) &&
    segmentClear(hunter.position, player.position, { walls, radius: 0.06 })
  )
}

function footstepThreshold({ hunter, player }: HuntState): number {
  if (!hunter.royal) return 0.15
  if (player.running) return 0.11
  return player.nen === 'zetsu' ? 0.27 : 0.15
}

function footstepClue(state: HuntState, graph: NavGraph): Percept {
  const { player } = state
  const trail = state.traces.findLast(
    (event) => event.actor === 'player' && event.kind === 'footstep',
  )
  const trailId =
    trail?.spaceId === player.spaceId
      ? [trail?.terrain, trail?.spaceId, trail?.createdAt].join('/')
      : undefined
  return {
    kind: 'sound',
    at: (player.spaceId && graph.centers.get(player.spaceId)) || player.position,
    spaceId: player.spaceId,
    sharp: false,
    trailId,
  }
}

function facing(direction: Vec2, target: Vec2): boolean {
  const dot = direction[0] * target[0] + direction[1] * target[1]
  return dot >= Math.hypot(...direction) * Math.hypot(...target) * 0.5
}

export function contactGap(state: HuntState, walls: readonly WallSegment[]): number {
  if (!state.player.spaceId || !state.hunter.spaceId || state.hunter.neutralized) return Infinity
  if (contactProtected(state)) return Infinity
  const { player, hunter } = state
  const gap = distance(player.position, hunter.position)
  return gap <= CONTACT_RANGE &&
    segmentClear(player.position, hunter.position, { walls, radius: 0.2 })
    ? gap
    : Infinity
}

function contactProtected(state: HuntState): boolean {
  const trappedRoyal = state.hunter.royal && state.hunter.held > 0 && !state.advancedNen.ren
  const retreat = state.contactProtectedUntil && state.clock < state.contactProtectedUntil
  return Boolean(trappedRoyal || retreat)
}

export function playerPerception(
  state: HuntState,
  terrain: TerrainPerception,
  previous: HunterState,
) {
  return senseAround(
    {
      at: state.player.position,
      hunterAt: state.hunter.position,
      earshot: earshot(state.player.spaceId, state.hunter.spaceId, terrain.graph),
      moving: distance(previous.position, state.hunter.position) > 0.0001,
      receding:
        Boolean(state.hunter.royal) &&
        distance(state.player.position, state.hunter.position) >
          distance(state.player.position, previous.position) + 0.0001,
      hearing: environmentModifiers(terrain.environment).hearing,
    },
    state.echoes,
  )
}

export function discoveredTrail(state: HuntState, hunter: HunterState): string | null {
  const id = hunter.searchedTrail ?? confirmedDiversion(state, hunter)
  if (!id || hunter.spaceId === state.player.spaceId || state.misdirections?.includes(id))
    return null
  return id
}

function confirmedDiversion(state: HuntState, hunter: HunterState): string | null | undefined {
  const enteredSearching =
    hunter.spaceId !== state.hunter.spaceId &&
    hunter.spaceId === hunter.belief.spaceId &&
    hunter.mode === 'search'
  return enteredSearching && hunter.belief.sharp && hunter.belief.from === 'sound'
    ? hunter.belief.trailId
    : null
}
