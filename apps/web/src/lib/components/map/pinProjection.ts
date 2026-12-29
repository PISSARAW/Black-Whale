import { anchorFor, tierOverviewY } from './markerProjection'
import type { ShipEntry } from '../ship/voyageSearch'
import type { Bounds } from '../ship/shipSession.svelte'

export function projectPin(pin: ShipEntry['pin'], tier: string | null) {
  if (!pin) return null
  if (tier) return pin.deck === tier ? anchorFor(tier, pin.slug) : null
  const y = tierOverviewY[pin.deck]
  return y ? { x: 520, y: y * 6 } : null
}

export function onScreen(point: { x: number; y: number } | null, box: Bounds | null) {
  if (!point) return false
  return (
    !box ||
    (point.x >= box.x &&
      point.x <= box.x + box.width &&
      point.y >= box.y &&
      point.y <= box.y + box.height)
  )
}

type Pin = { x: number; y: number; number: number; count: number; active: boolean }

// Pack in screen coordinates. Place the selected item first so the tip of
// the highlighted pin always points to the exact result, even in a cluster.
export function resultPins(
  entries: ShipEntry[],
  active: string,
  view: { deck: string | null; unit: number },
) {
  const pins: Pin[] = []
  const items = entries.map((entry, i) => ({ entry, number: i + 1 }))
  items.sort((a, b) => Number(b.entry.key === active) - Number(a.entry.key === active))
  for (const { entry, number } of items) {
    const point = projectPin(entry.pin, view.deck)
    if (!point) continue
    const near = pins.find((p) => Math.hypot(p.x - point.x, p.y - point.y) < 27 * view.unit)
    if (near) near.count++
    else pins.push({ ...point, number, active: entry.key === active, count: 1 })
  }
  return pins.reverse()
}
