import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildWorldTimeline, worldCacheKey, type WorldTimeEvent } from '../src/temporal.js'

const context = { targetEventId: 'target', revealedThroughChapter: 370 }
const start: WorldTimeEvent = {
  id: 'start',
  title: 'Start',
  chapter: 369,
  sequence: 1,
  occurredAt: { basis: 'stated', hours: 10 },
}
const target = { id: 'target', title: 'Target', chapter: 370, sequence: 1 }
const end: WorldTimeEvent = {
  id: 'end',
  title: 'End',
  chapter: 371,
  sequence: 1,
  occurredAt: { basis: 'stated', hours: 11 },
}

describe('reader-bounded voyage clock', () => {
  it('recomputes bounds before projecting a scene, without exposing future rows or fields', () => {
    const row = { ...target, occurredAtLatest: 11, summary: 'secret' }
    const early = buildWorldTimeline([end, row, start], context)
    expect(early).toEqual(buildWorldTimeline([start, target], context))
    expect(early.target.time).toEqual({ basis: 'bracketed', earliest: 10, latest: null })
    const later = buildWorldTimeline([end, row, start], { ...context, revealedThroughChapter: 371 })
    expect(later.target.time?.latest).toBe(11)
  })

  it('keeps a late time revelation hidden even if the scene itself is visible', () => {
    const dated = { ...target, occurredAt: end.occurredAt, timeRevealedAtChapter: 372 }
    expect(buildWorldTimeline([dated], context)).toEqual(buildWorldTimeline([target], context))
  })

  it('inserts a later flashback only when revealed and keeps it off the clock', () => {
    const past = { ...end, isFlashback: true, occursAfterTitle: start.title }
    const rows = [start, target, past]
    expect(buildWorldTimeline(rows, context).moments).toHaveLength(2)
    const { moments } = buildWorldTimeline(rows, { ...context, revealedThroughChapter: 371 })
    expect(moments.map((moment) => moment.eventId)).toEqual(['start', 'end', 'target'])
    expect(moments[1]?.time).toBeUndefined()
    expect(moments[2]?.time?.earliest).toBe(10)
  })

  it('preserves simultaneous observations and rejects incompatible bounds', () => {
    const rows = [start, target, { ...end, occurredAt: start.occurredAt }]
    const later = { ...context, revealedThroughChapter: 371 }
    expect(buildWorldTimeline(rows, later).target.time).toMatchObject({ earliest: 10, latest: 10 })
    const reversed = [{ ...start, occurredAt: end.occurredAt }, target, rows[2]!]
    expect(() => buildWorldTimeline(reversed, later)).toThrow('Inconsistent')
  })

  it('does not distinguish hidden targets from missing targets', () => {
    for (const targetEventId of ['end', 'missing']) {
      expect(() => buildWorldTimeline([end], { ...context, targetEventId })).toThrow(
        'Target unavailable',
      )
    }
  })

  it('isolates cached projections by target and reading limit', () => {
    const key = worldCacheKey(context)
    expect(worldCacheKey({ ...context, revealedThroughChapter: 371 })).not.toBe(key)
    expect(worldCacheKey({ ...context, targetEventId: 'start' })).not.toBe(key)
    expect(() => worldCacheKey({ ...context, revealedThroughChapter: Infinity })).toThrow()
  })

  it('matches a physically truncated log for every reading limit aboard the ship', () => {
    const file = new URL('../../../data/events/events.json', import.meta.url)
    const events: WorldTimeEvent[] = JSON.parse(readFileSync(file, 'utf8'))
    const last = Math.max(...events.map((event) => event.chapter))
    for (let limit = 359; limit <= last; limit++) {
      const visible = events.filter((event) => event.chapter <= limit)
      const point = { targetEventId: visible.at(-1)!.id, revealedThroughChapter: limit }
      expect(buildWorldTimeline(events, point)).toEqual(buildWorldTimeline(visible, point))
    }
  })
})
