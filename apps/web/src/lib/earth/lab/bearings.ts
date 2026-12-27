import type { Constraint } from './constraints'
import type { Site } from './distances'
import type { Entry } from '../urban/powers.server'
export function direction(site: Site): Constraint[] {
  if (site.id === 'brion')
    return [
      {
        id: 'north',
        reference: 'he-123 → he-124 · ch. 344',
        accept: (p) => p.north > 0 && p.north >= Math.abs(p.east),
      },
    ]
  if (site.id === 'gordeau')
    return [
      {
        id: 'east',
        reference: 'he-058 · Yorknew',
        accept: (p) => p.east > 0 && p.east >= Math.abs(p.north),
      },
    ]
  return []
}
export function neighbours(entries: Entry[], id: string) {
  const ids = entries.find((e) => e.id === id)?.adjacent
  return entries.filter((e) => ids?.includes(e.id) && e.adjacent?.includes(id))
}
