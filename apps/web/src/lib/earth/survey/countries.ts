import type { Atlas } from '../types'
import { adjacent } from './borders'
export function countries(a: Atlas) {
  const regions = a.patches.filter((p) => p.band === 'nation' || p.band === 'member')
  return (a.directory ?? []).flatMap((entry) => {
    if (!['country', 'member', 'power'].includes(entry.kind)) return []
    const shape = regions.find((p) => p.id === entry.id)
    return [
      {
        id: entry.id,
        name: entry.name,
        mapped: !!shape,
        neighbors: shape ? adjacent(shape, regions) : [],
      },
    ]
  })
}
