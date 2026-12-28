import type { Candidate } from './clues/extract'
export type Category = 'person' | 'group' | 'arc'
export type Kind = 'stop' | 'context' | 'planned' | 'memory'
export type Step = {
  period?: Period
  sourceChapter?: number
  clue?: Candidate
  visit?: Visit
  id: string
  ch: number
  label: string
  kind: Kind
  note?: string
  event?: string
}
export type Trail = { key: string; category: Category; name: string; stops: Step[] }
export type Entry = {
  period?: Period
  sourceChapter?: number
  clue?: Candidate
  visit?: Visit
  site: number
  from: number
  kind: Kind
  note?: [string, string]
  event?: string
}
export type Trip = { key: string; category: Category; title: [string, string]; entries: Entry[] }

// Relative to this journey only. A past episode is not dated by its publication.
export type Period = {
  beforeJourney?: boolean
  age?: [number, number]
  yearsEarlier?: number
}
export type Visit = { venue: string; stay: string }
