import { observeControlFocus } from './social/dialogue'
import type { NavGraph } from '../hunt/navmesh'
import type { Arena } from '../hunt/arena'
import { patrolWitness } from './patrol'
import { hearingStrength } from './sound'
import { canSee } from './vision'
import type { InfiltrationState, Witness } from './state'
import { assessPressure, publishReports } from './alertTick'
import { activeTraces } from './traces'
import { applySecurityProcedures, securityPolicy } from './security'
import { inspectForgery, type InspectionMethod } from './hatsuSpatial'
import type { InfiltrationEnvironment } from './environment'
import { counterNenManifestation } from './nenCounter'
import { disguiseFoolsWitness, observeWitnesses, REPORT_THRESHOLD } from './social/perception'
import { rememberSuspicion } from './social/state'
import { advanceEscortedWitness } from './missions/escort'
import { updateFilament } from './hatsuFilament'

export const INFILTRATION_DT = 1 / 30
export interface InfiltrationWorld {
  dt: number
  graph: NavGraph
  arena: Arena
  environment?: InfiltrationEnvironment
}

export function updateInfiltration(
  state: InfiltrationState,
  world: InfiltrationWorld,
): InfiltrationState {
  if (state.outcome !== 'playing') return state
  const dt = world.dt
  const clock = state.clock + dt
  const prepared = prepareTick({ ...state, clock }, world)
  const observed = observeWitnesses(discoverTraces(prepared), world)
  let countered = observed
  for (const witness of observed.witnesses) {
    countered = counterNenManifestation(countered, witness.id).state
  }
  const reported = publishReports(countered, state)
  const pressure = assessPressure(reported)
  const alertChanged = pressure.alertLevel !== state.alertLevel
  return {
    ...reported,
    ...pressure,
    security: securityPolicy(pressure.alertLevel, reported.extractionSpaceId),
    journal: alertChanged
      ? appendAlertChange(reported, state.alertLevel, pressure.alertLevel)
      : reported.journal,
    challenge: challengeFor(reported, world),
    metrics: {
      ...reported.metrics,
      maxAlert: Math.max(reported.metrics.maxAlert, pressure.alert),
    },
    outcome:
      pressure.alertLevel === 'identified'
        ? 'identified'
        : clock >= reported.mission.duration
          ? 'timeUp'
          : state.outcome,
  }
}

function appendAlertChange(
  state: InfiltrationState,
  before: InfiltrationState['alertLevel'],
  next: InfiltrationState['alertLevel'],
): InfiltrationState['journal'] {
  return [
    ...state.journal,
    {
      id: `alert:${state.clock.toFixed(3)}`,
      at: state.clock,
      type: 'ALERT_CHANGED',
      actor: 'system',
      payload: `${before}>${next}`,
    },
  ]
}

function prepareTick(state: InfiltrationState, world: InfiltrationWorld): InfiltrationState {
  const { dt } = world
  const challenged = advanceVerification(expireChallenge(expireHatsuEffect(state), dt), dt)
  const escort = advanceEscortedWitness(challenged, dt)
  const secured = {
    ...escort,
    witnesses: applySecurityProcedures(
      escort.witnesses,
      escort.security,
      (witness) => !hasMissionRoute(escort, witness),
    ),
  }
  const patrolled = updateFilament(
    secured,
    secured.witnesses.map((witness) => moveWitness(secured, witness, world)),
  )
  const progress = courierStop(secured, patrolled)
  const diversion = patrolled.diversion
    ? { ...patrolled.diversion, left: Math.max(0, patrolled.diversion.left - dt) }
    : null
  return {
    ...patrolled,
    missionProgress: progress,
    diversion: diversion?.left ? diversion : null,
    traces: activeTraces(patrolled.traces, state.clock),
  }
}

function expireHatsuEffect(state: InfiltrationState): InfiltrationState {
  const effect = state.hatsu.effect
  if (!effect?.expiresAt || effect.expiresAt > state.clock) return state
  return { ...state, hatsu: { ...state.hatsu, effect: null } }
}

function discoverTraces(state: InfiltrationState): InfiltrationState {
  let witnesses = state.witnesses
  let observations = { ...state.social?.observations }
  const journal = [...state.journal]
  let newlyDiscovered = 0
  const traces = state.traces.map((trace, index) => {
    const discoverers = witnesses.filter((witness) => canDiscover(trace, witness))
    if (discoverers.length === 0) return trace
    const ids = discoverers.map((witness) => witness.id)
    if (!trace.discoveredBy?.length) {
      newlyDiscovered += 1
      const traceId = trace.id ?? `${trace.kind}:${trace.spaceId}:${trace.at ?? 0}:${index}`
      journal.push({
        id: `trace-discovered:${traceId}`,
        at: state.clock,
        type: 'TRACE_DISCOVERED',
        actor: discoverers[0].id,
        payload: trace.kind,
        spaceId: trace.spaceId,
        sourceId: traceId,
      })
    }
    witnesses = witnesses.map((witness) => {
      if (!ids.includes(witness.id)) return witness
      observations = { ...observations, [witness.id]: { at: state.clock, reason: 'trace' } }
      return suspectTrace(witness, trace)
    })
    return { ...trace, discoveredBy: [...(trace.discoveredBy ?? []), ...ids] }
  })
  return {
    ...state,
    traces,
    witnesses,
    journal,
    social: { ...state.social, observations },
    metrics: {
      ...state.metrics,
      tracesDiscovered: state.metrics.tracesDiscovered + newlyDiscovered,
    },
  }
}

type Trace = InfiltrationState['traces'][number]

function canDiscover(trace: Trace, witness: Witness): boolean {
  return (
    witness.spaceId === trace.spaceId &&
    !trace.discoveredBy?.includes(witness.id) &&
    (trace.kind !== 'aura' || witness.usesEn)
  )
}

function suspectTrace(witness: Witness, trace: Trace): Witness {
  const prior = witness.belief.identity === 'intruder' ? witness.belief.certainty : 0
  const certainty = Math.min(100, prior + trace.strength * 0.45)
  return {
    ...witness,
    belief: {
      ...witness.belief,
      identity: 'intruder',
      certainty,
      lastSpaceId: trace.spaceId,
      reported: witness.belief.reported || certainty >= REPORT_THRESHOLD,
    },
  }
}

function advanceVerification(state: InfiltrationState, dt: number): InfiltrationState {
  if (!state.verification) return state
  if (state.verification.left > dt) {
    return { ...state, verification: { ...state.verification, left: state.verification.left - dt } }
  }
  const witness = state.witnesses.find(
    (candidate) => candidate.id === state.verification?.witnessId,
  )
  const method: InspectionMethod =
    witness?.id === 'steward' ? 'visual' : witness?.id === 'guard' ? 'touch' : 'registry'
  const verdict = inspectForgery(method, false)
  if (!witness || verdict === 'accepted') return { ...state, verification: null }
  return {
    ...state,
    verification: null,
    hatsu: { ...state.hatsu, forgedOrder: false },
    social: {
      ...state.social,
      observations: rememberSuspicion(state, witness.id, 'forgery'),
    },
    witnesses: state.witnesses.map((witness) =>
      witness.id === state.verification?.witnessId
        ? {
            ...witness,
            belief: {
              ...witness.belief,
              identity: 'intruder',
              certainty: Math.min(100, witness.belief.certainty + 65),
              lastSpaceId: witness.spaceId,
              reported: true,
            },
          }
        : witness,
    ),
  }
}

function expireChallenge(state: InfiltrationState, dt: number): InfiltrationState {
  if (!state.challenge || state.challenge.left > dt) return state
  const { witnessId } = state.challenge
  return {
    ...state,
    challenge: null,
    social: {
      ...state.social,
      feedback: { witnessId, status: 'timeout', reason: 'timeout', at: state.clock },
      observations: rememberSuspicion(state, witnessId, 'timeout'),
    },
    journal: [
      ...state.journal,
      {
        id: `check:${witnessId}:${state.clock.toFixed(3)}`,
        at: state.clock,
        type: 'COVER_CHECK',
        actor: witnessId,
        payload: 'timeout',
      },
    ],
    metrics: { ...state.metrics, challenges: state.metrics.challenges + 1 },
    witnesses: state.witnesses.map((witness) =>
      witness.id === state.challenge?.witnessId
        ? {
            ...witness,
            challenged: true,
            belief: {
              ...witness.belief,
              identity: 'intruder',
              certainty: Math.min(100, witness.belief.certainty + 55),
            },
          }
        : witness,
    ),
  }
}

function hasMissionRoute(state: InfiltrationState, witness: Witness): boolean {
  if (state.mission.id === 'courier') return witness.id === 'steward' || witness.id === 'guard'
  return state.mission.id === 'impossible-witness' && witness.id === 'steward'
}

function moveWitness(
  state: InfiltrationState,
  witness: Witness,
  world: InfiltrationWorld,
): Witness {
  if (stationary(state, witness)) return witness
  if (hasMissionRoute(state, witness)) return moveMissionWitness(state, witness, world)
  const distracted = state.diversion?.spaceId === witness.spaceId && state.diversion.left > 0
  if (distracted) return { ...witness, investigating: state.diversion!.spaceId }
  const heard =
    hearingStrength(witness, state.player, {
      graph: world.graph,
      environment: world.environment?.get(state.player.spaceId ?? ''),
    }) >= 0.2
  const informed = heard ? { ...witness, investigating: state.player.spaceId } : witness
  return patrolWitness(informed, world)
}

function moveMissionWitness(
  state: InfiltrationState,
  witness: Witness,
  world: InfiltrationWorld,
): Witness {
  const followingRoute = witness.investigating ? { ...witness, investigating: null } : witness
  const pause =
    witness.id === 'steward' && (state.missionProgress?.courierPauseUntil ?? 0) > state.clock
  return pause || witness.route.length === 1 ? followingRoute : patrolWitness(followingRoute, world)
}

function courierStop(before: InfiltrationState, after: InfiltrationState) {
  if (after.mission.id !== 'courier') return after.missionProgress
  const oldRoom = before.witnesses.find((witness) => witness.id === 'steward')?.spaceId
  const nextRoom = after.witnesses.find((witness) => witness.id === 'steward')?.spaceId
  if (!oldRoom || !nextRoom || oldRoom === nextRoom) return after.missionProgress
  return { ...after.missionProgress, courierPauseUntil: after.clock + 2.5 }
}

function challengeFor(
  state: InfiltrationState,
  world: InfiltrationWorld,
): InfiltrationState['challenge'] {
  if (state.challenge) {
    return { ...state.challenge, left: state.challenge.left - world.dt }
  }
  const challenger = state.witnesses.find((witness) => {
    if (!eligibleChallenger(state, witness)) return false
    if (disguiseFoolsWitness(state, witness)) return false
    const distance = Math.hypot(
      witness.position[0] - state.player.position[0],
      witness.position[1] - state.player.position[1],
    )
    if (distance < 0.5) return true
    return (
      distance < 3 &&
      canSee(witness, state.player, {
        walls: world.arena.walls,
        environment: world.environment?.get(state.player.spaceId ?? ''),
      })
    )
  })
  return challenger
    ? { witnessId: challenger.id, left: 7, focus: observeControlFocus(state, challenger) }
    : null
}

export function reconstruction(state: InfiltrationState) {
  const compromised = state.witnesses.filter((witness) => witness.belief.identity === 'intruder')
  return {
    witnesses: state.witnesses,
    traces: state.traces,
    identified: compromised.some((witness) => witness.belief.reported),
    reports: state.reports,
    claims: state.claims,
    discoveredTraces: state.traces.filter((trace) => (trace.discoveredBy?.length ?? 0) > 0).length,
    score: Math.max(
      0,
      Math.round(100 - state.alert - state.traces.reduce((n, t) => n + t.strength * 0.1, 0)),
    ),
  }
}

function stationary(state: InfiltrationState, witness: Witness) {
  const restraint = state.social?.restrained
  return (
    witness.id === state.missionProgress?.escortingWitnessId ||
    (restraint?.witnessId === witness.id && restraint.until > state.clock)
  )
}

function eligibleChallenger(state: InfiltrationState, witness: Witness) {
  const checkpoint = state.security.checkpointSpaces.includes(witness.spaceId)
  return !(
    (!witness.social && !checkpoint) ||
    witness.challenged ||
    hasMissionRoute(state, witness) ||
    witness.id === state.missionProgress?.escortingWitnessId ||
    state.social?.restrained?.witnessId === witness.id ||
    witness.spaceId !== state.player.spaceId
  )
}
