/**
 * The fixed-step loop. It advances a game by one tick and draws nothing.
 *
 * The player's body is not simulated here. The tour already walks a visitor
 * through this deck with collision against these exact walls, and rewriting
 * that would be a second implementation of the one thing on the page most
 * likely to regress (I7). `/hunt` lets `TourScene` do the walking and reads the
 * position back, so what this file owns is everything the tour has no opinion
 * about: the reservoir, the hunter, what each of them can perceive, and how it
 * ends.
 *
 * It is also the only place allowed to know both bodies at once. `patrol.ts`
 * asks to sweep; this file resolves the sweep through `nen/en.ts` and hands
 * back a percept only if something was actually found. That is what makes
 * invariant I5 a property of the code rather than a promise in a comment.
 */
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import type { Arena } from './arena'
import type { NavGraph } from './navmesh'
import { regenerate } from './aura'
import { withAuraSpend } from './auraSpend'
import { fade, ring } from './feedback'
import { contactGap, discoveredTrail, hunterPercept, playerPerception } from './perception'
import { EN_COST, sweepEn, type EnSweep } from './nen/en'
import { entravesUnderfoot, springEntraves } from './nen/entrave'
import { markSeen, type Ledger } from './nen/placed'
import { inspectRoom, INSPECT_COST } from './hunter/inspect'
import { updateHunter, type HunterIntents, type HunterState } from './hunter/patrol'
import { updateBelief } from './hunter/belief'
import { openDuel } from './duel/inherit'
import { isOver, judgeHunt, type HuntOutcome } from './outcome'
import { record, type TelemetryEvent } from './telemetry'
import type { HuntState } from './state'
import { tickHatsu } from './hatsu'
import {
  canSealExit,
  environmentModifiers,
  graphWithSeals,
  NORMAL_ENVIRONMENT,
  wallsForSeals,
} from './environment'
import type { ContractEnvironment } from './contracts/types'
import { strategicPlanner } from './hunter/strategy'
import { capabilitiesOf, tickExplorationNen } from './nen/advanced'
import { hunterProfile } from './hunter/profiles'
import { appendTrace } from './traces'
import { reactToTrace } from './social'
import { royalExit } from './royalCrossing'
import { advanceDuel } from './advanceDuel'

export const HUNT_TICK_RATE = 60
export const HUNT_DT = 1 / HUNT_TICK_RATE

export interface HuntWorld {
  dt: number
  arena: Arena
  graph: NavGraph
  environment?: ContractEnvironment
  durationSeconds?: number
  contactWarningSeconds?: number
  royalPatrol?: true
}

export function updateHunt(state: HuntState, world: HuntWorld): HuntState {
  if (state.outcome !== 'playing' && state.outcome !== 'contact') return state
  if (state.duel) return advanceDuel(state, world)

  const breathing = breathe(state, world.dt)
  const ren = tickExplorationNen(state.advancedNen, breathing.pool, world.dt)
  const ticked = withAuraSpend(
    {
      ...state,
      clock: state.clock + world.dt,
      ledger: { ...breathing, pool: ren.pool },
      advancedNen: ren.state,
      hatsu: tickHatsu(state.hatsu, world.dt),
    },
    breathing.pool.available - ren.pool.available,
    0,
  )
  const moved = ticked.hunter.neutralized ? ticked : advanceHunter(ticked, world)
  return conclude(springUnderHunter(moved), world, state.hunter)
}

/** Regeneration, at a standstill only, up to the ceiling the placements leave. */
function breathe(state: HuntState, dt: number): Ledger {
  return { ...state.ledger, pool: regenerate(state.ledger.pool, dt, state.player.atRest) }
}

/**
 * The hunter's tick, and the resolution of whatever he asked for. The order
 * matters: he decides blind, then the world answers.
 */
function advanceHunter(state: HuntState, world: HuntWorld): HuntState {
  const strategic = executeStrategicSeal(state, world)
  const environment = world.environment ?? NORMAL_ENVIRONMENT
  const graph = graphWithSeals(world.graph, strategic.sealedExits)
  const barriers = wallsForSeals(world.arena.doorways, strategic.sealedExits)
  const percept = hunterPercept(strategic, {
    graph,
    environment,
    walls: [...world.arena.walls, ...barriers],
  })
  const { hunter, intents, auraSpent } = updateHunter(strategic.hunter, {
    ...world,
    graph,
    percept,
    barriers,
    blockedKey: strategic.sealedExits.length,
  })

  const swept = resolveSweep(
    trackHunterMovement(strategic, hunter, state.hunter.spaceId),
    intents,
    graph,
  )
  const inspected = resolveInspection(swept, intents, environment)
  return withAuraSpend(
    inspected,
    0,
    auraSpent + hunter.pool.available - inspected.hunter.pool.available,
  )
}

function trackHunterMovement(
  strategic: HuntState,
  hunter: HunterState,
  previousRoom: HunterState['spaceId'],
): HuntState {
  const enteredRoom = hunter.spaceId && hunter.spaceId !== previousRoom ? hunter.spaceId : null
  const movedLog = enteredRoom
    ? record(strategic.log, strategic.clock, {
        actor: 'hunter',
        kind: 'enteredRoom',
        where: enteredRoom,
      })
    : strategic.log
  const hunterTrace = enteredRoom
    ? ({
        kind: 'footstep',
        actor: 'hunter',
        terrain: strategic.terrain,
        spaceId: enteredRoom,
        position: hunter.position,
        createdAt: strategic.clock,
        strength: 1,
        falseTrail: false,
      } as const)
    : null
  const traces = hunterTrace ? appendTrace(strategic.traces, hunterTrace) : strategic.traces
  const social = hunterTrace ? reactToTrace(strategic.social, hunterTrace) : strategic.social
  return trackMisdirection({ ...strategic, traces, social, log: movedLog }, hunter)
}

function trackMisdirection(strategic: HuntState, hunter: HunterState): HuntState {
  const trail = discoveredTrail(strategic, hunter)
  const misdirections = trail
    ? [...(strategic.misdirections ?? []), trail]
    : strategic.misdirections
  const lostTrail =
    trail || (strategic.hunter.belief.at && !hunter.belief.at)
      ? record(strategic.log, strategic.clock, {
          actor: 'hunter',
          kind: 'lostTheTrail',
          confirmedTrail: Boolean(trail),
          where: strategic.hunter.belief.spaceId,
        })
      : strategic.log
  return { ...strategic, hunter, misdirections, log: lostTrail }
}

function executeStrategicSeal(state: HuntState, world: HuntWorld): HuntState {
  const environment = world.environment ?? NORMAL_ENVIRONMENT
  const spaceId = state.hunter.spaceId
  if (!spaceId || state.hunter.mode !== 'listen' || state.sealedAtSpaces.includes(spaceId))
    return state
  const visibleExits = (world.graph.edges.get(spaceId) ?? []).map((to) => ({
    from: spaceId,
    to,
    sealed: state.sealedExits.some(
      (seal) => [seal.a, seal.b].sort().join('|') === [spaceId, to].sort().join('|'),
    ),
  }))
  const doctrine = hunterProfile(state.hunter.profileId).doctrine
  const intent = strategicPlanner(doctrine).plan({
    selfSpaceId: spaceId,
    belief: state.hunter.belief,
    visibleExits,
    sealedExits: state.sealedExits,
    aura: state.hunter.pool.available,
    sinceSweep: state.hunter.sinceSweep,
  })
  if (
    intent.kind !== 'seal' ||
    !canSealExit(environment, world.graph, { ...intent.exit, existing: state.sealedExits })
  )
    return state
  return {
    ...state,
    sealedExits: [...state.sealedExits, intent.exit],
    sealedAtSpaces: [...state.sealedAtSpaces, spaceId],
    log: record(state.log, state.clock, {
      actor: 'hunter',
      kind: 'sealedExit',
      where: spaceId,
    }),
  }
}

function resolveSweep(state: HuntState, intents: HunterIntents, graph: NavGraph): HuntState {
  if (!intents.sweep) return state

  const { pool, sweep } = sweepEn(state.hunter.pool, {
    origin: state.hunter.position,
    caster: 'ten',
    bodies: [{ id: 'player', position: state.player.position, nen: state.player.nen }],
  })
  if (!sweep) return state

  const hunter = { ...state.hunter, pool, belief: believeSweep(state, sweep, graph) }
  return {
    ...state,
    hunter,
    // Felt, not merely cast: a player in Zetsu is neither found nor warned, and
    // `sweep.felt` is where that single rule lives.
    echoes: ring(state.echoes, {
      sweptFrom: sweep.felt.includes('player') ? sweep.origin : null,
    }),
    log: journalSweep(state, sweep),
  }
}

/**
 * What the sweep told him. The two lists it comes back with are two different
 * pieces of news, and keeping them apart is the whole value of Zetsu: a body
 * that displaced the field is *something over there*, and a body whose aura he
 * could also read is *someone, there*.
 *
 * So a read gives him a sharp belief and an intrusion gives him a vague one. He
 * still comes looking either way — Zetsu was never invisibility — but he comes
 * looking for a place rather than for a person, and he has spent the same
 * fifteen either way.
 */
function believeSweep(state: HuntState, sweep: EnSweep, graph: NavGraph): HunterState['belief'] {
  if (!sweep.found.includes('player')) return state.hunter.belief
  const sharp = sweep.auraRead.includes('player')
  return updateBelief(state.hunter.belief, 0, {
    at: sharp
      ? state.player.position
      : vagueLocation(state.player.spaceId, state.player.position, graph),
    spaceId: state.player.spaceId,
    kind: 'en',
    sharp,
  })
}

function journalSweep(state: HuntState, sweep: EnSweep): TelemetryEvent[] {
  const swept = record(state.log, state.clock, {
    actor: 'hunter',
    kind: 'sweptEn',
    cost: EN_COST,
    where: state.hunter.spaceId,
  })
  const seen = sweep.auraRead.includes('player')
    ? record(swept, state.clock, { actor: 'hunter', kind: 'believed', where: state.player.spaceId })
    : swept
  // The other half of the same event: the player felt it go past, which is the
  // only warning the hunt ever gives them.
  return sweep.felt.includes('player')
    ? record(seen, state.clock, { actor: 'player', kind: 'feltEn', where: state.player.spaceId })
    : seen
}

/** His Gyo, on a floor he has a reason to distrust. He does not find them all. */
function resolveInspection(
  state: HuntState,
  intents: HunterIntents,
  environment: ContractEnvironment,
): HuntState {
  if (!intents.inspect) return state

  const looked = inspectRoom(
    {
      position: state.hunter.position,
      spaceId: state.hunter.spaceId,
      pool: state.hunter.pool,
      rng: state.hunter.rng,
    },
    state.ledger.placements,
    environmentModifiers(environment).vision,
  )

  const hunter = { ...state.hunter, pool: looked.pool, rng: looked.rng }
  if (looked.found.length === 0) {
    return { ...state, hunter, log: journalInspection(state, false) }
  }

  return {
    ...state,
    hunter,
    ledger: { ...state.ledger, placements: markSeen(state.ledger.placements, looked.found) },
    echoes: ring(state.echoes, { found: true }),
    log: journalInspection(state, true),
  }
}

function journalInspection(state: HuntState, found: boolean): TelemetryEvent[] {
  const looked = record(state.log, state.clock, {
    actor: 'hunter',
    kind: 'inspected',
    cost: INSPECT_COST,
    where: state.hunter.spaceId,
  })
  if (!found) return looked
  return record(looked, state.clock, {
    actor: 'hunter',
    kind: 'spottedEntrave',
    where: state.hunter.spaceId,
  })
}

/** Entraves the hunter has just walked into. Ones he has spotted, he steps over. */
function springUnderHunter(state: HuntState): HuntState {
  const caught = entravesUnderfoot(state.ledger.placements, {
    position: state.hunter.position,
    spaceId: state.hunter.spaceId,
  })
  if (caught.length === 0 || state.hunter.neutralized) return state

  const { ledger, hold } = springEntraves(state.ledger, caught)
  return withAuraSpend(
    {
      ...state,
      ledger,
      hunter: { ...state.hunter, held: hold },
      echoes: ring(state.echoes, { sprung: true }),
      log: record(state.log, state.clock, {
        actor: 'hunter',
        kind: 'sprungEntrave',
        where: state.hunter.spaceId,
      }),
    },
    state.ledger.pool.committed - ledger.pool.committed,
    0,
  )
}

/** Feedback, then the verdict, then — on contact — the junction. */
function conclude(state: HuntState, world: HuntWorld, previous: HunterState): HuntState {
  const echoes = fade(state.echoes, world.dt)
  const graph = graphWithSeals(world.graph, state.sealedExits)
  const walls = [...world.arena.walls, ...wallsForSeals(world.arena.doorways, state.sealedExits)]
  const feedback = playerPerception(
    { ...state, echoes },
    { graph, walls, environment: world.environment ?? NORMAL_ENVIRONMENT },
    previous,
  )
  const gap = contactGap(state, walls)
  const threshold = world.contactWarningSeconds ?? 0
  const contactPressure =
    Number.isFinite(gap) && threshold > 0 ? (state.contactPressure ?? 0) + world.dt : 0
  const sensed = { ...state, echoes, feedback, contactPressure }
  const outcome = judgeHunt({
    clock: sensed.clock,
    durationSeconds: world.durationSeconds,
    gap: contactPressure + 1e-8 >= threshold ? gap : Infinity,
    playerSpaceId: sensed.player.spaceId,
    targetSpaceId: royalExit(sensed, graph),
    hunterSpent: sensed.hunter.pool.available <= 0,
    hunterHeld: !sensed.hunter.neutralized && sensed.hunter.held > 0,
  })

  if (outcome !== 'contact') return { ...sensed, outcome }
  return handOver({ ...sensed, outcome }, world.royalPatrol)
}

/** The junction: the duel opens with what the hunt left, in the room it left it in. */
function handOver(state: HuntState, royalPatrol?: true): HuntState {
  const junction = openDuel(state.ledger, {
    hunterPool: state.hunter.pool,
    hunterHeld: state.hunter.held,
    spaceId: state.player.spaceId,
    playerPosition: state.player.position,
    playerHidden: state.player.nen === 'zetsu',
    hunterAt: state.hunter,
    seed: state.hunter.rng.seed,
  })

  const opened = record(state.log, state.clock, {
    actor: 'player',
    kind: 'duelOpened',
    where: state.player.spaceId,
  })

  return {
    ...state,
    contactPressure: 0,
    duel: { ...junction.duel, escapeAllowed: capabilitiesOf(state.advancedNen).canBreakAway },
    duelOpenedAt: royalPatrol ? state.clock : undefined,
    ledger: junction.ledger,
    log: junction.sprung.reduce(
      (log, placement) =>
        record(log, state.clock, {
          actor: 'hunter',
          kind: 'sprungEntrave',
          where: placement.spaceId,
        }),
      opened,
    ),
  }
}

function vagueLocation(spaceId: string | null, fallback: Vec2, graph: NavGraph): Vec2 {
  return (spaceId && graph.centers.get(spaceId)) || fallback
}

/**
 * Whether the game is showing its ending rather than being played. A lost duel
 * (`caught`) is an ending like the others: `updateHunt` stops on it, so leaving
 * it out here froze the page on a dead duel with no debrief.
 */
export function huntIsOver(outcome: HuntOutcome): boolean {
  return isOver(outcome)
}
