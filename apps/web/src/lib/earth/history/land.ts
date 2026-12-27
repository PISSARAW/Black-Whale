export type Leg = {
  from: string
  to: string
  chapter: number
  mode: 'walk' | 'sea' | 'air' | 'nen'
  via?: string
}
export function walk(ids: string[], chapter: number): Leg[] {
  return ids.slice(1).map((to, i) => ({ from: ids[i]!, to, chapter, mode: 'walk' }))
}
export const ground = [
  ...walk(['he-019', 'he-020', 'he-021', 'he-022'], 4),
  ...walk(['he-024', 'he-025', 'he-026'], 9),
  ...walk(['he-038', 'he-039', 'he-040'], 43),
  ...walk(['he-099', 'he-098', 'he-100'], 318),
]
