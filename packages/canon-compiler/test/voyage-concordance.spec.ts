import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { bracket, curatedChronology, hasVoyageTime } from '@black-whale/domain'
import { loadCatalogue } from '../src/catalogue.js'

interface Scene {
  id: string
  ref: string
  chapter: number
  day: number | null
  lo: number
  hi: number
  event?: string
}
function read<T>(path: string): T {
  return JSON.parse(readFileSync(new URL('../../../' + path, import.meta.url), 'utf8'))
}

const server = 'apps/web/src/lib/server/'
const clock = read<Scene[]>(server + 'positionClock.json')
const links = read<Record<string, { scene: string }[]>>(server + 'positionScenes.json')
const scenes = read<[string, { ref: string; raw?: string }][]>('scripts/chronologie/scenes.json')
const { chapters, events } = loadCatalogue()
function voyageBounds(limit: number) {
  const ordered = curatedChronology(events.filter((e) => e.chapter <= limit))
  const times = bracket(ordered.map((e) => ({ ...e, onVoyage: hasVoyageTime(e) })))
  return new Map(ordered.map((e, i) => [e.id, times[i]]))
}

describe('voyage clock and chapter concordance', () => {
  it('covers each chapter scene once, including undated scenes, and preserves its links', () => {
    const source = new Map(scenes)
    const feed = new Map(clock.map((s) => [s.id, s]))
    const expected = chapters
      .filter((c) => c.number >= 359)
      .flatMap((c) =>
        c.timeline.map((scene, i) => {
          const id = c.number + '.' + i
          const ref = scene.eventId ?? scene.event
          expect(source.get(id)?.ref, id).toBe(ref)
          expect(source.get(id)?.raw, id).toBe(scene.storyDate)
          expect(feed.get(id)?.ref, id).toBe(ref)
          const matches = Object.entries(links).filter(
            ([key, rows]) =>
              key.startsWith('ch-' + c.number + '-') &&
              rows.some((r) => r.scene === ref || r.scene === scene.event),
          )
          expect(matches.length, id).toBeLessThanOrEqual(1)
          expect(feed.get(id)?.event, id).toBe(matches[0]?.[0])
          return id
        }),
      )
    expect(clock.map((s) => s.id).sort()).toEqual(expected.sort())
    expect(scenes.map(([id]) => id).sort()).toEqual(expected)
  })

  it('keeps the call undated and separates the advance order from the broadcast', () => {
    const feed = new Map(clock.map((s) => [s.id, s]))
    expect(feed.get('403.1')?.day).toBeNull()
    expect(feed.get('415.9')!.hi).toBeLessThan(feed.get('413.5')!.lo)
    expect(feed.get('384.0')).toMatchObject({ day: 7, lo: 81000, hi: 81000 })
    expect(feed.get('404.2')).toMatchObject({ day: 12 })
    expect(feed.get('404.2')).not.toHaveProperty('alternative')
  })

  const limits = chapters.filter((c) => c.number >= 359).map((c) => c.number)
  it.each(limits)('intersects linked reference windows through chapter %i', (limit) => {
    const bounds = voyageBounds(limit)
    for (const scene of clock) {
      if (!scene.event || scene.chapter > limit) continue
      const label = scene.id + ' → ' + scene.event
      expect(bounds.has(scene.event), label).toBe(true)
      if (scene.day === null) {
        expect(scene.id, label).toBe('403.1')
        continue
      }
      const time = bounds.get(scene.event)!
      expect(time, label).toBeDefined()
      // The voyage starts at noon on day one. Scene clocks count from midnight.
      const offset = (scene.day - 1) * 86400 - 43200
      const start = Math.max(offset + scene.lo, Math.round(time.earliest * 3600))
      const end = Math.min(offset + scene.hi, Math.round((time.latest ?? Infinity) * 3600))
      expect(start, label).toBeLessThanOrEqual(end)
    }
  })
})
