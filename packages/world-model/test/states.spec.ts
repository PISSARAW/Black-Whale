import { describe, expect, it } from 'vitest'
import { buildWorldTimeline } from '../src/temporal.js'
import { statePolicies, statesAt, type StateEvidence, type StateKind } from '../src/states.js'

const events = [360, 361, 362, 363].map((chapter) => ({
  id: String(chapter),
  chapter,
  title: 'scene ' + chapter,
  sequence: 1,
}))

function at(target: number, limit = target) {
  return buildWorldTimeline(events, {
    targetEventId: String(target),
    revealedThroughChapter: limit,
  })
}

function sample(kind: StateKind, value: string | null = 'active', event = 360): StateEvidence {
  return {
    subjectId: 'body-1',
    kind,
    key: kind,
    value,
    eventId: String(event),
    sourceId: 'chapter-' + event,
    revealedAtChapter: event,
  }
}

describe('statesAt', () => {
  it('distinguishes instantaneous evidence from durable hypotheses across all fourteen kinds', () => {
    const kinds = Object.keys(statePolicies) as StateKind[]
    const rows = kinds.map((kind) => sample(kind))
    expect(rows).toHaveLength(14)
    expect(statesAt(at(360), rows).every((item) => item.status === 'CONFIRMED')).toBe(true)
    const later = statesAt(at(361), rows)
    expect(later.filter((item) => item.status === 'PERSISTING').map((item) => item.kind)).toEqual([
      'alliance',
      'authority',
      'identity',
      'knowledge',
      'mission',
    ])
    expect(later.filter((item) => item.status === 'HISTORICAL')).toHaveLength(9)
    expect(statesAt(at(361), [{ ...sample('identity'), key: 'mask' }])[0]?.status).toBe(
      'HISTORICAL',
    )
  })

  it('honours explicit intervals, their exclusive end, and no inferred resurrection of older values', () => {
    const rows = [
      sample('mission', 'first'),
      { ...sample('mission', 'second', 361), untilEventId: '363' },
    ]
    expect(statesAt(at(362, 363), rows)[0]).toMatchObject({ status: 'CONFIRMED', value: 'second' })
    expect(statesAt(at(363), rows)[0]).toMatchObject({ status: 'UNKNOWN', value: null })
    expect(statesAt(at(362), rows)[0]?.status).toBe('PERSISTING')
  })

  it('filters both disclosures and future observations before comparison, even in retrospect', () => {
    const raw = sample('health')
    const late = { ...raw, value: 'secret', sourceId: 'hidden', revealedAtChapter: 362 }
    expect(statesAt(at(361), [raw, late])).toEqual(statesAt(at(361), [raw]))
    expect(statesAt(at(361, 363), [sample('health', 'future', 363)])).toEqual([])
    expect(statesAt(at(361, 362), [raw, late])[0]).toMatchObject({
      status: 'CONFLICT',
      value: null,
      sourceIds: ['chapter-360', 'hidden'],
    })
    expect(statesAt(at(361, 362), [raw, late], new Set(['hidden']))).toEqual(
      statesAt(at(361), [raw]),
    )
  })

  it('rebuilds after rupture or revision, with separate subjects and keys', () => {
    const first = sample('knowledge', 'known')
    const rows = [
      { ...first, key: 'other' },
      { ...first, subjectId: 'body-2' },
      sample('knowledge', null, 361),
      first,
    ]
    const snapshot = statesAt(at(362), rows)
    expect(snapshot).toHaveLength(3)
    expect(snapshot.filter((item) => item.status === 'PERSISTING')).toHaveLength(2)
    expect(snapshot[0]).toMatchObject({ status: 'UNKNOWN', value: null })
    const revised = statesAt(at(362), [...rows, sample('knowledge', 'corrected', 362)])
    expect(revised[0]).toMatchObject({ status: 'CONFIRMED', value: 'corrected' })
  })

  it('retains a death until explicitly withdrawn, corrected or ended', () => {
    const dead = sample('life', 'dead')
    const alive = sample('life', 'alive', 362)
    expect(statesAt(at(361), [dead])[0]?.status).toBe('PERSISTING')
    expect(statesAt(at(362), [dead, alive])[0]?.status).toBe('CONFLICT')
    expect(statesAt(at(362), [dead, sample('life', null, 361), alive])[0]?.status).toBe('CONFIRMED')
    expect(statesAt(at(362), [{ ...dead, untilEventId: '362' }, alive])[0]?.status).toBe(
      'CONFIRMED',
    )
    expect(statesAt(at(363), [alive])[0]?.status).toBe('HISTORICAL')
  })

  it('normalizes sources before withdrawal and never certifies invalid boundaries', () => {
    const row = { ...sample('health', 'wounded', 361), sourceId: '  panel  ' }
    expect(statesAt(at(362), [row], new Set(['panel']))).toEqual([])
    expect(statesAt(at(362), [{ ...row, sourceId: '  ' }])).toEqual([])
    expect(statesAt(at(362), [{ ...row, untilEventId: 'missing' }])[0]).toMatchObject({
      status: 'HISTORICAL',
      sourceIds: ['panel'],
    })
    for (const untilEventId of ['360', '361']) {
      expect(statesAt(at(361), [{ ...row, untilEventId }])[0]?.status).toBe('UNKNOWN')
    }
  })

  it('does not silently replace a contradictory attested interval', () => {
    const rows = [{ ...sample('nen', 'on'), untilEventId: '363' }, sample('nen', 'off', 361)]
    expect(statesAt(at(362, 363), rows)[0]?.status).toBe('CONFLICT')
    expect(statesAt(at(362, 363), rows)).toEqual(statesAt(at(362, 363), [...rows].reverse()))
  })

  it('does not project voyage states onto flashbacks or the reverse', () => {
    const scenes = events.map((row) => ({ ...row, isFlashback: row.chapter === 361 }))
    const context = { targetEventId: '361', revealedThroughChapter: 362 }
    const before = buildWorldTimeline(scenes, context)
    const after = buildWorldTimeline(scenes, { ...context, targetEventId: '362' })
    expect(statesAt(before, [sample('mission')])).toEqual([])
    expect(statesAt(after, [sample('mission', 'old', 361)])).toEqual([])
  })
})

it('keeps a longer attested interval active when a conflicting shorter interval expires', () => {
  const rows = [
    { ...sample('nen', 'on'), untilEventId: '363' },
    { ...sample('nen', 'off', 361), untilEventId: '362' },
  ]
  expect(statesAt(at(361, 363), rows)[0]?.status).toBe('CONFLICT')
  expect(statesAt(at(362, 363), rows)[0]).toMatchObject({
    status: 'CONFIRMED',
    value: 'on',
    sourceIds: ['chapter-360'],
  })
})
