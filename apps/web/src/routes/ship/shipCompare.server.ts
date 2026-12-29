import { timeline } from '$lib/server/timeline'
import { applySpoilerFilters, type SpoilerFilteredWorld } from '$lib/server/spoilerWorld'
import type { ShipCatalogData } from './shipData'
import { buildShipEventDelta } from './shipDelta'

export async function compareScenes(
  catalog: ShipCatalogData,
  reference: string | null,
  scene: {
    present: SpoilerFilteredWorld
    allowed: Set<string> | null
    selected: string | null
  },
) {
  if (!reference || reference === scene.selected) return null
  const event = catalog.events.find((e) => e.id === reference)
  if (!event) return null
  const raw = await timeline.getWorldState({ eventId: event.id })
  if (!raw) return null
  const before = applySpoilerFilters(raw, scene.allowed)
  const places = new Set(catalog.locations.map((p) => p.id))
  const visible = (id: string | null) => (id && places.has(id) ? id : null)
  const names = new Map(
    [...before.characters, ...scene.present.characters].map((c) => [c.id, c.canonicalName]),
  )
  const owners = new Map(
    [...before.bodies, ...scene.present.bodies].map((b) => [
      b.id,
      names.get(b.originalCharacterId ?? ''),
    ]),
  )
  const changes = buildShipEventDelta(before, scene.present).flatMap((d) => {
    const name = owners.get(d.entityId)
    if (!name) return []
    return [
      {
        ...d,
        name,
        fromLocationId: visible(d.fromLocationId),
        toLocationId: visible(d.toLocationId),
      },
    ]
  })
  return { id: event.id, chapter: event.chapter.number, changes }
}
