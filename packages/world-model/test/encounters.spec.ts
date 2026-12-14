import { describe, expect, it } from 'vitest'
import {
  assessAlibi,
  encounterAt,
  interventionWindow,
  type EncounterPosition,
} from '../src/encounters.js'

function point(locationId: string, atSeconds: number, source: string): EncounterPosition {
  return {
    exact: true,
    atSeconds,
    position: {
      locationId,
      sourceIds: [source],
      status: 'CONFIRMED',
      method: 'explicit',
      eventIds: [source],
    },
  }
}

const a = point('a', 100, 'panel-1')
const b = point('b', 100, 'panel-2')
const same = point('a', 100, 'panel-3')
const query = { before: a, after: point('c', 120, 'panel-4'), locationId: 'b', durationSeconds: 2 }
const links = [
  { from: 'a', to: 'b', sourceId: 'ab', minSeconds: 5, maxSeconds: 10 },
  { from: 'b', to: 'c', sourceId: 'bc', minSeconds: 3, maxSeconds: 8, bidirectional: false },
]

describe('physical co-presence', () => {
  it('distinguishes co-presence from interaction and does not upgrade a hypothesis', () => {
    expect(encounterAt(a, same)).toEqual({
      status: 'NECESSARY',
      interaction: 'UNKNOWN',
      sourceIds: ['panel-1', 'panel-3'],
    })
    expect(encounterAt(a, b).status).toBe('EXCLUDED')
    expect(encounterAt(a, { ...same, exact: false }).status).toBe('POSSIBLE')
    const inferred = { ...a, position: { ...a.position, status: 'PROBABLE' as const } }
    expect(encounterAt(inferred, same).status).toBe('POSSIBLE')
    expect(encounterAt(inferred, b).status).toBe('UNKNOWN')
  })

  it('never excludes on a vague place, mismatched time, historical position or missing source', () => {
    const ambiguous: EncounterPosition[] = [
      { ...a, exact: false },
      { ...a, atSeconds: 101 },
      { ...a, atSeconds: undefined },
      { ...a, position: { ...a.position, status: 'LAST_KNOWN' } },
      { ...a, position: { ...a.position, sourceIds: [] } },
    ]
    for (const other of ambiguous) {
      expect(encounterAt(other, b).status).toBe('UNKNOWN')
      expect(assessAlibi(b, other).status).toBe('UNKNOWN')
    }
    expect(encounterAt(ambiguous[2]!, ambiguous[2]!).status).toBe('UNKNOWN')
  })

  it('compares one atomic scene without a clock but keeps equally timed scenes distinct', () => {
    const scene = { ...a, atSeconds: undefined, eventId: 'target' }
    const witness = { ...same, atSeconds: undefined, eventId: 'target' }
    expect(encounterAt(scene, witness).status).toBe('NECESSARY')
    expect(assessAlibi(scene, witness).status).toBe('COMPATIBLE')
    expect(encounterAt({ ...a, eventId: 'earlier' }, { ...same, eventId: 'later' }).status).toBe(
      'UNKNOWN',
    )
    expect(encounterAt(scene, { ...witness, eventId: 'later' }).status).toBe('UNKNOWN')
  })

  it('compares a claim to independent evidence without implying guilt', () => {
    expect(assessAlibi(a, same).status).toBe('COMPATIBLE')
    expect(assessAlibi(a, b).status).toBe('CONTRADICTORY')
    expect(assessAlibi(a, { ...b, position: { ...b.position, status: 'POSSIBLE' } }).status).toBe(
      'UNKNOWN',
    )
  })
})

describe('interventionWindow', () => {
  it('reserves both travel legs and the intervention, allowing an exact fit', () => {
    expect(interventionWindow(links, query)).toEqual({
      status: 'FEASIBLE',
      earliestStart: 110,
      latestStart: 110,
      sourceIds: ['panel-1', 'panel-4', 'ab', 'bc'],
    })
    expect(interventionWindow(links, { ...query, durationSeconds: 0 }).latestStart).toBe(112)
  })

  it('does not use optimistic durations to certify a window or incomplete links to exclude', () => {
    const tight = { ...query, durationSeconds: 13 }
    expect(interventionWindow(links, tight).status).toBe('UNKNOWN')
    expect(interventionWindow(links, { ...tight, complete: true }).status).toBe('EXCLUDED')
    expect(interventionWindow(links, { ...query, durationSeconds: 3, complete: true }).status).toBe(
      'UNKNOWN',
    )
    const shortcut = { from: 'a', to: 'b', sourceId: 'unmeasured' }
    expect(interventionWindow([...links, shortcut], { ...tight, complete: true }).status).toBe(
      'UNKNOWN',
    )
  })

  it('honours directions, rejects invalid durations and requires reliable anchors', () => {
    const reverse = { ...query, before: point('c', 100, 'source'), complete: true }
    expect(interventionWindow(links, reverse).status).toBe('EXCLUDED')
    expect(interventionWindow(links, { ...query, before: { ...a, exact: false } }).status).toBe(
      'UNKNOWN',
    )
    expect(interventionWindow(links, { ...query, before: query.after, after: a }).status).toBe(
      'UNKNOWN',
    )
    expect(() => interventionWindow(links, { ...query, durationSeconds: -1 })).toThrow()
    expect(() => interventionWindow([{ ...links[0]!, minSeconds: 15 }], query)).toThrow()
  })
})
