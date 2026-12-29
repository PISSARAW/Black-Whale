import type { RoutePlace } from '$lib/shipRoutes'

export const deckPalette = [
  { types: ['medical'], color: '#46dbac', fr: 'Soins', en: 'Medical' },
  {
    types: ['administrative', 'military', 'prison'],
    color: '#789de8',
    fr: 'Administration et sécurité',
    en: 'Administration and security',
  },
  { types: ['public', 'ceremonial'], color: '#edb76b', fr: 'Espaces publics', en: 'Public spaces' },
  {
    types: ['quarters', 'residential'],
    color: '#70bacb',
    fr: 'Quartiers et cabines',
    en: 'Residential areas',
  },
]

export function deckTints(places: RoutePlace[], deck: string) {
  return deckPalette.flatMap(({ types, color }) => {
    const d = places
      .flatMap((p) => {
        if (p.shape?.level !== deck || !p.category || !types.includes(p.category)) return []
        return ['M' + p.shape.footprint.join('L') + 'Z']
      })
      .join('')
    return d ? [{ d, color }] : []
  })
}
