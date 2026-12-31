import { theShip, ceilingOf, type TierPlan } from '$lib/tour/blueprint'
import { structureFootprint, interiorPoint } from '$lib/tour/geometry'
import type { Polygon, Space } from '@black-whale/scene-kit/tour/types'
import { shipAtlas } from '$lib/server/shipRoutes'
import type { Locale } from '$lib/i18n/config'
import type { RoutePlace } from '$lib/shipRoutes'

const outline = (points: Polygon) =>
  'M' + points.map(([x, z]) => +x.toFixed(2) + ',' + +z.toFixed(2)).join('L') + 'Z'

function sketch(plan: TierPlan, rooms: Space[], limit?: number) {
  const ids = new Set(rooms.map((s) => s.id))
  const fixtures = plan.structures.filter(
    (s) => ids.has(s.spaceId) && !s.aura && limit === undefined,
  )
  const doors = plan.doorways.filter((d) => ids.has(d.a) && ids.has(d.b))
  return {
    id: plan.tier.id,
    hull: plan.tier.hull,
    rooms: rooms.map((s) => outline(s.footprint)).join(''),
    fixtures: fixtures.map((s) => outline(structureFootprint(s))).join(''),
    doors: doors.map((d) => 'M' + d.start.join(',') + 'L' + d.end.join(',')).join(''),
  }
}

function modelSpaces(plan: TierPlan, rooms: Space[], active: Space) {
  const spaces = plan.tier.kind === 'deck' ? [active] : rooms
  return spaces.map((s): RoutePlace => ({
    name: s.name,
    nameFr: s.nameFr,
    space: s.id,
    location: s.locationId ?? '',
    deck: plan.tier.id,
    shape: { height: ceilingOf(s, plan.tier), level: plan.tier.id, footprint: s.footprint },
  }))
}

// Keep the same metre frame as Ship. Room plans have their own origin, so
// mark their parent on the deck instead of projecting local coordinates onto it.
export function charts(locale: Locale, limit?: number) {
  const ship = theShip()
  const allowed = visibleSpaces(limit)
  const drawings = new Map<string, ReturnType<typeof sketch>>()
  const models = new Map<string, RoutePlace[]>()
  function layer(s: Space) {
    const plan = ship.plans.get(s.tierId)!
    const rooms = plan.spaces.filter((room) => room === s || !allowed || allowed.has(room.id))
    const key = allowed && !allowed.has(s.id) ? s.id : plan.tier.id
    if (!drawings.has(key)) drawings.set(key, sketch(plan, rooms, limit))
    return {
      drawing: drawings.get(key)!,
      shape: s.footprint,
      label: locale === 'fr' ? s.nameFr : s.name,
      level: locale === 'fr' ? plan.tier.nameFr : plan.tier.name,
    }
  }
  return (id: string) => {
    const space = ship.spaces.get(id)!
    const plan = ship.plans.get(space.tierId)!
    // The tunnel and the departure quay use tour entrances, not fixed locations aboard.
    const parent = space.locationId ? ship.spaces.get(plan.tier.parentSpaceId ?? '') : undefined
    const room = layer(space)
    const deck =
      parent && (!allowed || allowed.has(parent.id))
        ? { ...layer(parent), at: interiorPoint(parent.footprint) }
        : null
    const key = plan.tier.kind === 'deck' ? id : room.drawing.id
    if (!models.has(key))
      models.set(
        key,
        modelSpaces(
          plan,
          plan.spaces.filter((s) => s === space || !allowed || allowed.has(s.id)),
          space,
        ),
      )
    return { room, deck, model: models.get(key)! }
  }
}

function visibleSpaces(limit?: number) {
  if (limit === undefined) return null
  const places = theShip().blueprint.spaces.flatMap((s) =>
    s.locationId ? [{ slug: s.locationId }] : [],
  )
  return new Set(shipAtlas(places, limit, false).places.map((p) => p.space))
}
