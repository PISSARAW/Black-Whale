// Positions belong to a local diagram (0–100), never to the world projection.
// A zero chapter is reserved for material outside the numbered chapters.
export type Region = {
  en: string
  fr: string
  kind: 'island' | 'peak' | 'tower' | 'trail' | 'city' | 'forest' | 'palace' | 'split'
  focus: number
  nodes: [number, number, number, number, string, string][]
}
export const code = (id: number) => 'he-' + String(id).padStart(3, '0')
