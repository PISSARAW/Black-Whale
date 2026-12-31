/**
 * The whole of a game, as one typed value, and the pure reducer that moves it.
 *
 * Everything the player does deliberately — sweeping, dropping into Zetsu,
 * laying an entrave, taking one back, every verb of the duel — arrives here as
 * an action. Nothing in this file touches the DOM, reads a clock, or draws a
 * random number that is not already in the state, so a game is a list of
 * actions and a seed, and a bug in the aura accounting is reproducible rather
 * than anecdotal.
 *
 * The duel lives inside the hunt state rather than beside it. That is the
 * junction made structural: there is one reservoir, one ledger of placed aura,
 * and one journal, and the duel is a phase of the same game rather than a
 * second game handed the first one's numbers.
 */
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { fullPool, type AuraPool } from './aura'
import { noEchoes, quietFeedback, ring, type Echoes, type HuntFeedback } from './feedback'
import { initialHunterState, type HunterState } from './hunter/patrol'
import { EN_COST, EN_RADIUS, sweepEn, type EnSweep } from './nen/en'
import { ENTRAVE_COST } from './nen/entrave'
import { placeAura, recoverAura, type Ledger } from './nen/placed'
import { toggled, type NenState } from './nen/states'
import { record, type TelemetryEvent } from './telemetry'
import type { HuntOutcome } from './outcome'
import { duelReducer, type DuelAction } from './duel/reducer'
import { recoverInDuel } from './duel/recover'
import type { DuelState } from './duel/state'
import type { HunterProfileId } from './hunter/profiles'
import type { SealedExit } from './environment'
import type { HuntTerrainId } from './arena'
import { appendTrace, type HuntTrace } from './traces'
import { updateBelief } from './hunter/belief'
import { initialHuntSocial, reactToTrace, type HuntSocialState, type HuntWitness } from './social'
import {
  initialHatsuIntel,
  recordHatsuEvidence,
  type HatsuEvidence,
  type HuntHatsuIntel,
} from './hatsuIntel'
import {
  acceptVow,
  applyShu,
  capabilitiesOf,
  initialAdvancedNen,
  toggleRen,
  wound,
  type AdvancedNenState,
  type HuntVow,
  type WoundedLimb,
} from './nen/advanced'
import { DEFAULT_HUNT_HATSU, initialHatsu, type HuntHatsuId, type HuntHatsuState } from './hatsu'
import type { ArenaHandoffResult } from '../arena/bridge'
import { accountAction } from './auraSpend'
import { resolveArenaDuel } from './arenaOutcome'
import { canUseHuntAbility, useHatsu } from './useHatsu'
import { prepareDiversion } from './royalCrossing'
export { resolveArenaDuel } from './arenaOutcome'

export interface PlayerState {
  position: Vec2
  heading: number
  spaceId: string | null
  nen: NenState
  /** Standing still is the only thing that regenerates, so it is state. */
  atRest: boolean
  running?: boolean
}

export interface HuntState {
  /** The one declared ability brought into this run. */
  hatsu: HuntHatsuState
  player: PlayerState
  hunter: HunterState
  /** The player's reservoir and everything they have laid down, in one place. */
  ledger: Ledger
  feedback: HuntFeedback
  /** What has happened recently and is still being felt. See `ECHO_LASTS`. */
  echoes: Echoes
  outcome: HuntOutcome
  clock: number
  targetSpaceId: string | null
  duel: DuelState | null
  log: TelemetryEvent[]
  /** Serial for placement ids — no clock, no randomness, replayable. */
  nextId: number
  sealedExits: SealedExit[]
  sealedAtSpaces: string[]
  advancedNen: AdvancedNenState
  terrain: HuntTerrainId | null
  traces: HuntTrace[]
  social: HuntSocialState
  hatsuIntel: HuntHatsuIntel
  misdirections?: string[]
  objectivesAcquired?: number[]
  observations?: number[]
  diversionAt?: number
  contactPressure?: number
  contactProtectedUntil?: number
  duelOpenedAt?: number
  auraSpent?: { player: number; hunter: number }
}

export type HuntAction =
  | { type: 'WALKED'; player: Partial<PlayerState> }
  | { type: 'SWEEP'; radius?: number }
  | { type: 'ZETSU' }
  | { type: 'LAY' }
  | { type: 'TAKE' }
  | { type: 'DUEL'; action: DuelAction }
  | { type: 'TAKE_IN_DUEL' }
  | { type: 'HATSU' }
  | { type: 'DIVERT' }
  | { type: 'REN' }
  | { type: 'GYO'; on: boolean }
  | { type: 'SHU'; itemId: string; on?: boolean }
  | { type: 'VOW'; vow: HuntVow }
  | { type: 'WOUND'; limb: WoundedLimb }
  | { type: 'HATSU_CLUE'; evidence: HatsuEvidence }
  | { type: 'ARENA_DUEL_RESOLVED'; result: ArenaHandoffResult; durationSeconds: number }

export interface HuntSetup {
  playerAt: { position: Vec2; spaceId: string }
  hunterAt: { position: Vec2; spaceId: string }
  targetSpaceId: string | null
  seed?: number
  hatsu?: HuntHatsuId
  hunterProfile?: HunterProfileId
  terrain?: HuntTerrainId
  witnesses?: HuntWitness[]
}

export function initialHuntState(setup: HuntSetup): HuntState {
  return {
    hatsu: initialHatsu(setup.hatsu ?? DEFAULT_HUNT_HATSU),
    player: {
      position: setup.playerAt.position,
      heading: 0,
      spaceId: setup.playerAt.spaceId,
      nen: 'ten',
      atRest: true,
    },
    hunter: initialHunterState({
      ...setup.hunterAt,
      seed: setup.seed,
      profileId: setup.hunterProfile,
    }),
    ledger: { pool: fullPool(), placements: [] },
    feedback: quietFeedback(),
    echoes: noEchoes(),
    outcome: 'playing',
    clock: 0,
    targetSpaceId: setup.targetSpaceId,
    duel: null,
    log: [],
    nextId: 1,
    sealedExits: [],
    sealedAtSpaces: [],
    advancedNen: initialAdvancedNen(),
    terrain: setup.terrain ?? null,
    traces: [],
    social: initialHuntSocial(setup.witnesses),
    hatsuIntel: initialHatsuIntel(),
  }
}

export function huntReducer(state: HuntState, action: HuntAction): HuntState {
  return accountAction(state, reduceHuntAction(state, action), action)
}

function reduceHuntAction(state: HuntState, action: HuntAction): HuntState {
  switch (action.type) {
    case 'WALKED':
      return walked(state, action.player)
    case 'SWEEP':
      return sweep(state, action.radius)
    case 'ZETSU':
      return changeNen(state)
    case 'LAY':
      return lay(state)
    case 'TAKE':
      return take(state)
    case 'DUEL':
      return duelAction(state, action.action)
    case 'TAKE_IN_DUEL':
      return takeInDuel(state)
    case 'HATSU':
      return useHatsu(state)
    case 'DIVERT':
      return prepareDiversion(state)

    default:
      return reduceNenAction(state, action)
  }
}

function walked(state: HuntState, player: Partial<PlayerState>): HuntState {
  const entered = player.spaceId !== state.player.spaceId ? player.spaceId : null
  return {
    ...state,
    player: { ...state.player, ...player },
    log: entered
      ? record(state.log, state.clock, {
          actor: 'player',
          kind: 'enteredRoom',
          where: entered,
        })
      : state.log,
    ...(entered
      ? traceState(state, {
          kind: 'footstep',
          actor: 'player',
          terrain: state.terrain,
          spaceId: entered,
          position: player.position ?? state.player.position,
          createdAt: state.clock,
          strength: state.player.atRest ? 0.4 : 1,
          falseTrail: false,
        })
      : { traces: state.traces, social: state.social }),
    hatsu:
      player.atRest === false && state.hatsu.probableBearing
        ? { ...state.hatsu, probableBearing: null }
        : state.hatsu,
  }
}

function duelAction(state: HuntState, action: DuelAction): HuntState {
  if (action.type === 'ZETSU' && !capabilitiesOf(state.advancedNen).canBreakAway) {
    return state
  }
  if (
    action.type === 'KO' &&
    action.side === 'player' &&
    !capabilitiesOf(state.advancedNen).canUseTwoHands
  ) {
    return state
  }
  return performDuelAction(state, action)
}

function reduceNenAction(state: HuntState, action: HuntAction): HuntState {
  switch (action.type) {
    case 'REN':
      return state.player.nen === 'ten'
        ? { ...state, advancedNen: toggleRen(state.advancedNen) }
        : state
    case 'GYO':
      return state.player.nen !== 'zetsu'
        ? { ...state, advancedNen: { ...state.advancedNen, gyo: action.on } }
        : state
    case 'SHU': {
      if (state.player.nen === 'zetsu' || !capabilitiesOf(state.advancedNen).canUseTwoHands)
        return state
      const result = applyShu(state.advancedNen, state.ledger.pool, action)
      return {
        ...state,
        advancedNen: result.state,
        ledger: { ...state.ledger, pool: result.pool },
      }
    }

    default:
      return recordHuntOutcome(state, action)
  }
}

function recordHuntOutcome(state: HuntState, action: HuntAction): HuntState {
  switch (action.type) {
    case 'VOW':
      return { ...state, advancedNen: acceptVow(state.advancedNen, action.vow, state.clock) }
    case 'WOUND':
      return { ...state, advancedNen: wound(state.advancedNen, action.limb) }
    case 'HATSU_CLUE':
      return { ...state, hatsuIntel: recordHatsuEvidence(state.hatsuIntel, action.evidence) }
    case 'ARENA_DUEL_RESOLVED':
      return resolveArenaDuel(state, action.result, action.durationSeconds)
    default:
      return state
  }
}

/**
 * The player's own En. It costs the same fifteen the hunter pays and it is just
 * as loud: the sweep is recorded on both journals, because the hunter feeling it
 * is the half the player does not get told about.
 */
function sweep(state: HuntState, radius?: number): HuntState {
  if (!capabilitiesOf(state.advancedNen).canSweepEn) return state
  const { pool, sweep: cast } = sweepEn(state.ledger.pool, {
    origin: state.player.position,
    caster: state.player.nen,
    radius: Number.isFinite(radius) ? Math.min(50, Math.max(1, radius!)) : EN_RADIUS,
    bodies: [
      {
        id: 'hunter',
        position: state.hunter.position,
        nen: state.hunter.pool.available > 0 ? 'ten' : 'zetsu',
      },
    ],
  })
  if (!cast) return state

  return {
    ...state,
    ledger: { ...state.ledger, pool },
    ...(state.player.spaceId
      ? traceState(state, {
          kind: 'aura',
          actor: 'player',
          terrain: state.terrain,
          spaceId: state.player.spaceId,
          position: state.player.position,
          createdAt: state.clock,
          strength: 1,
          falseTrail: false,
        })
      : { traces: state.traces, social: state.social }),
    hunter: heardSweep(state, cast),
    // Their own sweep going out. Fifteen points leave the body whether or not
    // it finds anything, and that is worth seeing happen.
    echoes: ring(state.echoes, {
      cast: true,
      castResult: cast.auraRead.length ? 'aura' : cast.found.length ? 'presence' : 'empty',
    }),
    log: record(state.log, state.clock, {
      actor: 'player',
      kind: 'sweptEn',
      cost: EN_COST,
      where: state.player.spaceId,
    }),
  }
}

/** A hunter the sweep passed over knows exactly where it came from. */
function heardSweep(state: HuntState, cast: EnSweep): HunterState {
  if (!cast.felt.includes('hunter')) return state.hunter
  return {
    ...state.hunter,
    belief: updateBelief(state.hunter.belief, 0, {
      at: cast.origin,
      spaceId: state.player.spaceId,
      kind: 'en',
      sharp: true,
    }),
  }
}

function changeNen(state: HuntState): HuntState {
  const nen = toggled(state.player.nen)
  return {
    ...state,
    player: { ...state.player, nen },
    hatsu:
      nen !== 'zetsu' && state.hatsu.id === 'parallel-future'
        ? { ...state.hatsu, window: 0, forecastSpaceId: null, forecastAt: undefined }
        : state.hatsu,
    advancedNen:
      nen === 'zetsu'
        ? { ...state.advancedNen, ren: false, gyo: false, shuItem: null }
        : state.advancedNen,
    log: record(state.log, state.clock, {
      actor: 'player',
      kind: nen === 'zetsu' ? 'wentZetsu' : 'wentTen',
      where: state.player.spaceId,
    }),
  }
}

export function canLayEntrave(state: HuntState) {
  return (
    state.hatsu.id === 'bungee-gum' &&
    !!state.player.spaceId &&
    canUseHuntAbility(state) &&
    state.ledger.pool.available >= entraveCost(state)
  )
}

function lay(state: HuntState): HuntState {
  if (!state.player.spaceId || !canLayEntrave(state)) return state
  const cost = entraveCost(state)
  const { ledger, placed } = placeAura(state.ledger, {
    id: `entrave-${state.nextId}`,
    cost,
    at: {
      position: state.player.position,
      spaceId: state.player.spaceId,
      clock: state.clock,
      terrain: state.terrain,
    },
  })
  if (!placed) return state

  return {
    ...state,
    ledger,
    ...traceState(state, {
      kind: 'trap',
      actor: 'player',
      terrain: state.terrain,
      spaceId: placed.spaceId,
      position: placed.position,
      createdAt: state.clock,
      strength: 1,
      falseTrail: false,
    }),
    nextId: state.nextId + 1,
    log: record(state.log, state.clock, {
      actor: 'player',
      kind: 'laidEntrave',
      cost,
      where: placed.spaceId,
    }),
  }
}

function take(state: HuntState): HuntState {
  const reachable = reachableEntrave(state)
  if (!reachable) return state

  const { ledger, recovered } = recoverAura(state.ledger, reachable.id)
  if (!recovered) return state

  return {
    ...state,
    ledger,
    log: record(state.log, state.clock, {
      actor: 'player',
      kind: 'tookEntraveBack',
      cost: -recovered.cost,
      where: recovered.spaceId,
    }),
  }
}

export function reachableEntrave(state: HuntState) {
  const { position, spaceId } = state.player
  return state.ledger.placements.find(
    (placement) =>
      placement.state === 'set' &&
      placement.spaceId === spaceId &&
      Math.hypot(position[0] - placement.position[0], position[1] - placement.position[1]) <= 1.4,
  )
}

function takeInDuel(state: HuntState): HuntState {
  if (!state.duel) return state
  const { duel, ledger, recovered } = recoverInDuel(state.ledger, state.duel)
  const placement = state.ledger.placements.find((candidate) => candidate.id === recovered[0])
  if (!placement) return state

  return {
    ...state,
    duel,
    ledger,
    log: record(state.log, state.clock, {
      actor: 'player',
      kind: 'tookEntraveBack',
      cost: -placement.cost,
      where: duel.spaceId,
    }),
  }
}

/** Aura actually committed by the next entrave after vows and Shu. */
export function entraveCost(state: HuntState): number {
  return ENTRAVE_COST / capabilitiesOf(state.advancedNen).placedAuraEfficiency
}

/** The reservoir as it stands, for the gauge and for the junction. */
export function poolOfPlayer(state: HuntState): AuraPool {
  return state.duel ? state.duel.player.pool : state.ledger.pool
}

function traceState(
  state: Pick<HuntState, 'traces' | 'social'>,
  trace: HuntTrace,
): Pick<HuntState, 'traces' | 'social'> {
  return { traces: appendTrace(state.traces, trace), social: reactToTrace(state.social, trace) }
}

function performDuelAction(state: HuntState, action: DuelAction): HuntState {
  if (!state.duel) return state
  const duel = duelReducer(state.duel, action)
  const log =
    duel.player.zetsu === state.duel.player.zetsu
      ? state.log
      : record(state.log, state.clock, {
          actor: 'player',
          kind: duel.player.zetsu ? 'wentZetsu' : 'wentTen',
          where: duel.spaceId,
        })
  return { ...state, duel, log }
}
