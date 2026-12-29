import type { Scene } from './navigation'
import { sceneDay } from './navigation'
import { timeWindow } from './timeWindows'
import { minuteOfDay, daysOf } from './timeScale'
import { VOYAGE_DURATION_DAYS } from '$lib/voyageTime'
import { clockLabel } from './clock'
import type { Locale } from '$lib/i18n'

type Event = Scene['event']
export type Zoom = 0 | 1 | 2
export type Mark = {
  scene: Scene
  position: number
  width: number
  estimated: boolean
  landmark: boolean
}
export function hourOf(e: Event) {
  const minutes = minuteOfDay(e)
  if (minutes !== null) return Math.floor(minutes / 60)
  const range = timeWindow(e)
  if (!range) return null
  const hour = Math.floor(range.start / 60)
  return range.end <= (hour + 1) * 60 ? hour : null
}
export function maxLevel(e: Event): Zoom {
  if (sceneDay(e) === null) return 0
  return hourOf(e) === null ? 1 : 2
}

type Span = { start: number; end: number; scene: Scene }
function segment(scene: Scene, focus: Event, level: Zoom): Span | undefined {
  const event = scene.event
  if (level === 0) {
    const days = daysOf(event)
    return { scene, start: days ? days[0] - 1 : -1, end: days ? days[1] : -1 }
  }
  if (sceneDay(event) !== sceneDay(focus)) return

  if (level === 2 && hourOf(event) !== hourOf(focus)) return
  return clockSpan(scene, level)
}
function clockSpan(scene: Scene, level: Zoom) {
  const { event } = scene
  const factor = level === 1 ? 60 : 1
  const minutes = minuteOfDay(event)
  if (minutes === null) {
    const range = timeWindow(event)
    if (!range) return { scene, start: -1, end: -1 }
    const offset = level === 1 ? 0 : Math.floor(range.start / 60) * 60
    return { scene, start: (range.start - offset) / factor, end: (range.end - offset) / factor }
  }
  const start = level === 1 ? minutes / factor : minutes % 60
  const duration = Math.round(
    ((event.occurredAtLatest ?? event.occurredAtHours!) - event.occurredAtHours!) * 60,
  )
  return {
    scene,
    start,
    end: Math.min(level === 1 ? 24 : 60, start + Math.max(0, duration) / factor),
  }
}
function label(index: number, level: Zoom, locale: Locale) {
  if (level === 0) return (locale === 'fr' ? 'J' : 'D') + (index + 1)
  if (level === 1) return String(index).padStart(2, '0') + 'h'
  return ':' + String(index * 5).padStart(2, '0')
}
function segments(items: Scene[], focus: Event, options: { level: Zoom; crossing?: boolean }) {
  const { level, crossing } = options
  const ranges = items.flatMap((s) => segment(s, focus, level) ?? [])
  const length = crossing
    ? VOYAGE_DURATION_DAYS
    : level === 0
      ? Math.max(1, ...ranges.map((m) => m.end))
      : level === 1
        ? 24
        : 60
  const unknown = ranges.some((m) => m.start < 0)
  const extra = unknown ? Math.max(1, Math.ceil(length / 10)) : 0
  const total = length + extra
  const entries = ranges.map((m) => (m.start < 0 ? { ...m, start: length, end: total } : m))
  return { entries, length, total, unknown }
}

function distribute(group: Span[], level: Zoom, total: number) {
  return group.map(({ scene, start, end }, i) => {
    const event = scene.event
    const uncertain = level === 0 ? end - start > 1 : end > start && !(level === 1 && start === 24)
    const offset = uncertain ? (end - start) / 2 : ((i + 0.5) / group.length) * (end - start)
    return {
      scene,
      position: ((start + offset) * 100) / total,
      width: uncertain ? ((end - start) * 100) / total : 0,
      estimated: event.occurredAtBasis === 'derived' || uncertain,
      landmark: event.art?.scale === 'landmark' || event.art?.scale === 'major',
    }
  })
}
export function voyageScale(
  items: Scene[],
  active: Scene,
  options: { level: Zoom; locale: Locale; crossing?: boolean },
) {
  const { level, locale } = options
  const { entries, length, total, unknown } = segments(items, active.event, options)
  const grouped = new Map<string, Span[]>()
  for (const entry of entries) {
    const key = entry.start + '-' + entry.end
    const bucket = grouped.get(key) ?? []
    bucket.push(entry)
    grouped.set(key, bucket)
  }
  const marks = [...grouped.values()]
    .flatMap((group) => distribute(group, level, total))
    .sort((a, b) => a.position - b.position)
  const unit = level === 2 ? 5 : 1
  const cells = Array.from({ length: length / unit }, (_, i) => ({
    label: label(i, level, locale),
    start: (i * unit * 100) / total,
    width: (unit * 100) / total,
    count: entries.filter(
      (e) =>
        Math.floor(e.start / unit) === i &&
        (level === 0 ? e.end - e.start === 1 : e.scene.event.occurredAtHours !== null),
    ).length,
    extra: false,
  }))
  if (unknown)
    cells.push({
      label: '?',
      start: (length * 100) / total,
      width: 100 - (length * 100) / total,
      count: entries.filter((e) => e.start === length).length,
      extra: true,
    })
  const current = marks.findIndex((m) => m.scene.event.id === active.event.id)
  return { marks, cells, current }
}
export function closestMark(marks: Mark[], value: number) {
  return marks.reduce((winner, mark) =>
    Math.abs(mark.position - value) < Math.abs(winner.position - value) ? mark : winner,
  )
}
export function markTitle(mark: Mark, locale: Locale) {
  const { event, chapter } = mark.scene
  const time = clockLabel(event, locale)
  return time + ' · Ch. ' + chapter.number + ' · ' + event.title
}
