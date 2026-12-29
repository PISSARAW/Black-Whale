import { resolveTierSlug } from '$lib/components/map/markerProjection'
import type { Area } from '$lib/components/ship/shipSession.svelte'
import type { PageData } from './$types'
import type { FactionFilterId } from '$lib/roster'

export const colors: Record<FactionFilterId, string> = {
  princes: '#ffd37c',
  guards: '#8bc5ff',
  hunters: '#74e1bc',
  spider: '#bfadff',
  mafia: '#ff9685',
}
export type Zone = Area & { name: string; subjects: string[] }

function fields(data: PageData) {
  const byId = new Map(data.locations.map((l) => [l.id, l]))
  const bySlug = new Map(data.locations.map((l) => [l.slug, l]))
  const zones = new Map<string, Zone>()
  function add(slug: string, subject: string, color: string) {
    const place = bySlug.get(slug)
    const deck = resolveTierSlug(place, byId)
    if (!place || !deck || place.type === 'TIER') return
    const zone = zones.get(slug) ?? {
      slug,
      deck,
      color,
      name: place.name,
      label: '',
      subjects: [] as string[],
    }
    if (!zone.subjects.includes(subject)) zone.subjects.push(subject)
    zone.label = String(zone.subjects.length)
    zones.set(slug, zone)
  }
  return { add, byId, zones }
}

export function factionZones(data: PageData, faction: FactionFilterId) {
  const { add, byId, zones } = fields(data)
  const members = new Map(
    data.worldState.characters
      .filter((c) => c.factionTags?.includes(faction))
      .map((c) => [c.id, c.canonicalName]),
  )
  const bodies = new Map(data.worldState.bodies.map((b) => [b.id, b.originalCharacterId]))
  for (const row of data.worldState.presences) {
    if (row.certainty !== 'CONFIRMED') continue
    const name = members.get(bodies.get(row.entityId) ?? '')
    const place = byId.get(row.locationId ?? '')
    if (place && name) add(place.slug, name, colors[faction])
  }
  return [...zones.values()].sort((a, b) => b.subjects.length - a.subjects.length)
}

// Only reviewed spatial effects for the current scene. No inferred radius or
// destination for an undocumented transfer. The location catalogue gates each zone.
function effectLocations(note: PageData['nenNotes'][number]) {
  const suite = 'tier-1-royal-residential-sector-room-'
  if (note.status === 'AVAILABLE') return []
  switch (note.abilityId) {
    case 'marayam-guardian-isolation':
      return [suite + '1013']
    case 'luini-spatial-teleportation':
      return ['tier-5-warehouse']
    case 'magical-worm':
      return note.chapter === 374 ? [suite + '1010', suite + '1011'] : []
    case 'voconte-hideout-doors':
      return ['tier-2-heilly-secret-hideout']
    default:
      return []
  }
}

export function nenZones(data: PageData) {
  const { add, zones } = fields(data)
  for (const note of data.nenNotes) {
    for (const slug of effectLocations(note)) add(slug, note.name, '#d7adff')
  }
  return [...zones.values()]
}
