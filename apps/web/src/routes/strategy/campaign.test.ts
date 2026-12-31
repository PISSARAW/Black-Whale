import { afterEach, expect, it, vi } from 'vitest'
import { createStrategyCampaign } from '$lib/strategy/campaign/engine'
import { createCampaignSave, encodeCampaignSave } from '$lib/strategy/campaign/persistence'
import { operations } from './operations'
import { canContinue, loadCampaign } from './campaign'
import type { PageData } from './$types'

const page = (chapter: number) => operations(null, chapter) as PageData

afterEach(() => {
  vi.unstubAllGlobals()
})

it('only offers the next operation after its chapter unlocks', () => {
  const save = createCampaignSave(createStrategyCampaign('test'), new Date().toISOString())
  expect(canContinue(save, page(389))).toBe(false)
  expect(canContinue(save, page(390))).toBe(true)
})

it('preserves a later campaign on disk without applying its future outcomes', () => {
  const campaign = createStrategyCampaign('test')
  campaign.currentScenarioIndex = 2
  campaign.outcomes = campaign.scenarioIds.slice(0, 2).map((scenarioId) => ({
    scenarioId,
    selectedFactionId: 'prince-woble',
    won: true,
    turnsPlayed: 3,
    victoryPoints: 5,
    relationships: {},
    unitConditions: {},
  }))
  const save = createCampaignSave(campaign, new Date().toISOString())
  const storage = { getItem: () => encodeCampaignSave(save), setItem: vi.fn() }
  vi.stubGlobal('localStorage', storage)
  expect(loadCampaign(page(363), null, 'fr')).toBeNull()
  expect(storage.setItem).not.toHaveBeenCalled()
  expect(loadCampaign(page(400), null, 'fr')?.campaign.outcomes).toHaveLength(2)
})
