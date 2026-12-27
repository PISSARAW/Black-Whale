import type { Guide } from '../journey/guide.server'

// Reading order, not a reconstruction of exact paths or dates of arrival.
const paths: [string, string, number[]][] = [
  [
    'Gon',
    'Gon',
    [16, 18, 15, 19, 21, 22, 24, 25, 26, 29, 30, 38, 40, 44, 45, 47, 51, 67, 68, 70, 76],
  ],
  ['Kurapika', 'Kurapika', [19, 21, 22, 24, 25, 26, 29, 30, 38, 40, 47, 49]],
  ['Killua', 'Kirua', [25, 26, 29, 30, 41, 44, 45, 47, 51, 67, 68, 70, 76]],
  ['Leorio', 'Léolio', [19, 21, 22, 24, 25, 26, 29, 30, 38, 40, 47, 51]],
]
export function stories(places: Guide, fr: boolean) {
  const available = new Map(places.flatMap((p) => p.nodes.map((n) => [n.id, n] as const)))
  return paths.flatMap(([en, name, ids]) => {
    const stops = ids.flatMap((id) => available.get('he-' + String(id).padStart(3, '0')) ?? [])
    return stops.length > 1 ? [{ name: fr ? name : en, stops }] : []
  })
}
