import { describe, expect, it } from 'vitest'
import plan from '../../../data/ship/blueprint.json'
import { buildTopology, type ShipPlan } from '../src/topology'

const allowedLocationIds = new Set(plan.spaces.flatMap((s) => (s.locationId ? [s.locationId] : [])))
const room = 'tier-1-royal-residential-sector-room-1009'
const outside = 'tier-1-royal-residential-sector-corridor-outside-room-1009'
const approach = 'tier-1-royal-residential-approach-1009'
const scope = { allowedLocationIds }

describe('Black Whale topology', () => {
  it('distinguishes the outside, apartment shell and entrance at chapter 363', () => {
    const graph = buildTopology(plan, { ...scope, revealedThroughChapter: 363 })
    expect(graph.entryByLocation.get(outside)).toBe(approach)
    expect(graph.entryByLocation.get(room)).toBe(room)
    expect(graph.passages).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ from: approach, to: room }),
        expect.objectContaining({ from: room, to: room + '-entrance' }),
      ]),
    )
    expect(
      buildTopology(plan, { ...scope, revealedThroughChapter: 362 }).entryByLocation.has(room),
    ).toBe(false)
    expect(
      buildTopology(plan, { allowedLocationIds: new Set([room]) }).passages.some(
        (p) => p.from === approach,
      ),
    ).toBe(false)
  })

  it('covers declared doors and links without inventing timings or traversing view-only links', () => {
    const { passages, locationBySpace, entryByLocation } = buildTopology(plan, scope)
    expect(locationBySpace.size).toBeGreaterThanOrEqual(321)
    expect(entryByLocation.size).toBeGreaterThanOrEqual(61)
    expect(passages.length).toBeGreaterThanOrEqual(190)
    expect(new Set(passages.map((p) => p.sourceId)).size).toBe(passages.length)
    for (const passage of passages) {
      expect(passage.minSeconds).toBeUndefined()
      expect(passage.maxSeconds).toBeUndefined()
      expect(passage.sourceId).not.toContain('magical-worm')
    }
    expect(
      buildTopology(plan, { ...scope, revealedThroughChapter: 420 }).passages.length,
    ).toBeLessThan(passages.length)
  })
})

const space = (id: string) => ({ id, tierId: 'level', locationId: 'hall', source: 'Ch. 370' })
const doorways = [
  { a: 'left', b: 'centre' },
  { a: 'centre', b: 'right' },
]
const sample: ShipPlan = {
  spaces: ['left', 'centre', 'right'].map(space),
  doors: [],
  links: [],
  seals: [{ a: 'right', b: 'centre' }],
}
const hall = { allowedLocationIds: new Set(['hall']), doorways }

it('keeps an ambiguous location disconnected across a sealed wall', () => {
  const graph = buildTopology(sample, hall)
  expect(graph.entryByLocation.has('hall')).toBe(false)
  expect(graph.passages).toEqual([
    { from: 'left', to: 'centre', sourceId: 'blueprint:wall:centre|left' },
  ])
  expect(buildTopology(sample, { ...hall, revealedThroughChapter: 420 }).passages).toEqual([])
})

it('requires all chapters in a citation, even when both rooms are visible', () => {
  const cited = { ...sample, doors: [{ a: 'left', b: 'centre', reason: 'Ch. 370 and 419–420' }] }
  expect(buildTopology(cited, { ...hall, revealedThroughChapter: 419 }).passages).toEqual([])
  expect(buildTopology(cited, { ...hall, revealedThroughChapter: 420 }).passages).toHaveLength(1)
})

it('rejects special travel even when both endpoints are visible', () => {
  const link = { from: 'left', to: 'right', source: 'Ch. 370', kind: 'door' }
  const links = [
    { ...link, viewOnly: true },
    { ...link, retractable: true },
    { ...link, kind: 'nen' },
  ]
  expect(
    buildTopology({ ...sample, links }, { allowedLocationIds: hall.allowedLocationIds }).passages,
  ).toEqual([])
})
