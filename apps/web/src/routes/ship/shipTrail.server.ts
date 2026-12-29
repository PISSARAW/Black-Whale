import { shipCrossings } from './shipCrossings.server'
import { prisma } from '$lib/server/db'
import type { ShipCatalogData } from './shipData'
import type { SpoilerFilteredWorld } from '$lib/server/spoilerWorld'

interface Selection {
  world: SpoilerFilteredWorld
  index: number
  body: string | null
}

/** A trail only joins documented positions of a visible body, through this scene. */
export async function shipTrail(catalog: ShipCatalogData, selection: Selection) {
  if (!selection.body) return null
  const body = selection.world.bodies.find((item) => item.id === selection.body)
  const owner = selection.world.characters.find((person) => person.id === body?.originalCharacterId)
  if (!body || !owner) return null
  const events = catalog.events.slice(0, selection.index + 1)
  const rows = await prisma.presence.findMany({
    where: {
      entityType: 'BODY',
      entityId: body.id,
      fromEventId: { in: events.map((event) => event.id) },
    },
    select: { untilEventId: true, locationId: true, fromEventId: true, certainty: true },
  })
  const allowed = new Set(catalog.locations.map((place) => place.id))
  const byEvent = new Map(rows.map((row) => [row.fromEventId, row]))
  const stops = events.flatMap((event) => {
    const row = byEvent.get(event.id)
    if (!row) return []
    const location = row.locationId && allowed.has(row.locationId) ? row.locationId : null
    return [{ location, event: event.id, chapter: event.chapter.number, certainty: row.certainty }]
  })
  const crossings = await shipCrossings(
    { catalog, through: selection.index, world: selection.world },
    body.id,
    rows,
  )
  return { body: body.id, name: owner.canonicalName, stops, crossings }
}
