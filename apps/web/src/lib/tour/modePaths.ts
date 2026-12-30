// The playable hand includes the resolution of the negotiation.
export const MORENA_MODE_CHAPTER = 410

export const TOUR_MODE_PATHS = {
  free: '/tour?world=free',
  clash: '/fighting',
  morena: '/tour/morena',
  reconstruction: '/reconstruction',
  infiltration: '/infiltration',
  hunt: '/hunt',
  arena: '/arena',
  investigation: '/investigation',
  meteor: '/tour/meteor-city',
  strategy: '/strategy',
} as const

const unlocks = new Map([
  ['morena', MORENA_MODE_CHAPTER],
  ['meteor', 397],
  ['strategy', 363],
])

export function modeVisible(id: string, limit: number | null | undefined) {
  return limit == null || limit >= (unlocks.get(id) ?? 0)
}

export function modeChapter(path: string) {
  const match = Object.entries(TOUR_MODE_PATHS).find(([, href]) => path === href)
  return match ? (unlocks.get(match[0]) ?? null) : null
}
