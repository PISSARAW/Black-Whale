import { prisma } from '$lib/server/db'
import type { ShipCatalogData } from './shipData'
import type { SpoilerFilteredWorld } from '$lib/server/spoilerWorld'

interface Evidence {
  fromEventId: string
  untilEventId: string | null
  locationId: string | null
  certainty: string
}
type Span = { start: number; end: number; place: string; confirmed: boolean }
type Context = {
  catalog: ShipCatalogData
  through: number
  world: SpoilerFilteredWorld
}

function span(row: Evidence, order: Map<string, number>, allowed: Set<string>): Span | null {
  const start = order.get(row.fromEventId)
  if (start === undefined || !row.locationId || !allowed.has(row.locationId)) return null
  if (['UNKNOWN', 'CONFLICT', 'LAST_KNOWN'].includes(row.certainty)) return null
  // A filtered or missing end point cannot prove persistence across scenes.
  const end = row.untilEventId ? (order.get(row.untilEventId) ?? start + 1) : order.size
  return { start, end, place: row.locationId, confirmed: row.certainty === 'CONFIRMED' }
}

export function overlap(a: Span, b: Span) {
  const index = Math.max(a.start, b.start)
  if (a.place !== b.place || index >= Math.min(a.end, b.end)) return null
  const joint = a.confirmed && b.confirmed && a.start === b.start
  return { index, joint }
}

function owners(world: SpoilerFilteredWorld) {
  const names = new Map(world.characters.map((c) => [c.id, c.canonicalName]))
  return new Map(
    world.bodies.flatMap((body) => {
      const name = names.get(body.originalCharacterId ?? '')
      return name ? [[body.id, name] as const] : []
    }),
  )
}

export async function shipCrossings(context: Context, body: string, observations: Evidence[]) {
  const { catalog, through, world } = context
  const events = catalog.events.slice(0, through + 1)
  const order = new Map(events.map((e, i) => [e.id, i]))
  const allowed = new Set(
    catalog.locations.filter((l) => ['ROOM', 'CORRIDOR'].includes(l.type)).map((l) => l.id),
  )
  const names = owners(world)
  names.delete(body)
  const own = observations.map((row) => span(row, order, allowed)).filter((s) => s !== null)
  if (!own.length || !names.size) return []
  const rows = await prisma.presence.findMany({
    where: {
      entityType: 'BODY',
      entityId: { in: [...names.keys()] },
      locationId: { in: [...new Set(own.map((p) => p.place))] },
      fromEventId: { in: [...order.keys()] },
    },
    select: {
      entityId: true,
      locationId: true,
      fromEventId: true,
      untilEventId: true,
      certainty: true,
    },
  })
  const results = new Map<
    string,
    { name: string; location: string; chapter: number; event: string; joint: boolean }
  >()
  for (const row of rows) {
    const name = names.get(row.entityId)
    const other = span(row, order, allowed)
    if (!name || !other) continue
    for (const mine of own) {
      const match = overlap(mine, other)
      if (!match) continue
      const event = events[match.index]
      const key = [row.entityId, mine.place, event.id].join('|')
      results.set(key, {
        name,
        location: mine.place,
        chapter: event.chapter.number,
        event: event.id,
        joint: match.joint,
      })
    }
  }
  return [...results.values()].sort(
    (a, b) =>
      Number(b.joint) - Number(a.joint) || a.chapter - b.chapter || a.name.localeCompare(b.name),
  )
}
