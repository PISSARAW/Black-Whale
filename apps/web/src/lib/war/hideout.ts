export type Site = 'tier2' | 'room' | 'centre' | 'outer' | 'station' | 'elsewhere'
export interface HideoutClue {
  chapter: number
  title: string
  detail: string
  excludes?: Site[]
  suggests?: Site
}

export function assessSite(site: Site, clues: HideoutClue[]) {
  const against = clues.filter((c) => c.excludes?.includes(site))
  const supporting = clues.filter((c) => c.suggests === site)
  if (against.length) return { status: 'excluded', reasons: against } as const
  if (supporting.length) return { status: 'suggested', reasons: supporting } as const
  return { status: 'possible', reasons: [] } as const
}
