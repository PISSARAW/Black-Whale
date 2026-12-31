import { troupeMember } from '@black-whale/clash/troupeMembership'
import { distance } from './fighter'
import { lineOfSightClear } from './resolve'
import { otherSide, type CombatState, type CombatSide } from './types'
import type { HatsuCast } from './hatsuCast'

const ranges = new Map<string, number>([
  ['chain-jail', 5],
  ['bungee-gum', 10],
  ['steal-chain', 3.2],
  ['illumi-needle-people', 3],
  ['snake-arm', 5],
  ['nen-stitches', 3],
  ['body-and-soul', 2.8],
  ['bloody-mary', 10],
  ['silent-majority', 8],
  ['cross-game', 8],
  ['lsdf', 8],
  ['biohazard-hinrigh', 5],
  ['rihan-predator', 12],
])

export function loan(state: CombatState, side: CombatSide) {
  return state.nenEffects.find(
    (e) =>
      e.kind === 'CAPTURED_ABILITY' &&
      e.owner === side &&
      e.sourceHatsuId === 'steal-chain' &&
      e.detail,
  )
}

export function analyzed(state: CombatState, side: CombatSide) {
  const prep = state[side].hatsuPreparation
  return (
    prep?.id === 'rihan-predator' &&
    prep.expiresAt >= state.clock &&
    !!prep.targetHatsuId &&
    prep.targetHatsuId === state.lastHatsuBySide[otherSide(side)]
  )
}

export function needsPreparation(
  state: CombatState,
  id: string | undefined,
): id is 'parallel-future' | 'rihan-predator' {
  const prep = state.player.hatsuPreparation
  if (id === 'parallel-future') return prep?.id !== id || prep.expiresAt < state.clock
  return id === 'rihan-predator' && (!analyzed(state, 'player') || (prep?.observations ?? 0) < 3)
}

export function targetIssue(
  state: CombatState,
  cast: Pick<HatsuCast, 'side' | 'hatsuId' | 'targetAt' | 'anchorId'>,
) {
  const { side, hatsuId: id } = cast
  if (!id || state.legacyHatsu) return null
  const other = otherSide(side)
  const issue = condition(state, side, id)
  if (issue) return issue
  const range = ranges.get(id)
  if (!range) return null
  const from = state[side].position
  const to = id === 'bungee-gum' && cast.targetAt ? cast.targetAt : state[other].position
  if (!(distance(from, to) <= range)) return 'range'
  if (!lineOfSightClear(sightWalls(state, cast), from, to)) return 'wall'
  return null
}

export function warned(state: CombatState, side: CombatSide) {
  const sequence = state[side].hatsuSequence
  return sequence?.id === 'cross-game' && (state.legacyHatsu || state.clock - sequence.lastAt <= 4)
}

function condition(state: CombatState, side: CombatSide, id: string) {
  const other = otherSide(side)
  switch (id) {
    case 'chain-jail':
      return canRestrain(state, other) ? null : 'troupe'
    case 'cats-name':
      return state[side].condition === 'down' ? null : 'down'
    case 'stealth-dolphin':
      return loan(state, side) ? null : 'loan'
    case 'rihan-predator':
      return state[other].in && !state[side].gyo ? 'hidden' : null
    default:
      return null
  }
}

function canRestrain(state: CombatState, other: CombatSide) {
  const target = state.roster?.[other]
  return target && troupeMember(target)
}
function sightWalls(
  state: CombatState,
  cast: Pick<HatsuCast, 'hatsuId' | 'targetAt' | 'anchorId'>,
) {
  if (cast.hatsuId !== 'bungee-gum' || !cast.targetAt || !cast.anchorId) return state.terrain.walls
  return state.terrain.walls.filter((wall) => wall.structureId !== cast.anchorId)
}
