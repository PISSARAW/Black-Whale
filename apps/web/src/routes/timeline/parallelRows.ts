import { exact, minuteOfDay } from './timeScale'
import { timeWindow } from './timeWindows'
import type { Scene } from './navigation'
import { sceneDay } from './navigation'
import type { Comparison } from './tracks'

type Row = { index: number; compact: boolean; first: boolean; timed: boolean }
function slot(scene: Scene) {
  const e = scene.event
  const day = sceneDay(e)
  if (day === null) return null
  return (e.occurredAtLabel?.startsWith('≈') ? 'rough-' : 'day-') + day
}

function sameTime(a: Scene['event'], b: Scene['event']) {
  return exact(a) && exact(b) && a.occurredAtHours === b.occurredAtHours
}

function inside(event: Scene['event'], range: ReturnType<typeof timeWindow>) {
  const time = minuteOfDay(event)
  return !range || time === null || (time >= range.start && time < range.end)
}

function overlap(a: Scene['event'], b: Scene['event']) {
  if (a.occurredAtHours !== null && b.occurredAtHours !== null) return sameTime(a, b)
  const left = timeWindow(a)
  const right = timeWindow(b)
  if (left && right) return left.start < right.end && right.start < left.end
  return left ? inside(b, left) : inside(a, right)
}

function compatible(band: Scene[], scene: Scene) {
  if (!band.length || !slot(scene) || slot(band[0]!) !== slot(scene)) return false
  return band.every(({ event }) => overlap(event, scene.event))
}

// Independent scenes may use different columns in the same day band. Keep a clock
// on each item and reserve the horizontal connector for an actual shared event.
export function parallelRows(items: Scene[], lanes: Comparison['lanes']) {
  const rows: Row[] = []
  let index = 0
  let band: Scene[] = []
  const used = new Set<number>()
  for (const [i, scene] of items.entries()) {
    const columns = lanes.get(scene.event.id) ?? []
    const solo = columns.length === 1
    if (!solo || used.has(columns[0]!) || !compatible(band, scene)) {
      index++
      used.clear()
      band = []
    }
    const compact = band.length > 0
    const leading = rows[i - band.length]
    if (leading) {
      leading.compact = true
      leading.timed = leading.timed && sameTime(band[0]!.event, scene.event)
    }
    rows.push({ index, compact, first: !compact, timed: scene.event.occurredAtHours !== null })
    if (solo) {
      band.push(scene)
      used.add(columns[0]!)
    }
  }
  return rows
}

export function neighboringShared(
  items: Scene[],
  active: Scene | undefined,
  lanes: Comparison['lanes'] | Comparison,
) {
  const i = items.findIndex((s) => s.event.id === active?.event.id)
  const shared = (s: Scene) =>
    lanes instanceof Map
      ? (lanes.get(s.event.id)?.length ?? 0) > 1
      : lanes.encounters.has(s.event.id)
  return [items.slice(0, i).reverse().find(shared), items.slice(i + 1).find(shared)]
}
