import { blueprint } from '$lib/tour/blueprint'

// Send only the five hull contours, never room labels, events or occupants.
export function load() {
  const decks = blueprint.tiers
    .filter((t) => /^tier-[1-5]$/.test(t.id))
    .map((t) => ({ number: Number(t.id.slice(-1)), hull: t.hull, elevation: t.elevation }))
  return { decks }
}
