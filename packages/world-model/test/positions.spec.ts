import { describe, expect, it } from 'vitest'
import { positionAt, type PositionObservation } from '../src/positions.js'
import { buildWorldTimeline, type WorldTimeEvent } from '../src/temporal.js'

function scene(chapter: number, minutes?: number): WorldTimeEvent {
  return {
    id: String(chapter),
    chapter,
    sequence: 1,
    title: 'Scene ' + chapter,
    occurredAt: minutes == null ? undefined : { basis: 'stated', hours: minutes / 60 },
  }
}

function sighting(chapter: number): PositionObservation {
  return {
    eventId: String(chapter),
    locationId: 'room-b',
    kind: 'sighting',
    sourceId: 'panel-' + chapter,
    revealedAtChapter: chapter,
  }
}

const scenes = [scene(360, 0), scene(361), scene(362, 3), scene(363, 5)]
const context = { targetEventId: '362', revealedThroughChapter: 363 }
const timeline = buildWorldTimeline(scenes, context)
const first = sighting(360)
const last = sighting(363)

describe('positionAt', () => {
  it('uses the maximum elapsed voyage time, inclusive, and preserves both references', () => {
    expect(positionAt(timeline, [last, first])).toEqual({
      status: 'PROBABLE',
      method: 'interpolation',
      locationId: 'room-b',
      eventIds: ['360', '363'],
      sourceIds: ['panel-360', 'panel-363'],
    })
    expect(positionAt(timeline, [first, last], { maxGapHours: 2 / 60 }).status).toBe('LAST_KNOWN')
    expect(() => positionAt(timeline, [], { maxGapHours: Infinity })).toThrow(RangeError)
  })

  it('never counts a future chapter or a late correction as visible evidence', () => {
    const earlier = buildWorldTimeline(scenes, { ...context, revealedThroughChapter: 362 })
    const delayed = { ...sighting(362), locationId: 'secret', revealedAtChapter: 364 }
    const projected = positionAt(earlier, [first, last, delayed])
    expect(projected).toEqual(positionAt(earlier, [first]))
    expect(projected.status).toBe('POSSIBLE')
    expect(positionAt(timeline, [first, last, delayed])).toEqual(
      positionAt(timeline, [first, last]),
    )
  })

  it('keeps unbounded or wide intervals historical and never extrapolates backwards', () => {
    for (const events of [
      [scene(360, 0), scene(362)],
      [scene(360, 0), scene(362), scene(363, 60)],
    ]) {
      const reading = buildWorldTimeline(events, context)
      expect(positionAt(reading, [first, last]).status).toBe('LAST_KNOWN')
    }
    expect(positionAt(timeline, [last]).status).toBe('UNKNOWN')
  })

  it('keeps a derived place below a sighting and above a hint', () => {
    const direct = sighting(362)
    const derived = { ...direct, kind: 'deduction' as const, locationId: 'room-a' }
    const hint = { ...direct, kind: 'hint' as const }
    expect(positionAt(timeline, [hint, derived])).toMatchObject({
      status: 'PROBABLE',
      method: 'explicit',
      locationId: 'room-a',
    })
    expect(positionAt(timeline, [hint, derived, direct]).status).toBe('CONFIRMED')
    expect(positionAt(timeline, [derived, { ...derived, locationId: 'room-d' }]).status).toBe(
      'CONFLICT',
    )
  })
  it('does not extend a sighting that might occur after the target', () => {
    const moments = timeline.moments.map((m) =>
      m.eventId === first.eventId ? { ...m, time: { ...m.time!, latest: 24 } } : m,
    )
    expect(positionAt({ ...timeline, moments }, [first]).status).toBe('LAST_KNOWN')
  })
  it('prioritizes direct observations and does not promote a hint', () => {
    const direct = { ...sighting(362), locationId: 'room-c' }
    expect(positionAt(timeline, [first, direct, last])).toMatchObject({
      status: 'CONFIRMED',
      locationId: 'room-c',
      sourceIds: [direct.sourceId],
    })
    expect(positionAt(timeline, [{ ...direct, kind: 'hint' }]).status).toBe('POSSIBLE')
    expect(positionAt(timeline, [first, { ...last, kind: 'hint' }]).status).toBe('POSSIBLE')
  })

  it('interrupts persistence at a break and handles direct conflicting sightings', () => {
    const gap = { ...sighting(361), kind: 'break' as const, locationId: null }
    expect(positionAt(timeline, [first, gap, last]).status).toBe('UNKNOWN')
    const other = { ...sighting(362), locationId: 'room-c', sourceId: 'witness' }
    const conflict = positionAt(timeline, [sighting(362), other])
    expect(conflict).toMatchObject({ status: 'CONFLICT', locationId: null })
    expect(conflict.sourceIds.sort()).toEqual(['panel-362', 'witness'])
  })

  it('does not bridge a flashback or carry its observation onto the voyage clock', () => {
    const flashback = { ...scene(361), isFlashback: true }
    const reading = buildWorldTimeline([scenes[0]!, flashback, ...scenes.slice(2)], context)
    expect(positionAt(reading, [first, last]).status).toBe('UNKNOWN')
    expect(positionAt(reading, [sighting(361), last]).status).toBe('UNKNOWN')
  })
})
