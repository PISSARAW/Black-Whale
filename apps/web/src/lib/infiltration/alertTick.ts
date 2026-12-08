import { assessAlert, floorAlert } from './alerts'
import { remember } from './actors/memory'
import { circulateFactionReport } from './factions'
import { activeSecurityReports } from './social/state'
import type { InfiltrationState, Witness } from './state'

function shouldReport(state: InfiltrationState, before: InfiltrationState, witness: Witness) {
  return (
    witness.belief.reported &&
    (!before.witnesses.find((previous) => previous.id === witness.id)?.belief.reported ||
      (state.social?.observations?.[witness.id]?.at === state.clock &&
        witness.belief.certainty >= 72 &&
        !activeSecurityReports(state).some((report) => report.witnessId === witness.id)))
  )
}

/** Registers report edges against the start of the tick, including document checks. */
export function publishReports(
  state: InfiltrationState,
  before: InfiltrationState,
): InfiltrationState {
  let { reports, memories, factionKnowledge, journal } = state
  for (const witness of state.witnesses) {
    if (!shouldReport(state, before, witness)) continue
    const report = { witnessId: witness.id, at: state.clock, certainty: witness.belief.certainty }
    const id = `report:${witness.id}:${state.clock.toFixed(3)}`
    reports = [...reports, report]
    memories = {
      ...memories,
      [witness.id]: remember(memories[witness.id], {
        id,
        at: state.clock,
        observerId: witness.id,
        kind: 'report',
        subject: 'player',
        value: 'intruder',
        certainty: report.certainty,
      }),
    }
    factionKnowledge = circulateFactionReport(
      factionKnowledge,
      {
        id,
        witnessId: witness.id,
        spaceId: witness.belief.lastSpaceId,
        certainty: report.certainty,
      },
      witness,
    )
    journal = [
      ...journal,
      {
        id,
        at: state.clock,
        type: 'WITNESS_REPORTED',
        actor: witness.id,
        payload: state.social?.observations?.[witness.id]?.reason ?? 'trespass',
        spaceId: witness.belief.lastSpaceId ?? undefined,
      },
    ]
  }
  return { ...state, reports, memories, factionKnowledge, journal }
}

/** Old reports stay in the journal but stop holding the apartment in lockdown. */
function standingReports(state: InfiltrationState) {
  const active = activeSecurityReports(state)
  return active.map((report) => {
    const witness = state.witnesses.find((candidate) => candidate.id === report.witnessId)
    if (witness?.belief.identity !== 'intruder') return report
    return { ...report, certainty: Math.max(report.certainty, witness.belief.certainty) }
  })
}

function currentExposure(state: InfiltrationState) {
  const exposure = state.social?.exposure
  return exposure && exposure.until > state.clock ? exposure : undefined
}

export function assessPressure(state: InfiltrationState) {
  const standing = standingReports(state)
  const suspects = state.witnesses.filter(
    (witness) => witness.belief.identity === 'intruder' && witness.belief.certainty > 0,
  )
  const activeExposure = currentExposure(state)
  const reportPressure = standing.reduce((sum, report) => sum + report.certainty * 0.45, 0)
  const suspicion = suspects.reduce((sum, witness) => sum + witness.belief.certainty * 0.34, 0)
  const assessment = assessAlert(standing, suspects.length + Number(!!activeExposure))
  return {
    alert: Math.min(100, reportPressure + (activeExposure?.alert ?? 0)),
    coverIntegrity: Math.max(
      0,
      (state.campaignPressure?.integrityCeiling ?? 100) -
        suspicion -
        (activeExposure?.integrityLoss ?? 0),
    ),
    alertLevel: floorAlert(assessment.level, state.campaignPressure?.alertFloor ?? 'normal'),
  }
}
