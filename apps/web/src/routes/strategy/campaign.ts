import { createStrategyCampaign, currentCampaignScenario } from '$lib/strategy/campaign/engine'
import {
  STRATEGY_CAMPAIGN_KEY,
  createCampaignSave,
  decodeCampaignSave,
  encodeCampaignSave,
  migrateStrategySaveV2,
  type StrategyCampaignSaveV3,
} from '$lib/strategy/campaign/persistence'
import type { Locale } from '$lib/i18n/config'
import type { StrategySave } from '$lib/strategy/persistence'
import type { PageData } from './$types'

export function loadCampaign(data: PageData, saved: StrategySave | null, locale: Locale) {
  const prior = decodeCampaignSave(localStorage.getItem(STRATEGY_CAMPAIGN_KEY))
  const visible = new Set(data.scenarios.map((s) => s.id))
  // Leave later progress untouched until the reader unlocks it again.
  if (prior) return prior.campaign.outcomes.every((o) => visible.has(o.scenarioId)) ? prior : null
  if (saved && !visible.has(saved.scenarioId)) return null
  const campaign = saved
    ? migrateStrategySaveV2(saved)
    : createCampaignSave(
        createStrategyCampaign(`${data.cutoff?.eventId ?? 'strategy'}:campaign`, locale),
        new Date().toISOString(),
      )
  localStorage.setItem(STRATEGY_CAMPAIGN_KEY, encodeCampaignSave(campaign))
  return campaign
}

export function canContinue(save: StrategyCampaignSaveV3 | null, data: PageData) {
  if (!save || !data.scenario) return false
  const { campaign } = save
  if (currentCampaignScenario(campaign)?.id !== data.scenario.id) return false
  const next = campaign.scenarioIds[campaign.currentScenarioIndex + 1]
  return !next || data.scenarios.some((s) => s.id === next)
}
