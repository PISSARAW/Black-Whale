import type { CombatSide, CombatState } from './types'
import type { Vec2, WallSegment } from '@black-whale/scene-kit/tour/types'
import {
  corridor,
  gap,
  gateClear,
  HOLD,
  nearestCrate,
  pushDestination,
  sectorWalls,
  threshold,
} from './sectorGeometry'
import { lineOfSightClear } from './resolve'

export type Interaction = 'door' | 'light' | 'push' | 'break' | 'shu'
type Trace = { kind: Interaction | 'fight'; at: Vec2 }
export type SectorHistory = { closed: boolean; dark: boolean; broken: string[]; traces: Trace[] }
export type Sector = SectorHistory & {
  cargo: WallSegment[]
  heard: Vec2 | null
  heardAt: number
  passenger: boolean
  guard: boolean
  readyAt: number
}

export function historyOf(s: SectorHistory): SectorHistory {
  return { closed: s.closed, dark: s.dark, broken: [...s.broken], traces: s.traces.slice(-12) }
}
export function installSector(state: CombatState, history?: SectorHistory): CombatState {
  if (state.terrain.id !== HOLD) return state
  const cargo = state.terrain.walls.filter((w) => w.structureId?.startsWith(HOLD + '-crate-'))
  const sector: Sector = {
    ...(history ? historyOf(history) : { closed: false, dark: false, broken: [], traces: [] }),
    cargo,
    heard: null,
    heardAt: -10,
    passenger: false,
    guard: false,
    readyAt: 0,
  }
  return sectorWalls({ ...state, environment: { ...state.environment, sector } })
}

export function seesAcrossSector(state: CombatState, side: CombatSide) {
  const { player, opponent } = state
  if (!state.environment.sector?.dark || state[side].gyo) return true
  return gap(player.position, opponent.position) <= Math.max(4, state[side].en ?? 0)
}

function audible(from: Vec2, to: Vec2, s: { closed: boolean; range: number }) {
  if (corridor(from) === corridor(to)) return gap(from, to) <= s.range
  const path = gap(from, threshold) + gap(to, threshold)
  return path + (s.closed ? 15 : 2) <= s.range
}

export function sectorSound(state: CombatState, side: CombatSide, volume: number): CombatState {
  const env = state.environment,
    s = env.sector
  if (!s) return state
  const at = state[side].position
  const sound = { closed: s.closed, range: volume * 8 }
  const passenger = audible(at, [15, -6], sound)
  const guard = audible(at, [23, 8], sound)
  const heard = side === 'player' && audible(at, state.opponent.position, sound)
  const witnesses = env.witnesses + Number(passenger && !s.passenger)
  const securityAlert = Math.min(5, env.securityAlert + Number(guard))
  const interventionIn = env.interventionIn ?? intervention(securityAlert, witnesses)
  const sector = {
    ...s,
    passenger: s.passenger || passenger,
    guard: s.guard || guard,
    heard: heard ? at : s.heard,
    heardAt: heard ? state.clock : s.heardAt,
  }
  return {
    ...state,
    environment: {
      ...env,
      noise: env.noise + volume,
      witnesses,
      securityAlert,
      interventionIn,
      sector,
    },
  }
}

function intervention(alert: number, witnesses: number) {
  return alert >= 2 || witnesses >= 3 ? 8 : null
}
export function trace(state: CombatState, kind: Trace['kind'], side: CombatSide) {
  const s = state.environment.sector
  if (!s) return state
  const traces = [...s.traces, { kind, at: state[side].position }].slice(-12)
  return { ...state, environment: { ...state.environment, sector: { ...s, traces } } }
}

export function interact(state: CombatState, kind: Interaction): CombatState {
  const s = state.environment.sector,
    p = state.player
  if (!s || state.clock < s.readyAt || p.condition !== 'ready' || p.intent || p.ko) return state
  const result = operate(state, s, kind)
  if (!result) return state
  const sector = { ...result.environment.sector!, readyAt: state.clock + 0.45 }
  const next = trace({ ...result, environment: { ...result.environment, sector } }, kind, 'player')
  if (kind === 'light' || kind === 'shu') return next
  return sectorSound(next, 'player', kind === 'break' ? 3 : 1)
}

function operate(state: CombatState, s: Sector, kind: Interaction) {
  if (kind === 'door') {
    if (!s.closed && !gateClear(state)) return null
    return sectorWalls({
      ...state,
      environment: { ...state.environment, sector: { ...s, closed: !s.closed } },
    })
  }
  if (kind === 'light')
    return { ...state, environment: { ...state.environment, sector: { ...s, dark: !s.dark } } }
  return handleCrate(state, s, kind)
}
function handleCrate(state: CombatState, s: Sector, kind: Interaction) {
  const box = nearestCrate(state)
  if (!box) return null
  const { id } = box
  if (kind === 'shu') {
    if (state.player.mode === 'zetsu' || state.player.aura <= 0) return null
    return {
      ...state,
      player: { ...state.player, shuObjectId: state.player.shuObjectId === id ? null : id },
    }
  }
  if (kind === 'break') return destroy(state, s, id)
  if (kind !== 'push') return null
  const position = pushDestination(state, box)
  if (!position) return null
  return sectorWalls({
    ...state,
    physicalObjects: { ...state.physicalObjects, [id]: { id, position, storedBy: null } },
  })
}

function destroy(state: CombatState, s: Sector, id: string) {
  const p = state.player
  if (p.shuObjectId === id || p.aura < 8 || p.mode === 'zetsu') return null
  const sector = { ...s, broken: [...s.broken, id] }
  return sectorWalls({
    ...state,
    player: { ...p, aura: p.aura - 8 },
    environment: { ...state.environment, sector },
  })
}

// Investigate only the last audible position, never a hidden fighter's current location.
export function investigate(state: CombatState): Vec2 | null {
  const s = state.environment.sector
  if (!s?.heard || state.clock - s.heardAt > 3) return null
  const from = state.opponent.position
  const target = corridor(from) === corridor(s.heard) ? s.heard : threshold
  if (gap(from, target) < 0.8 || !lineOfSightClear(state.terrain.walls, from, target)) return null
  return [target[0] - from[0], target[1] - from[1]]
}
