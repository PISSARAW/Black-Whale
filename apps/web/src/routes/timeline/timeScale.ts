import type { Locale } from '$lib/i18n'
import { sceneDay, type Scene } from './navigation'
import { VOYAGE_DURATION_DAYS } from '$lib/voyageTime'
import type { Order } from './tracks'
type Event = Scene['event']

export function daysOf(e: Event) {
  const day = sceneDay(e)
  if (day !== null) return [day, day] as const
  const range = e.occurredAtLabel?.match(/^(?:day|jour) (\d+)\s*[-–]\s*(?:day|jour) (\d+)$/i)
  const a = Number(range?.[1]),
    b = Number(range?.[2])
  if (a >= 1 && b > a && b <= VOYAGE_DURATION_DAYS) return [a, b] as const
  return null
}

export function minuteOfDay(e: Event) {
  if (e.occurredAtHours === null || sceneDay(e) === null) return null
  return Math.round((e.occurredAtHours + 12) * 60) % 1440
}
export function exact(e: Event) {
  if (e.occurredAtBasis !== 'stated' || e.occurredAtHours === null) return false
  return e.occurredAtEarliest === e.occurredAtLatest
}
function minutesApart(a: Event, b: Event) {
  if (!exact(a) || !exact(b)) return 0
  return Math.round((b.occurredAtHours! - a.occurredAtHours!) * 60)
}
function duration(minutes: number, fr: boolean) {
  if (minutes <= 0) return ''
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  const label = [hours ? hours + ' h' : '', rest ? rest + ' min' : ''].filter(Boolean).join(' ')
  return label + (fr ? ' plus tard' : ' later')
}
function afterRange(a: Event, b: Event, fr: boolean) {
  const range = daysOf(a)
  const end = sceneDay(b)
  if (!range || !end || end - range[1] < 2) return ''
  const delta = [end - range[1], end - range[0]].join(fr ? ' à ' : '–')
  return delta + (fr ? ' jours plus tard' : ' days later')
}

function daysLater(n: number, fr: boolean) {
  if (fr) return n === 1 ? ' jour plus tard' : ' jours plus tard'
  return n === 1 ? ' day later' : ' days later'
}

export function elapsed(a: Event, b: Event, locale: Locale) {
  const day = sceneDay(a)
  const next = sceneDay(b)
  const fr = locale === 'fr'
  if (day === null || next === null) return afterRange(a, b, fr)
  if (day === next) return duration(minutesApart(a, b), fr)
  if (next < day) return ''
  const approximate = [a, b].some((e) => e.occurredAtLabel?.startsWith('≈'))
  if (approximate) return '≈ ' + (next - day) + daysLater(next - day, fr)
  if (next - day === 1) return fr ? 'Le lendemain' : 'Next day'
  return next - day + (fr ? ' jours plus tard' : ' days later')
}

export function intervals(items: Scene[], order: Order, locale: Locale) {
  const gaps = new Map<string, string>()
  if (order !== 'chronological') return gaps
  items.forEach(({ event }, index) => {
    const previous = items[index - 1]?.event
    if (!previous) return
    const label = elapsed(previous, event, locale)
    if (label) gaps.set(event.id, label)
  })
  return gaps
}

// In story order the narrative can run backwards. Reintroduce the date on
// the clock at each change without implying that time elapsed between panels.
export function dayChanges(items: Scene[]) {
  const starts = new Set<string>()
  let last: number | null = null
  for (const { event } of items) {
    const day = sceneDay(event)
    if (day !== null && day !== last) starts.add(event.id)
    last = day
  }
  return starts
}
