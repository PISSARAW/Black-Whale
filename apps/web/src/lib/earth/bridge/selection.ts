import type { Bundle } from '../journey/bundle.server'
import type { Atlas } from '../types'
export function pickPlace(id: string | null, a: Atlas, b: Bundle) {
  const record = a.directory?.find((e) => e.id === id)
  const pin = a.pins.find((p) => p.id === (record?.focus ?? id))
  const region = b.places.findIndex((r) => r.nodes.some((n) => n.id === id))
  const node = b.places[region]?.nodes.findIndex((n) => n.id === id) ?? -1
  const zone = b.sectors.findIndex((z) => 'sector-' + z.id === id)
  const reference = b.records?.find((r) => r.id === id)
  return { pin, record, region, node, zone, reference }
}
