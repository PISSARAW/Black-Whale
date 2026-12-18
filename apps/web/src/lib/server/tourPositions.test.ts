import { shortLesson } from './classClock.fixture'
import { describe, it, expect } from 'vitest'
import type { WorldSnapshot } from '@black-whale/canon-engine'
import { tourPositions, modelPresences } from './tourPositions'
import { readerPositions } from './worldPositions'
import { positionHref, positionMode } from '$lib/tour/cast/positionMode'
import { inSlugSpace } from '$lib/tour/cast/worldState'
import { rosterFrom } from '$lib/tour/cast/roster'
import { distribute } from '$lib/tour/cast/distribution'
import { personExhibit } from '$lib/tour/cast/provenance'
import { theShip } from '$lib/tour/blueprint'
import type { WorldPositionRow } from '$lib/worldPositions'
import catalogue from '../../../../../data/characters/characters.json'
import type { RosterCharacter } from '$lib/tour/cast/roster'

const characters = ['furykov', 'loberry', 'belerainte'].map((slug) => ({ slug, id: 'id-' + slug }))
const world = {
  characters,
  bodies: characters.map((c) => ({
    id: 'body-' + c.slug,
    originalCharacterId: c.id,
    bodyType: 'ORIGINAL',
  })),
  appearances: [],
  occupancies: [],
  consciousnesses: [],
  presences: [],
} as unknown as WorldSnapshot
const locations = [
  { id: 'room', slug: 'tier-1-royal-residential-sector-room-1014', parentLocationId: null },
]
const selected = {
  id: 'event',
  sourceId: 'ch-369-silent-majority-possesses-loberry',
  title: '',
  chapterId: 'chapter',
  chapter: { number: 369 },
  sequence: 1,
}
const view = { selected, maxChapter: 369, mode: 'model' as const, locations }
const words = {
  language: 'fr' as const,
  badge: () => '',
  since: () => '',
  sinceUnknown: '',
  claim: '',
  approximateClaim: '',
  standingIn: () => '',
  standingAbout: (s: string) => s,
  role: (r: string) => r,
  drawnFrom: () => '',
}
describe('tour reconstruction', () => {
  it('keeps only direct evidence when the class spans 45 minutes', async () => {
    expect((await readerPositions(world, view)).map((r) => r.status)).toEqual([
      'LAST_KNOWN',
      'CONFIRMED',
      'LAST_KNOWN',
    ])
    expect((await tourPositions(world, view))?.map((p) => p.entityId)).toEqual(['body-loberry'])
  })
  it('matches the map for the first class and reaches the actual suite through the roster', async ({
    onTestFinished,
  }) => {
    const clock = shortLesson()
    onTestFinished(() => {
      clock.mockRestore()
    })
    const rows = await readerPositions(world, view)
    const presences = (await tourPositions(world, view))!
    expect(presences.map((p) => p.evidence?.status)).toEqual(rows.map((r) => r.status))
    expect(rows.map((r) => r.status)).toEqual(['PROBABLE', 'CONFIRMED', 'PROBABLE'])
    const { members } = rosterFrom({
      ...inSlugSpace(world),
      presences,
      locations,
      abilities: [],
      catalogue: catalogue as unknown as RosterCharacter[],
      chapterNumber: 369,
    })
    const posts = distribute(theShip(), members)
    expect(posts).toHaveLength(3)
    expect(posts.every((p) => p.tierId === 'interior-room-1014')).toBe(true)
    expect(JSON.stringify(members)).not.toContain('body-loberry')
    const cards = posts.map((p) => personExhibit(p, '1014', words))
    expect(cards.filter((c) => c.provenance === 'inferred')).toHaveLength(2)
    expect(cards.find((c) => c.badge === 'Confirmée')?.source).toBe('Ch. 369')
  })
  it('keeps only explicit sightings in confirmed mode', async () => {
    expect(
      (await tourPositions(world, { ...view, mode: 'confirmed' }))?.map((p) => p.entityId),
    ).toEqual(['body-loberry'])
  })
  it('keeps the original timeline by default', async () => {
    expect(await tourPositions(world, { ...view, mode: 'timeline' })).toBeUndefined()
  })
  it('uses the second anchor only once it is unlocked', async ({ onTestFinished }) => {
    const clock = shortLesson()
    onTestFinished(() => {
      clock.mockRestore()
    })
    const point = {
      ...view,
      selected: { ...selected, sourceId: 'ch-369-kurapika-asks-who-already-knows-nen' },
    }
    const evidence = async (maxChapter: number) =>
      (await tourPositions(world, { ...point, maxChapter }))?.find(
        (p) => p.entityId === 'body-loberry',
      )?.evidence
    expect(await evidence(368)).toBeUndefined()
    expect(await evidence(369)).toMatchObject({ status: 'POSSIBLE', chapters: [369] })
    expect(await evidence(370)).toMatchObject({ status: 'PROBABLE', chapters: [369, 370] })
  })
  it('excludes borrowed faces and cloned bodies', async ({ onTestFinished }) => {
    const clock = shortLesson()
    onTestFinished(() => {
      clock.mockRestore()
    })
    const masked = {
      ...world,
      bodies: [...world.bodies.slice(0, 2), { ...world.bodies[2], bodyType: 'CLONE' }],
      appearances: [{ entityId: 'body-loberry' }],
    } as WorldSnapshot
    expect((await tourPositions(masked, view))?.map((p) => p.entityId)).toEqual(['body-furykov'])
  })
  it('never promotes stale, conflicting or missing evidence to a presence', () => {
    const row: WorldPositionRow = {
      status: 'CONFIRMED',
      method: 'explicit',
      chapters: [369],
      locationId: 'room',
      bodyId: 'id',
    }
    const invalid: WorldPositionRow[] = [
      { ...row, status: 'UNKNOWN' },
      { ...row, status: 'CONFLICT' },
      { ...row, status: 'LAST_KNOWN' },
      { ...row, chapters: [370] },
      { ...row, locationId: 'secret' },
      { ...row, chapters: [] },
    ]
    expect(modelPresences(invalid, view)).toEqual([])
  })
  it('rejects flashbacks and unmapped places', async () => {
    expect(
      await tourPositions(world, { ...view, selected: { ...selected, isFlashback: true } }),
    ).toEqual([])
    expect(await tourPositions(world, { ...view, locations: [] })).toEqual([])
  })
  it('round-trips the event, mode, location and hash', () => {
    const url = new URL('https://example.org/fr/tour?eventId=abc&space=test&world=free#deck')
    const model = new URL(positionHref(url, 'model'), url)
    expect(positionMode(model)).toBe('model')
    expect(positionHref(model, 'timeline')).toBe(url.pathname + url.search + url.hash)
    for (const q of ['mangaView=panel', 'world=alternative', 'positions=invalid']) {
      expect(positionMode(new URL('https://example.org/tour?' + q + '&positions=model'))).toBe(
        'timeline',
      )
    }
  })
})
