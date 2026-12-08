import { describe, expect, it } from 'vitest'
import { buildArena } from '../hunt/arena'
import { buildNavGraph } from '../hunt/navmesh'
import {
  applyCampaignContext,
  applyConsequences,
  initialCampaign,
  recordCampaignOutcome,
} from './campaign'
import { updateInfiltration } from './loop'
import { infiltrationReducer, initialInfiltrationState } from './state'

describe('persistent campaign consequences', () => {
  it('persists knowledge and compromised covers without duplicates', () => {
    const result = {
      missionId: 'courier' as const,
      discoveredSpaces: ['hall'],
      compromisedRole: 'maintenance',
    }
    const campaign = applyConsequences(applyConsequences(initialCampaign(), result), result)
    expect(campaign.completed).toEqual(['courier'])
    expect(campaign.knownSpaces).toEqual(['hall'])
  })

  it('makes a compromised cover measurably harder in the next mission', () => {
    const state = initialInfiltrationState({
      playerAt: { position: [0, 0], spaceId: 'entry' },
      objectiveSpaceId: 'office',
      extractionSpaceId: 'entry',
      witnesses: [
        {
          id: 'steward',
          position: [0, 0],
          heading: 0,
          spaceId: 'entry',
          sight: 8,
          social: true,
          usesEn: false,
          route: ['entry'],
        },
      ],
    })
    const campaign = { ...initialCampaign(), compromisedRoles: ['maintenance'] }
    const prepared = applyCampaignContext(state, campaign)
    expect(prepared.coverIntegrity).toBe(65)
    expect(prepared.alertLevel).toBe('doubt')
    expect(prepared.security.verifyDocuments).toBe(true)
    expect(prepared.witnesses[0].belief.certainty).toBe(15)

    const arena = buildArena()
    const world = { arena, graph: buildNavGraph(arena), dt: 0.1 }
    const after = updateInfiltration(updateInfiltration(prepared, world), world)
    expect(after.coverIntegrity).toBe(65)
    expect(after.alertLevel).toBe('doubt')
  })

  it('credits visited rooms and a compromised cover without crediting a failed mission', () => {
    let state = initialInfiltrationState({
      playerAt: { position: [0, 0], spaceId: 'entry' },
      objectiveSpaceId: 'office',
      extractionSpaceId: 'entry',
      witnesses: [],
    })
    state = infiltrationReducer(state, {
      type: 'WALKED',
      position: [2, 0],
      spaceId: 'hall',
      moving: true,
    })
    const identified = { ...state, outcome: 'identified', alertLevel: 'identified' } as const
    const failed = recordCampaignOutcome(initialCampaign(), identified)
    expect(failed.completed).toEqual([])
    expect(failed.knownSpaces).toEqual(['entry', 'hall'])
    expect(failed.compromisedRoles).toEqual(['maintenance'])

    const escaped = { ...identified, outcome: 'escaped' } as const
    const campaign = recordCampaignOutcome(failed, escaped)
    expect(campaign.completed).toEqual(['missing-report'])
    expect(recordCampaignOutcome(campaign, escaped)).toEqual(campaign)
  })

  it('uses a recruited contact to cover a known side room and excludes training from the campaign', () => {
    const state = initialInfiltrationState({
      playerAt: { position: [0, 0], spaceId: 'entry' },
      extractionSpaceId: 'entry',
      objectiveSpaceId: 'office',
      witnesses: [],
      missionProgress: { objectiveSpaces: { copy: ['office'], bonus: ['side-room'] } },
    })
    const campaign = { ...initialCampaign(), sources: ['steward'], knownSpaces: ['side-room'] }
    expect(applyCampaignContext(state, campaign).cover.allowedSpaces).toContain('side-room')
    expect(recordCampaignOutcome(campaign, { ...state, training: true, outcome: 'escaped' })).toBe(
      campaign,
    )
  })

  it('carries forward a lockdown even if security stands down before escape', () => {
    const state = initialInfiltrationState({
      playerAt: { position: [0, 0], spaceId: 'entry' },
      objectiveSpaceId: 'office',
      extractionSpaceId: 'entry',
      witnesses: [],
    })
    const campaign = recordCampaignOutcome(initialCampaign(), {
      ...state,
      outcome: 'escaped',
      journal: [
        { id: 'a', at: 5, type: 'ALERT_CHANGED', actor: 'system', payload: 'search>lockdown' },
        { id: 'b', at: 12, type: 'ALERT_CHANGED', actor: 'system', payload: 'lockdown>normal' },
      ],
    })
    expect(campaign.procedures).toEqual(['lockdown'])
    expect(applyCampaignContext(state, campaign).alertLevel).toBe('search')
  })
})
