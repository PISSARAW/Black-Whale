import type { CombatState, CombatSetup, MatchOutcome } from '../combat/types'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { lineOfSightClear } from '../combat/resolve'
import { CASINO_CHASE, roomAt, type PursuitMap } from './pursuitMap'
import { distance } from './sceneGeometry'
import type { ArenaTerrainId } from './terrain'

type Copy = [string, string]
interface Contract {
  title: Copy
  instruction: Copy
  success: Copy
  seconds: number
  terrain: ArenaTerrainId
}
export const contracts = {
  protection: {
    title: ['Protection', 'Protection'],
    terrain: 'tier-3-observation-deck',
    seconds: 35,
    instruction: [
      'Défends ta position de départ pendant 35 s. Si l’adversaire y reste seul 4 s au total, la balise tombe.',
      'Defend your starting point for 35 s. Four seconds of uncontested enemy presence in total disable the beacon.',
    ],
    success: ['Balise protégée', 'Beacon protected'],
  },
  escape: {
    title: ['Fuite', 'Escape'],
    terrain: CASINO_CHASE,
    seconds: 45,
    instruction: [
      'Quitte le casino et rejoins la traverse arrière en 45 s. Suis les sorties dorées, sans éliminer ton rival.',
      'Leave the casino and reach the aft passage in 45 s. Follow the gold exits without eliminating your rival.',
    ],
    success: ['Évacuation réussie', 'Evacuation complete'],
  },
  capture: {
    title: ['Capture', 'Capture'],
    terrain: 'tier-1-banquet-hall',
    seconds: 60,
    instruction: [
      'Touche ou immobilise ta cible, puis reste à moins de 2,5 m pendant 2 s sans être touché. Garde-la en vie.',
      'Hit or restrain your target, then stay within 2.5 m for 2 s without getting hit. Keep the target alive.',
    ],
    success: ['Cible capturée', 'Target captured'],
  },
  endurance: {
    title: ['Survie', 'Survival'],
    terrain: 'tier-2-screening-room',
    seconds: 45,
    instruction: [
      'Tiens 45 s. Les points que tu marques ne raccourcissent pas le chrono.',
      'Last 45 s. Scoring points does not shorten the timer.',
    ],
    success: ['Survie réussie', 'You survived'],
  },
} satisfies Record<string, Contract>
export type ObjectiveId = keyof typeof contracts
export const objectiveIds = Object.keys(contracts) as ObjectiveId[]
export function objectiveId(value: unknown) {
  return objectiveIds.find((id) => id === value)
}
export type ObjectiveState = {
  id: ObjectiveId
  origin: Vec2
  at: number
  progress: number
  contactUntil: number
  hitAt: number
  reason?: 'timeout' | 'breach' | 'points' | 'target' | 'defeat' | 'neutralized' | 'success'
}
export function initialObjective(
  id: ObjectiveId | undefined,
  setup: CombatSetup,
): ObjectiveState | undefined {
  if (!id) return undefined
  return { id, origin: setup.playerAt, at: 0, progress: 0, contactUntil: -1, hitAt: -1 }
}
const destination = 'tier-1-c-aft-passage'
export function recommendedExit(map: PursuitMap, current?: string) {
  const queue = [destination]
  const visited = new Set(queue)
  for (const target of queue) {
    for (const door of map.passages) {
      if (door.to !== target || visited.has(door.from)) continue
      if (door.from === current) return target
      visited.add(door.from)
      queue.push(door.from)
    }
  }
  return null
}
export function inZone(game: CombatState, at: Vec2, anchor: Vec2) {
  return distance(at, anchor) <= 3 && lineOfSightClear(game.terrain.walls, at, anchor)
}
export function beaconDirection(game: CombatState): Vec2 | null {
  const goal = game.objective
  if (goal?.id !== 'protection' || game.opponent.condition !== 'ready' || game.opponent.intent)
    return null
  const from = game.opponent.position
  if (distance(from, game.player.position) <= 2.4) return null
  if (inZone(game, from, goal.origin) && !inZone(game, game.player.position, goal.origin))
    return [0, 0]
  return [goal.origin[0] - from[0], goal.origin[1] - from[1]]
}

function capture(game: CombatState, goal: ObjectiveState, dt: number) {
  trackContact(game, goal)
  const from = game.player.position,
    to = game.opponent.position
  const vulnerable = goal.contactUntil >= game.clock || game.opponent.bound > 0
  const close = distance(from, to) <= 2.5 && lineOfSightClear(game.terrain.walls, from, to)
  goal.progress = vulnerable && close && game.player.condition === 'ready' ? goal.progress + dt : 0
}
function trackContact(game: CombatState, goal: ObjectiveState) {
  const e = game.lastEvent
  if (e && e.points > 0 && e.at > goal.hitAt) {
    goal.hitAt = e.at
    goal.contactUntil = e.attacker === 'player' ? e.at + 5 : -1
    if (e.attacker === 'opponent') goal.progress = 0
  }
}

function update(game: CombatState, goal: ObjectiveState) {
  const dt = Math.max(0, game.clock - goal.at)
  goal.at = game.clock
  if (goal.id === 'capture') capture(game, goal, dt)
  if (
    goal.id === 'protection' &&
    game.opponent.condition === 'ready' &&
    inZone(game, game.opponent.position, goal.origin) &&
    !inZone(game, game.player.position, goal.origin)
  )
    goal.progress += dt
}

function reached(game: CombatState, goal: ObjectiveState) {
  if (goal.id === 'capture') return goal.progress >= 2 - 1e-8
  if (goal.id === 'escape' && game.terrain.pursuit)
    return roomAt(game.terrain.pursuit, game.player.position) === destination
  return false
}
function decision(game: CombatState, goal: ObjectiveState): ObjectiveState['reason'] {
  if (game.outcome === 'lost' || game.player.condition === 'ko') return 'defeat'
  if (game.opponent.score >= 5) return 'points'
  if (goal.id === 'protection' && goal.progress >= 4 - 1e-8) return 'breach'
  return checkGoal(game, goal)
}
function checkGoal(game: CombatState, goal: ObjectiveState): ObjectiveState['reason'] {
  if (game.outcome === 'won' || game.opponent.condition === 'ko')
    return goal.id === 'capture' || goal.id === 'escape' ? 'target' : 'neutralized'
  if (game.clock <= contracts[goal.id].seconds + 1e-8 && reached(game, goal)) return 'success'
  if (game.clock + 1e-8 < contracts[goal.id].seconds) return
  return goal.id === 'escape' || goal.id === 'capture' ? 'timeout' : 'success'
}
export function settleObjective(game: CombatState): CombatState {
  if (!game.objective || game.objective.reason) return game
  const goal = { ...game.objective }
  update(game, goal)
  goal.reason = decision(game, goal)
  const outcome: MatchOutcome = goal.reason
    ? goal.reason === 'success' || goal.reason === 'neutralized'
      ? 'won'
      : 'lost'
    : 'playing'
  return { ...game, objective: goal, outcome }
}
