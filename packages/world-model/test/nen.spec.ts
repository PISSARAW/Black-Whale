import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { nenTransitAt, nenTransits, type NenCatalogue } from '../src/nen.js'

function load(name: string) {
  return readFileSync(new URL(`../../../data/${name}/${name}.json`, import.meta.url), 'utf8')
}

const catalogue: NenCatalogue = {
  abilities: JSON.parse(load('abilities')),
  chapters: JSON.parse(load('chapters')),
}

const escape = {
  characterId: 'prince-fugetsu',
  eventId: 'day8-magical-worm-return',
  revealedThroughChapter: 383,
}

describe('scene-scoped Nen transit', () => {
  it('distinguishes launch, passage, and the later proxy without assuming that both twins cross', () => {
    for (const eventId of ['ch-383-kacho-and-fugetsu-attempt-to-escape', 'day8-lifeboat-launch']) {
      expect(nenTransitAt(catalogue, { ...escape, eventId })?.status).toBe('AVAILABLE')
    }
    expect(nenTransitAt(catalogue, escape)).toEqual({
      chapter: 383,
      eventId: escape.eventId,
      abilityId: 'magical-worm',
      kind: 'NEN_SPACE',
      status: 'TRAVERSED',
    })
    expect(nenTransitAt(catalogue, { ...escape, characterId: 'prince-kacho' })).toBeNull()
    expect(nenTransitAt(catalogue, { ...escape, eventId: 'day8-without-you-return' })).toBeNull()
  })

  it('revises only after the ability is visible and never changes earlier projections', () => {
    const eventId = 'ch-374-fugetsu-s-magical-worm-opens'
    const early = { ...escape, eventId, revealedThroughChapter: 378 }
    expect(nenTransitAt(catalogue, early)).toBeNull()
    expect(nenTransitAt(catalogue, { ...early, revealedThroughChapter: 379 })?.status).toBe(
      'TRAVERSED',
    )
    expect(nenTransitAt(catalogue, early)).toBeNull()
    expect(nenTransitAt(catalogue, { ...escape, revealedThroughChapter: 382 })).toBeNull()
    expect(nenTransitAt(catalogue, { ...escape, revealedThroughChapter: NaN })).toBeNull()
  })

  it('keeps the isolation of a room distinct from a journey', () => {
    const room = {
      characterId: 'prince-marayam',
      eventId: 'ch-375-marayam-s-room-is-isolated',
      revealedThroughChapter: 390,
    }
    expect(nenTransitAt(catalogue, room)?.status).toBe('ACTIVATED')
    expect(nenTransitAt(catalogue, { ...room, revealedThroughChapter: 389 })).toBeNull()
  })

  it('does not make the warehouse a reusable portal or identify an arrival room', () => {
    const luini = {
      characterId: 'luini',
      eventId: 'ch-379-luini-escapes-the-tier-5-warehouse',
      revealedThroughChapter: 392,
    }
    expect(nenTransitAt(catalogue, luini)).toEqual({
      kind: 'TELEPORTATION',
      chapter: 379,
      abilityId: 'luini-spatial-teleportation',
      status: 'TRAVERSED',
      eventId: luini.eventId,
    })
    expect(nenTransitAt(catalogue, { ...luini, characterId: 'phinks-magcub' })).toBeNull()
    expect(nenTransitAt(catalogue, { ...luini, eventId: 'day10-luini-cha-r-entry' })).toBeNull()
  })

  it('requires both the catalogue ability and the attested participant', () => {
    const scene = { eventId: escape.eventId, charactersInvolved: ['prince-kacho'] }
    const chapters = [{ number: 383, timeline: [scene] }]
    expect(nenTransitAt({ ...catalogue, chapters }, escape)).toBeNull()
    expect(nenTransitAt({ ...catalogue, abilities: [] }, escape)).toBeNull()
    expect(nenTransitAt({ ...catalogue, chapters: [] }, escape)).toBeNull()
  })
})

it('projects each reviewed transit once at the reader limit', () => {
  expect(nenTransits(catalogue, 378)).toEqual([])
  expect(nenTransits(catalogue, 379).map((t) => t.characterId)).toEqual(['prince-fugetsu', 'luini'])
  const visible = nenTransits(catalogue, 383)
  expect(visible.filter((t) => t.chapter === 383).map((t) => t.status)).toEqual([
    'AVAILABLE',
    'TRAVERSED',
  ])
  expect(visible.some((t) => t.characterId === 'prince-marayam')).toBe(false)
})

it('attributes Door to Voconte without moving the owner or treating all witnesses as travellers', () => {
  const transfers = (limit: number) =>
    nenTransits(catalogue, limit).filter((t) => t.abilityId === 'voconte-hideout-doors')
  expect(transfers(408)).toEqual([])
  expect(transfers(409).map((t) => [t.chapter, t.characterId])).toEqual([
    [394, 'tassi'],
    [398, 'hinrigh-biganduffno'],
    [398, 'nobunaga-hazama'],
    [399, 'nobunaga-hazama'],
    [399, 'hinrigh-biganduffno'],
  ])
  expect(transfers(420)).toEqual(transfers(409))
  const query = {
    eventId: 'day10-tassi-heilly-transfer',
    characterId: 'tassi',
    revealedThroughChapter: 420,
  }
  expect(nenTransitAt(catalogue, query)?.status).toBe('TRAVERSED')
  for (const characterId of ['maizan', 'bille', 'voconte', 'gipper'])
    expect(nenTransitAt(catalogue, { ...query, characterId })).toBeNull()
  expect(
    nenTransitAt(
      { ...catalogue, abilities: catalogue.abilities.filter((a) => a.ownerId !== 'voconte') },
      query,
    ),
  ).toBeNull()
})
