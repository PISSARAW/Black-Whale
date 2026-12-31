import { expectsLow, rememberExchange, type Exchange } from './opponentBehavior'
import { hiddenByTerrain } from './terrainSight'
import { currentlyLocatedTarget } from './opponentAwareness'
import { readCounterplay, seesCombatBody } from './fightCounterplay'
import { styleReactionFrames } from './styleMobility'
import {
  EMPTY_INPUT,
  type ArcadeFighter,
  type FightInput,
  type FightState,
  type MoveSlot,
} from './types'

type Habit = 'low' | 'air' | 'strike' | 'projectile'
export interface OpponentHabits {
  exchanges?: readonly Exchange[]
  lastContact?: number
  projectileKeys?: readonly string[]
  lastFrame: number
  seenAttackFrame: number | null
  firstSeenAt: number
  target?: { x: number; y: number; at: number }
  lastProjectile?: string
  sightings: readonly { kind: Habit; at: number }[]
}
declare module './types' {
  interface ArcadeFighter {
    observedHabits?: OpponentHabits
  }
}

/** Remember manifested actions only: no input buffers, analysis, private replies or future branch. */
export function rememberOpponentHabits(state: FightState, fighter: ArcadeFighter): ArcadeFighter {
  if (state.forecastSimulation || state.parallelFuture || fighter.blackVoiceAutopilot)
    return fighter
  const memory = freshMemory(state, fighter)
  if (memory.lastFrame === state.frame) return fighter
  const target = currentlyLocatedTarget({ ...state, opponent: fighter })
  let next = rememberBody(
    state,
    { ...memory, lastFrame: state.frame, target: target ?? memory.target },
    fighter,
  )
  const cue = readCounterplay({ ...state, opponent: fighter }, 'opponent')
  if (cue?.kind === 'projectile') next = rememberShot(next, cue.key, state.frame)
  next = rememberExchange(
    state,
    next,
    seesCombatBody(fighter) && !hiddenByTerrain(state, 'opponent'),
  )
  return {
    ...fighter,
    observedHabits: {
      ...next,
      sightings: next.sightings.filter((entry) => state.frame - entry.at <= 900).slice(-12),
    },
  }
}
function rememberBody(
  state: FightState,
  memory: OpponentHabits,
  observer: ArcadeFighter,
): OpponentHabits {
  if (!seesCombatBody(observer) || hiddenByTerrain(state, 'opponent')) return memory
  const attack = state.player.attack
  if (!attack) return { ...memory, seenAttackFrame: null }
  const kind = visibleBodyHabit(state, observer)
  if (!kind) return memory
  const newAction = memory.seenAttackFrame === null || attack.frame < memory.seenAttackFrame
  return {
    ...memory,
    seenAttackFrame: attack.frame,
    firstSeenAt: newAction ? state.frame : memory.firstSeenAt,
    sightings: newAction ? [...memory.sightings, { kind, at: state.frame }] : memory.sightings,
  }
}
function visibleBodyHabit(state: FightState, observer: ArcadeFighter): Habit | null {
  if (
    hiddenByTerrain(state, 'opponent') ||
    !seesCombatBody(observer) ||
    !state.player.attack ||
    state.player.attack.concealed
  )
    return null
  if (state.player.y > 0) return 'air'
  return state.player.crouching ? 'low' : 'strike'
}
export function repeatedHabit(fighter: ArcadeFighter, kind: Habit): boolean {
  const recent = fighter.observedHabits?.sightings.slice(-6) ?? []
  const count = recent.filter((entry) => entry.kind === kind).length
  return (
    count >= 3 && count * 2 > recent.length && recent.slice(-2).some((entry) => entry.kind === kind)
  )
}
export function habitGuardInput(state: FightState, fighter: ArcadeFighter): FightInput | null {
  if (expectsLow({ ...state, opponent: fighter }))
    return { ...EMPTY_INPUT, guard: true, down: true }
  const memory = fighter.observedHabits
  if (!memory || state.parallelFuture || !repeatedHabit(fighter, 'low')) return null
  if (
    visibleBodyHabit(state, fighter) !== 'low' ||
    state.frame - memory.firstSeenAt < styleReactionFrames(fighter)
  )
    return null
  return { ...EMPTY_INPUT, guard: true, down: true }
}
export function habitAttackSlots(state: FightState): readonly MoveSlot[] | null {
  if (
    hiddenByTerrain(state, 'opponent') ||
    state.parallelFuture ||
    !repeatedHabit(state.opponent, 'air')
  )
    return null
  return seesCombatBody(state.opponent) && state.player.y > 0
    ? ['standingHeavy', 'forwardHeavy', 'standingLight']
    : null
}

function freshMemory(state: FightState, fighter: ArcadeFighter): OpponentHabits {
  const old = fighter.observedHabits
  if (old && old.lastFrame <= state.frame) return old
  return {
    lastFrame: -1,
    seenAttackFrame: null,
    firstSeenAt: state.frame,
    sightings: [],
  }
}
function rememberShot(memory: OpponentHabits, key: string, at: number): OpponentHabits {
  const keys = memory.projectileKeys ?? []
  if (key === memory.lastProjectile || keys.includes(key)) return memory
  return {
    ...memory,
    lastProjectile: key,
    projectileKeys: [...keys.slice(-11), key],
    sightings: [...memory.sightings, { kind: 'projectile', at }],
  }
}
