export type Category = 'person' | 'group' | 'arc'
export type Kind = 'stop' | 'context' | 'planned' | 'memory'
export type Step = {
  period?: Period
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
