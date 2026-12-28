import type { Atlas, XY } from '../types'
export const kinds = ['annotation', 'correction', 'hypothesis'] as const
export type Note = {
  place: string
  kind: (typeof kinds)[number]
  text: string
  chapter?: number
  point?: XY
}
export function edition(a: Atlas) {
  if (a.limit !== null && (!Number.isSafeInteger(a.limit) || a.limit! < 1))
    throw Error('Missing reading limit')
  return 'hunter-earth:notes:1:' + (a.limit ?? 'all') + ':' + (a.outer ? 'world' : 'human')
}
export function labels(fr: boolean) {
  return {
    annotation: fr ? 'Annotation privée' : 'Private annotation',
    correction: 'Correction',
    hypothesis: fr ? 'Hypothèse' : 'Hypothesis',
  }
}
export function places(a: Atlas) {
  const names = new Map(a.pins.map((p) => [p.id, p.label]))
  for (const r of a.directory ?? []) names.set(r.id, r.name)
  return names
}
