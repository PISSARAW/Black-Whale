import { createNenTechniqueState, type NenTechniqueState } from '@black-whale/nen-engine'

export const TOUR_NEN_STORAGE_KEY = 'black-whale:tour:nen:v1'

export function loadTourNen(): NenTechniqueState {
  const fallback = createNenTechniqueState()
  if (typeof localStorage === 'undefined') return fallback
  try {
    const saved = JSON.parse(localStorage.getItem(TOUR_NEN_STORAGE_KEY) ?? 'null')
    if (!saved || !['ten', 'ren', 'zetsu'].includes(saved.mode)) return fallback
    return {
      ...fallback,
      ...saved,
      ryu: typeof saved.ryu === 'object' && saved.ryu ? saved.ryu : {},
      shu: Array.isArray(saved.shu)
        ? saved.shu.filter((id: unknown) => typeof id === 'string')
        : [],
    }
  } catch {
    return fallback
  }
}

export function saveTourNen(state: NenTechniqueState): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(TOUR_NEN_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Private browsing or a full quota must not prevent a technique from firing.
  }
}

const TOUR_EMPEROR_HOURS_KEY = 'black-whale:tour:emperor-hours:v1'

export function loadTourEmperorHours(): number {
  try {
    if (typeof sessionStorage === 'undefined') return 0
    const hours = Number(sessionStorage.getItem(TOUR_EMPEROR_HOURS_KEY))
    return Number.isFinite(hours) && hours > 0 ? hours : 0
  } catch {
    return 0
  }
}

export function saveTourEmperorHours(hours: number) {
  try {
    if (typeof sessionStorage !== 'undefined')
      sessionStorage.setItem(TOUR_EMPEROR_HOURS_KEY, String(hours))
  } catch {
    // The active Tour still carries the ledger in memory.
  }
}
