import { km, type Constraint } from './constraints'
// Independent frames. Neither distance is a scale for the world drawing.
export const sites = [
  {
    id: 'brion',
    chapter: 344,
    km: 400,
    name: ['Ancient city from the northern forest', 'Cité antique depuis la forêt du nord'],
  },
  {
    id: 'parasta',
    chapter: 339,
    km: 40,
    name: ['Parasta from an unidentified departure point', 'Parasta depuis un départ non localisé'],
  },
  {
    id: 'gordeau',
    chapter: 119,
    km: 0,
    name: ['Gordeau desert from Yorknew', 'Désert de Gordeau depuis York Shin'],
  },
] as const
export type Site = (typeof sites)[number]
export function distance(site: Site, tolerance: number): Constraint[] {
  if (!(tolerance >= 0 && tolerance <= 1)) throw Error('Invalid tolerance')
  if (!site.km) return []
  return [
    {
      id: 'distance',
      reference: site.id === 'brion' ? 'he-124 · ch. 344' : 'ATLAS.md · ch. 328',
      accept: (p) => Math.abs(km(p) - site.km) <= site.km * tolerance + 1e-8,
    },
  ]
}
