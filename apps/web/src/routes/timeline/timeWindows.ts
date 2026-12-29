import type { Locale } from '$lib/i18n'
import { sceneDay, type Scene } from './navigation'
import type { Mark } from './voyageScale'

type Event = Scene['event']
type Window = { start: number; end: number }

// The catalogue clock starts at noon of day 1. Never promote a bound to a timestamp.
export function timeWindow(event: Event): Window | undefined {
  const day = sceneDay(event)
  if (day === null || event.occurredAtHours !== null) return
  const { occurredAtEarliest: lower, occurredAtLatest: upper } = event
  const midnight = (day - 1) * 24 - 12
  const start = lower == null ? 0 : Math.max(0, Math.round((lower - midnight) * 60))
  const end = upper == null ? 1440 : Math.min(1440, Math.round((upper - midnight) * 60))
  if (end <= start || end - start === 1440) return
  return { start, end }
}

function format(minutes: number) {
  return (
    String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0')
  )
}

export function windowLabel(range: Window, locale: Locale) {
  const { start, end } = range
  if (start === 0) return (locale === 'fr' ? 'Avant ' : 'Before ') + format(end)
  if (end === 1440) return (locale === 'fr' ? 'Après ' : 'After ') + format(start)
  return format(start) + ' – ' + format(end)
}

export function windowsFor(marks: Mark[], locale: Locale) {
  const entries = new Map<string, Mark[]>()
  for (const mark of marks) {
    const range = timeWindow(mark.scene.event)
    if (!range) continue
    const key = windowLabel(range, locale)
    const group = entries.get(key) ?? []
    group.push(mark)
    entries.set(key, group)
  }
  return [...entries].map(([label, group]) => ({ label, group }))
}
