import type { Motif } from './catalogue'
export function reading(m: Motif) {
  if (m.id === 'B06') return 'fragment'
  return [
    'B01',
    'B03',
    'B04',
    'B07',
    'B08',
    'B09',
    'B11',
    'B15',
    'B16',
    'B17',
    'F01',
    'F02',
    'F04',
    'F05',
    'F07',
  ].includes(m.id)
    ? 'clear'
    : 'ambiguous'
}
export const labels = {
  fr: {
    fragment: 'Fragment coupé',
    clear: 'Forme lisible',
    ambiguous: 'Interprétation incertaine',
  },
  en: { fragment: 'Cropped fragment', clear: 'Distinct outline', ambiguous: 'Uncertain reading' },
}
// Similar shapes never establish that two sightings are the same animal.
const pairs = [
  ['B01', 'B08'],
  ['B03', 'B09'],
  ['B04', 'B11'],
  ['B05', 'B07'],
]
export function resemblance(id: string, allowed: Motif[]) {
  const pair = pairs.find((ids) => ids.includes(id))
  return allowed.find((m) => m.id !== id && pair?.includes(m.id))
}
