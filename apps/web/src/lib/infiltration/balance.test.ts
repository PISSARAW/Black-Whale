import { describe, expect, it } from 'vitest'
import { discretionScore, evaluateRun } from './balance'
import { initialInfiltrationState } from './state'

const state = () =>
  initialInfiltrationState({
    playerAt: { position: [0, 0], spaceId: 'a' },
    objectiveSpaceId: 'b',
    extractionSpaceId: 'a',
    witnesses: [],
  })

describe('infiltration balance telemetry', () => {
  it('distinguishes a ghost run from an exposed run', () => {
    const ghost = state()
    ghost.documentCopied = true
    ghost.metrics.maxAlert = 10
    expect(evaluateRun(ghost).style).toBe('ghost')
    const exposed = state()
    exposed.metrics.maxAlert = 85
    expect(evaluateRun(exposed).style).toBe('exposed')
  })
  it('flags a route that completes without creating pressure', () => {
    const run = state()
    run.documentCopied = true
    expect(evaluateRun(run).flags).toContain('route-too-safe')
  })

  it('keeps past exposure and discovered traces in the score after the room goes quiet', () => {
    const run = state()
    run.metrics.maxAlert = 36
    run.metrics.tracesDiscovered = 2

    expect(discretionScore(run)).toEqual({
      score: 54,
      peakAlert: 36,
      discoveryPenalty: 10,
      activeTracePenalty: 0,
    })
    expect(
      discretionScore({ ...run, traces: [{ kind: 'document', spaceId: 'b', strength: 20 }] }),
    ).toMatchObject({ score: 52, discoveryPenalty: 10, activeTracePenalty: 2 })
  })
})
