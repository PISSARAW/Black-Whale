import type { HuntHatsuId } from './hatsu'
import type { HuntOutcome } from './outcome'
import type { WoundedLimb } from './nen/advanced'

export const HUNT_CAMPAIGN_VERSION = 1 as const
export const HUNT_CAMPAIGN_KEY = 'black-whale:hunt-v3-campaign'

export interface ContractRecord {
  attempts: number
  wins: number
  bestSeconds: number | null
}
export interface HuntCampaign {
  schemaVersion: typeof HUNT_CAMPAIGN_VERSION
  contracts: Record<string, ContractRecord>
  mastery: Record<HuntHatsuId, number>
  persistentWounds: WoundedLimb[]
  lastContractId: string | null
  recordedRuns?: string[]
}

export interface CampaignStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export function initialCampaign(): HuntCampaign {
  return {
    schemaVersion: HUNT_CAMPAIGN_VERSION,
    contracts: {},
    mastery: { 'bungee-gum': 0, 'parallel-future': 0, 'dowsing-chain': 0 },
    persistentWounds: [],
    lastContractId: null,
  }
}

export function completeCampaignRun(
  campaign: HuntCampaign,
  run: {
    id?: string
    contractId: string
    hatsu: HuntHatsuId
    outcome: HuntOutcome
    seconds: number
    wounds: WoundedLimb[]
  },
): HuntCampaign {
  if (alreadyRecorded(campaign, run.id)) return campaign
  const previous = campaign.contracts[run.contractId] ?? { attempts: 0, wins: 0, bestSeconds: null }
  const won = run.outcome === 'reached' || run.outcome === 'eliminated'
  return {
    ...campaign,
    contracts: {
      ...campaign.contracts,
      [run.contractId]: {
        attempts: previous.attempts + 1,
        wins: previous.wins + (won ? 1 : 0),
        bestSeconds: won ? improveBest(previous.bestSeconds, run.seconds) : previous.bestSeconds,
      },
    },
    mastery: { ...campaign.mastery, [run.hatsu]: campaign.mastery[run.hatsu] + (won ? 2 : 1) },
    persistentWounds: [...new Set([...campaign.persistentWounds, ...run.wounds])],
    lastContractId: run.contractId,
    ...(run.id ? { recordedRuns: [...(campaign.recordedRuns ?? []), run.id].slice(-100) } : {}),
  }
}

function alreadyRecorded(campaign: HuntCampaign, id: string | undefined): boolean {
  return Boolean(id && campaign.recordedRuns?.includes(id))
}

function improveBest(previous: number | null, seconds: number): number {
  return previous === null || seconds < previous ? seconds : previous
}

export function loadCampaign(storage: CampaignStorage): HuntCampaign {
  try {
    const raw = storage.getItem(HUNT_CAMPAIGN_KEY)
    if (!raw) return initialCampaign()
    const parsed = JSON.parse(raw) as Partial<HuntCampaign>
    if (parsed.schemaVersion !== HUNT_CAMPAIGN_VERSION) return initialCampaign()
    const defaults = initialCampaign()
    return {
      ...defaults,
      contracts: Object.fromEntries(
        Object.entries(parsed.contracts ?? {}).filter(
          ([, value]) =>
            Number.isSafeInteger(value?.attempts) &&
            value.attempts >= 0 &&
            Number.isSafeInteger(value.wins) &&
            value.wins >= 0 &&
            value.wins <= value.attempts &&
            (value.bestSeconds === null ||
              (Number.isFinite(value.bestSeconds) && value.bestSeconds >= 0)),
        ),
      ),
      mastery: { ...defaults.mastery, ...parsed.mastery },
      lastContractId: typeof parsed.lastContractId === 'string' ? parsed.lastContractId : null,
      persistentWounds: Array.isArray(parsed.persistentWounds)
        ? parsed.persistentWounds.filter((limb) =>
            ['left-arm', 'right-arm', 'left-leg', 'right-leg'].includes(limb),
          )
        : [],
      recordedRuns: Array.isArray(parsed.recordedRuns)
        ? parsed.recordedRuns.filter((id) => typeof id === 'string')
        : [],
    }
  } catch {
    return initialCampaign()
  }
}

export function saveCampaign(storage: CampaignStorage, campaign: HuntCampaign): boolean {
  try {
    storage.setItem(HUNT_CAMPAIGN_KEY, JSON.stringify(campaign))
    return true
  } catch {
    return false
  }
}

export function resetCampaign(storage: CampaignStorage): void {
  try {
    storage.removeItem(HUNT_CAMPAIGN_KEY)
  } catch {
    /* storage is optional */
  }
}
