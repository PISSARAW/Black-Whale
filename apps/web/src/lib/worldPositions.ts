export interface WorldPositionRow {
  bodyId: string
  locationId: string | null
  status: 'CONFIRMED' | 'PROBABLE' | 'POSSIBLE' | 'LAST_KNOWN' | 'UNKNOWN' | 'CONFLICT'
  method: 'explicit' | 'interpolation' | 'persistence' | 'last-known' | 'conflict' | 'unknown'
  chapters: number[]
  review?: string
  references?: string[]
}
