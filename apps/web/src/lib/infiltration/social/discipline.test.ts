import { describe, expect, it } from 'vitest'
import { createTrace } from '../traces'
import { updateInfiltration } from '../loop'
import { selectMission } from '../missions/definitions'
import { groundForMission, missionSetup } from '../missions/setup'
import { infiltrationReducer, initialInfiltrationState } from '../state'
import { socialStatus } from './state'

const ground = groundForMission(selectMission('missing-report', 0x5eed))
const start = () => initialInfiltrationState(missionSetup(ground))
const step = (state: ReturnType<typeof start>, dt = 0.1) =>
  updateInfiltration(state, { ...ground, dt })

describe('discretion and security response', () => {
  it('refuses unavailable dialogue and records a scoped clearance for an accepted answer', () => {
    const state = { ...start(), challenge: { witnessId: 'steward' as const, left: 7 } }
    const outsideCover = {
      ...state,
      player: { ...state.player, spaceId: state.objectiveSpaceId },
    }
    expect(infiltrationReducer(outsideCover, { type: 'ANSWER', optionId: 'explain-duty' })).toBe(
      outsideCover,
    )
    const answered = infiltrationReducer(outsideCover, {
      type: 'ANSWER',
      optionId: 'present-document',
    })
    expect(answered.social?.feedback).toMatchObject({ status: 'accepted', reason: 'document' })
    expect(answered.social?.clearance).toMatchObject({
      witnessId: 'steward',
      spaceId: outsideCover.objectiveSpaceId,
      trespass: true,
      aura: false,
    })
  })

  it('judges the same guard differently depending on what the guard observed', () => {
    const state = { ...start(), challenge: { witnessId: 'steward' as const, left: 7 } }
    const access = {
      ...state,
      social: { observations: { steward: { at: 0, reason: 'trespass' as const } } },
    }
    expect(
      infiltrationReducer(access, { type: 'ANSWER', optionId: 'present-document' }).social?.feedback
        ?.status,
    ).toBe('rejected')
    expect(
      infiltrationReducer(access, { type: 'ANSWER', optionId: 'appeal-authority' }).social?.feedback
        ?.status,
    ).toBe('accepted')
    expect(
      infiltrationReducer(state, { type: 'ANSWER', optionId: 'present-document' }).social?.feedback
        ?.status,
    ).toBe('accepted')
  })

  it('emits one report and propagates it when a verification exposes a false document', () => {
    const state = start()
    const checked = step({
      ...state,
      hatsu: { ...state.hatsu, forgedOrder: true },
      verification: { witnessId: 'guard', left: 0.01 },
    })
    const guard = checked.witnesses.find((witness) => witness.id === 'guard')!
    expect(guard.belief.reported).toBe(true)
    expect(guard.belief.lastSpaceId).toBeTruthy()
    expect(checked.factionKnowledge.security).toHaveLength(1)
    expect(checked.journal.filter((entry) => entry.type === 'WITNESS_REPORTED')).toEqual([
      expect.objectContaining({ actor: 'guard', payload: 'forgery' }),
    ])
    expect(step(checked).reports).toHaveLength(1)
  })

  it('lets an informed faction challenge a changed story about the assignment', () => {
    const state = { ...start(), challenge: { witnessId: 'steward' as const, left: 7 } }
    const authority = infiltrationReducer(state, {
      type: 'ANSWER',
      optionId: 'appeal-authority',
    })
    const report = { id: 'existing', witnessId: 'steward' as const, spaceId: null, certainty: 75 }
    const informed = {
      ...authority,
      factionKnowledge: { ...authority.factionKnowledge, security: [report] },
      challenge: { witnessId: 'guard' as const, left: 7 },
    }
    const response = infiltrationReducer(informed, { type: 'ANSWER', optionId: 'present-document' })
    expect(response.social?.feedback).toMatchObject({
      status: 'contradicted',
      reason: 'inconsistent-story',
    })
    expect(response.metrics.contradictions).toBe(1)
  })

  it('unlocks extraction when stale reports cease to justify a lockdown', () => {
    const state = start()
    const locked = step({
      ...state,
      clock: 10,
      witnesses: [],
      reports: [
        { witnessId: 'steward', at: 1, certainty: 75 },
        { witnessId: 'guard', at: 2, certainty: 75 },
      ],
    })
    expect(locked.alertLevel).toBe('lockdown')
    expect(socialStatus(locked).lockdownRemaining).toBeCloseTo(20.9)
    const open = step(locked, 21)
    expect(open.alertLevel).toBe('search')
    expect(open.security.lockedExits).toEqual([])
    expect(open.reports).toHaveLength(2)
    expect(step(open, 2).alertLevel).toBe('normal')
  })

  it('counts a discovered trace once even if other traces expire and another witness sees it', () => {
    const state = start()
    const room = state.player.spaceId!
    const initial = {
      ...state,
      witnesses: state.witnesses.map((witness) => ({
        ...witness,
        position: state.player.position,
        route: [room],
        spaceId: room,
      })),
      traces: [
        createTrace({
          kind: 'aura',
          spaceId: room,
          position: state.player.position,
          at: 0,
          strength: 10,
          duration: 0.01,
        }),
        createTrace({
          kind: 'document',
          spaceId: room,
          position: state.player.position,
          at: 0,
          strength: 10,
          duration: 1,
        }),
      ],
    }
    const discovered = step(initial)
    expect(discovered.metrics.tracesDiscovered).toBe(1)
    const expired = step(discovered, 2)
    expect(expired.traces).toEqual([])
    expect(expired.metrics.tracesDiscovered).toBe(1)
    expect(expired.journal.filter((item) => item.type === 'TRACE_DISCOVERED')).toHaveLength(1)
  })
})
