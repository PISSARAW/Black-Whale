import type { CombatAction, CombatState, FighterState } from '../combat/types'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { distance } from './sceneGeometry'
import { roomAt, route } from './pursuitMap'
import { lineOfSightClear } from '../combat/resolve'

export interface Pursuit {
  destination?: string
  run: Vec2[]
  trail: Vec2[]
  lastKnown?: Vec2
  previous?: Vec2
  step?: { at: Vec2; time: number }
  until: number
  visited: string[]
}

function progress(s: CombatState): Pursuit {
  return s.pursuit ?? { run: [], trail: [], until: 0, visited: [] }
}
function stopped(f: FighterState): FighterState {
  return { ...f, movement: [0, 0] }
}

export function depart(state: CombatState, destination: string | null): CombatState {
  const map = state.terrain.pursuit
  if (!map) return state
  const p = progress(state)
  if (!destination) return p.run.length ? stopRun(state, p) : state
  const from = state.player.position
  const id = roomAt(map, from)
  const door = map.passages.find((d) => d.from === id && d.to === destination)
  if (!door || state.player.condition !== 'ready' || state.player.bound > 0) return state
  const path = route(state.terrain, from, door.entry)
  if (!path.length) return state
  return {
    ...state,
    player: stopped(state.player),
    pursuit: { ...p, run: [...path, door.exit], destination },
  }
}

function stopRun(state: CombatState, p: Pursuit): CombatState {
  return {
    ...state,
    player: stopped(state.player),
    pursuit: { ...p, run: [], destination: undefined },
  }
}

export function interruptRun(state: CombatState, action: CombatAction) {
  if (!state.pursuit?.run.length || !('side' in action) || action.side !== 'player') return state
  if (action.type === 'FACE' || action.type === 'PURSUE') return state
  return stopRun(state, state.pursuit)
}

function steer(f: FighterState, target: Vec2): FighterState {
  const d = distance(f.position, target)
  if (d < 0.001) return stopped(f)
  return { ...f, movement: [(target[0] - f.position[0]) / d, (target[1] - f.position[1]) / d] }
}

function follow(state: CombatState, p: Pursuit): CombatState {
  if (!p.run.length) return state
  const f = state.player
  if (f.condition !== 'ready' || f.bound > 0 || f.intent) return stopRun(state, p)
  const run = distance(f.position, p.run[0]) < 0.12 ? p.run.slice(1) : p.run
  if (!run.length) return stopRun(state, p)
  return { ...state, player: steer(f, run[0]), pursuit: { ...p, run } }
}

export function advancePursuit(state: CombatState) {
  const map = state.terrain.pursuit
  if (!map || state.hitstop > 0 || state.outcome !== 'playing') return state
  let p = footsteps(state, progress(state))
  const room = roomAt(map, state.player.position)
  if (room && room !== p.visited.at(-1)) p = { ...p, visited: [...p.visited, room].slice(-24) }
  if (p.trail.length) {
    const next = followTrail(state, p)
    return follow(next, next.pursuit)
  }
  return follow({ ...state, pursuit: p }, p)
}

function pFromTrail(state: CombatState, p: Pursuit) {
  if (state.clock > p.until) return { ...p, trail: [] }
  if (distance(state.opponent.position, p.trail[0]) < 0.14) return { ...p, trail: p.trail.slice(1) }
  return p
}
function followTrail(state: CombatState, p: Pursuit) {
  const next = pFromTrail(state, p)
  const opponent = next.trail.length
    ? steer(state.opponent, next.trail[0])
    : stopped(state.opponent)
  return { ...state, opponent, pursuit: next }
}

function footsteps(state: CombatState, p: Pursuit) {
  const at = state.player.position
  if (p.previous && distance(p.previous, at) < 0.2) return p
  const step = p.previous && state.player.mode !== 'zetsu' ? { at, time: state.clock } : p.step
  return { ...p, previous: at, step }
}

// Sound travels through openings. A quiet player leaves only the previous lead.
function clue(state: CombatState, visible: boolean) {
  if (visible) return state.player.position
  const p = progress(state),
    from = state.opponent.position
  if (!p.step || state.clock - p.step.time > 0.7) return null
  const at = p.step.at
  if (distance(from, at) > 30) return null
  if (p.lastKnown && distance(p.lastKnown, at) < 0.6) return null
  const path = route(state.terrain, from, at)
  let length = 0,
    prior = from
  for (const point of path) {
    length += distance(prior, point)
    prior = point
  }
  return path.length && length <= 30 ? at : null
}

export function pursue(state: CombatState): CombatState {
  const p = progress(state),
    from = state.opponent.position,
    at = state.player.position
  const visible = lineOfSightClear(state.terrain.walls, from, at)
  const lead = clue(state, visible)
  const updated = lead ? { ...p, lastKnown: lead, until: state.clock + 8 } : p
  const target = updated.lastKnown
  if (!target || state.clock > updated.until)
    return { ...state, opponent: stopped(state.opponent), pursuit: { ...updated, trail: [] } }
  const trail = route(state.terrain, from, target)
  return {
    ...state,
    pursuit: { ...updated, trail },
    opponent: trail.length ? steer(state.opponent, trail[0]) : stopped(state.opponent),
  }
}

export function needsPursuit(state: CombatState) {
  const map = state.terrain.pursuit
  if (!map) return false
  const from = state.opponent.position,
    to = state.player.position
  return distance(from, to) > 2.1 || !lineOfSightClear(state.terrain.walls, from, to)
}
