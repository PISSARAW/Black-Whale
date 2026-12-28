export type Category = 'person' | 'group' | 'arc'
export type Kind = 'stop' | 'context' | 'planned' | 'memory'
export type Step = {
  id: string
  ch: number
  label: string
  kind: Kind
  note?: string
  event?: string
}
export type Trail = { key: string; category: Category; name: string; stops: Step[] }
export type Entry = {
  site: number
  from: number
  kind: Kind
  note?: [string, string]
  event?: string
}
export type Trip = { key: string; category: Category; title: [string, string]; entries: Entry[] }
