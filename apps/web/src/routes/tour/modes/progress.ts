import type { GameId } from '$lib/games/library'
import { loadArenaProfile } from '$lib/arena/profile'
import { readCareer } from '$lib/fighting/career/storage'
import { loadCampaign as huntCampaign } from '$lib/hunt/campaign'
import { loadCampaign as infiltrationCampaign, loadGame } from '$lib/infiltration/storage'
import { listCases } from '$lib/investigation/catalog'
import { caseIsUnlocked } from '$lib/investigation/continuity'
import { INVESTIGATION_PORTFOLIO_KEY, parsePortfolio } from '$lib/investigation/portfolio'
import { decodeCampaignSave, STRATEGY_CAMPAIGN_KEY } from '$lib/strategy/campaign/persistence'
import {
  decodeStrategySave,
  STRATEGY_SAVE_KEY,
  LEGACY_STRATEGY_SAVE_KEY,
} from '$lib/strategy/persistence'
import { strategyScenarioById } from '$lib/strategy/scenario/registry'
import { readAntokibaSave } from '../../greed-island/antokibaSave'

export type Saves = Partial<Record<GameId, string>>
export type Progress = ReturnType<typeof playerProgress>

function investigation(limit: number | null) {
  const portfolio = parsePortfolio(localStorage.getItem(INVESTIGATION_PORTFOLIO_KEY))
  const visible = listCases('en', limit ?? undefined).filter((entry) =>
    caseIsUnlocked(entry, portfolio),
  )
  const status = (slug: string) => portfolio.cases[slug]?.status
  const active = visible.find(({ slug }) => status(slug) === 'in-progress')
  return {
    visible: visible.length > 0,
    solved: visible.filter(({ slug }) => status(slug) === 'solved').length,
    path: active && '/investigation/' + active.slug,
  }
}

function strategy(limit: number | null) {
  const save = decodeStrategySave(
    localStorage.getItem(STRATEGY_SAVE_KEY) ?? localStorage.getItem(LEGACY_STRATEGY_SAVE_KEY),
  )
  const scenario = save && strategyScenarioById(save.scenarioId)
  const campaign = decodeCampaignSave(localStorage.getItem(STRATEGY_CAMPAIGN_KEY))?.campaign
  const cap = limit ?? Infinity
  const won =
    campaign?.outcomes.filter((result) => {
      const source = result?.won && strategyScenarioById(result.scenarioId)
      return source && source.chapterNumber <= cap
    }).length ?? 0
  return {
    won,
    path: scenario && scenario.chapterNumber <= cap ? '/strategy?scenario=' + scenario.id : null,
  }
}

function islandRewards(island: ReturnType<typeof readAntokibaSave>) {
  if (!island) return { spells: 0, contests: 0 }
  return {
    spells: new Set(island.spells).size,
    contests: Object.values(island.rewards).filter(Boolean).length + Number(island.swordOwned),
  }
}

// Read the games' own validated saves on demand. No game state is migrated or written here.
export function playerProgress(limit: number | null) {
  const arena = loadArenaProfile(localStorage)
  const history = Object.values(readCareer(localStorage).totals)
  const contracts = Object.values(huntCampaign(localStorage).contracts)
  const cases = investigation(limit)
  const campaign = strategy(limit)
  const island = readAntokibaSave()
  const resume: Saves = {}
  if (island && island.stage !== 'eta') resume.island = '/greed-island'
  if (loadGame()) resume.infiltration = '/infiltration'
  if (cases.path) resume.investigation = cases.path
  if (campaign.path) resume.strategy = campaign.path

  return {
    resume,
    clashWins: history.reduce((wins, fighter) => wins + fighter.wins, 0),
    combo: Math.max(0, ...history.map((fighter) => fighter.bestCombo)),
    arenaWins: Number.isSafeInteger(arena.wins) && arena.wins > 0 ? arena.wins : 0,
    contracts: contracts.filter((record) => record.wins > 0).length,
    missions: new Set(infiltrationCampaign()?.completed).size,
    cases: cases.visible ? cases.solved : null,
    scenarios: campaign.won,
    ...islandRewards(island),
  }
}
