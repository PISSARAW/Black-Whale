import type { GameId } from '$lib/games/library'
import { exploration } from '$lib/games/explore'
import { readMorenaSave } from '$lib/tour/morenaPersistence'
import { loadArenaProfile } from '$lib/arena/profile'
import { readCareer } from '$lib/fighting/career/storage'
import { loadCampaign as huntCampaign } from '$lib/hunt/campaign'
import { loadCampaign as infiltrationCampaign, loadGame } from '$lib/infiltration/storage'
import { caseProgressStorageKey } from '$lib/investigation/portfolio'
import { parseProgress, LEGACY_INVESTIGATION_STORAGE_KEY } from '$lib/investigation/progress'
import { caseById, listCases } from '$lib/investigation/catalog'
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

function clues(slug: string) {
  const content = caseById(slug, 'en')?.content
  if (!content) return { evidence: 0, interview: 0 }
  const raw =
    localStorage.getItem(caseProgressStorageKey(content.id)) ??
    localStorage.getItem(LEGACY_INVESTIGATION_STORAGE_KEY)
  const saved = parseProgress(raw, content.id)
  return {
    evidence: content.evidence.filter((e) => saved.discoveredIds.includes(e.id)).length,
    interview: saved.askedQuestionKeys.length,
  }
}
function investigation(limit: number | null) {
  const portfolio = parsePortfolio(localStorage.getItem(INVESTIGATION_PORTFOLIO_KEY))
  const visible = listCases('en', limit ?? undefined).filter((entry) =>
    caseIsUnlocked(entry, portfolio),
  )
  const status = (slug: string) => portfolio.cases[slug]?.status
  const active = visible.find(({ slug }) => status(slug) === 'in-progress')
  return {
    visible: visible.length > 0,
    opened: visible.filter(({ slug }) => ['in-progress', 'solved'].includes(status(slug))).length,
    ...visible.reduce(
      (sum, { slug }) => {
        const entry = clues(slug)
        return {
          evidence: sum.evidence + entry.evidence,
          interview: sum.interview + entry.interview,
        }
      },
      { evidence: 0, interview: 0 },
    ),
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
  const results =
    campaign?.outcomes.filter(
      (row) =>
        (strategyScenarioById(row?.scenarioId)?.chapterNumber ?? Infinity) <= cap &&
        !!strategyScenarioById(row?.scenarioId),
    ) ?? []
  return {
    won: results.filter((row) => row.won).length,
    played: results.length,
    factions: new Set(results.map((row) => row.selectedFactionId)).size,
    points: results.reduce((n, row) => n + Math.max(0, row.victoryPoints), 0),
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

function arenaProgress() {
  const arena = loadArenaProfile(localStorage)
  return {
    arenaWins: Number.isSafeInteger(arena.wins) && arena.wins > 0 ? arena.wins : 0,
    bouts: arena.bouts,
    mastery: Object.values(arena.mastery).filter((n) => n > 0).length,
    grades: Object.keys(arena.bestGrades ?? {}).length,
  }
}
function missionProgress() {
  const mission = infiltrationCampaign()
  return {
    missions: new Set(mission?.completed).size,
    rooms: new Set(mission?.knownSpaces).size,
    procedures: new Set(mission?.procedures).size,
    sources: new Set(mission?.sources).size,
  }
}
function cardsProgress(
  cards: ReturnType<typeof readMorenaSave>,
  island: ReturnType<typeof readAntokibaSave>,
) {
  return {
    questions: cards?.discoveredQuestions.length ?? 0,
    hands: cards?.history.length ?? 0,
    lab: Number(Boolean(cards?.labUnlocked)),
    gain: Number(Boolean(island?.practicedGain)),
    sword: Number(Boolean(island?.swordOwned)),
    pack: Number(Boolean(island?.spellPackBought)),
    ...islandRewards(island),
  }
}
function caseProgress(cases: ReturnType<typeof investigation>) {
  return {
    opened: cases.visible ? cases.opened : null,
    evidence: cases.visible ? cases.evidence : null,
    interview: cases.visible ? cases.interview : null,
    cases: cases.visible ? cases.solved : null,
  }
}
// Read the games' own validated saves on demand. No game state is migrated or written here.
export function playerProgress(limit: number | null) {
  const history = Object.values(readCareer(localStorage).totals)
  const hunt = huntCampaign(localStorage)
  const contracts = Object.values(hunt.contracts)
  const cards = readMorenaSave()
  const cases = investigation(limit)
  const campaign = strategy(limit)
  const island = readAntokibaSave()
  const resume: Saves = {}
  if (island && island.stage !== 'eta') resume.island = '/greed-island'
  if (cards?.active) resume.morena = '/tour/morena'
  if (loadGame()) resume.infiltration = '/infiltration'
  if (cases.path) resume.investigation = cases.path
  if (campaign.path) resume.strategy = campaign.path

  return {
    resume,

    ...arenaProgress(),
    ...missionProgress(),
    ...cardsProgress(cards, island),
    ...caseProgress(cases),
    ...exploration(),
    clashWins: history.reduce((wins, fighter) => wins + fighter.wins, 0),
    combo: Math.max(0, ...history.map((fighter) => fighter.bestCombo)),
    contracts: contracts.filter((record) => record.wins > 0).length,
    fighters: history.filter((f) => f.matches > 0).length,
    damage: Math.max(0, ...history.map((f) => f.bestComboDamage)),
    attempts: contracts.reduce((n, r) => n + r.attempts, 0),
    hunts: contracts.reduce((n, r) => n + r.wins, 0),
    abilities: Object.values(hunt.mastery).filter((n) => n > 0).length,
    played: campaign.played,
    factions: campaign.factions,
    points: campaign.points,
    scenarios: campaign.won,
  }
}
