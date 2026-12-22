import { afterEach, expect, it, vi } from 'vitest'
import * as context from '../theoryContext'
import * as scenes from '../worldScenes'
import * as positions from '../synchronizedPositions'
import { evaluateWorld, compareWorld } from './feasibility/audit'
import { theories } from './catalog'
import { replay, type Archive } from './history'
import { scanChapter } from './reviewQueue'
import { reassess } from './reassessment'
import type { AtomicDecision } from './atomicDecisions'

const journal = vi.hoisted(() => [] as AtomicDecision[])
vi.mock('./atomicDecisions', () => ({ decisions: journal }))
afterEach(() => {
  journal.length = 0
  vi.restoreAllMocks()
})

const id = 'bw-041-1-claim-lie'
function record(chapter: number, verdict: AtomicDecision['verdict']) {
  journal.push({
    id,
    chapter,
    eventId: 'test-' + chapter,
    verdict,
    reason: { fr: 'Motif ' + chapter, en: 'Reason ' + chapter },
  })
}
async function fixture() {
  const initial = await context.readerFactsAt(420)
  vi.spyOn(context, 'readerFactsAt').mockImplementation(async (chapter) => [
    ...initial,
    ...journal
      .filter((j) => j.chapter <= chapter)
      .map((j) => ({ ...initial[0], chapter: j.chapter, eventId: j.eventId })),
  ])
}
function report(archive: Archive, chapter: number) {
  return scanChapter(theories, { archive, chapter, scenes: [] })!.candidates.find(
    (t) => t.id === 'bw-041',
  )!
}
it('replays a sourced decision through a prerequisite and reverses it after withdrawal', async () => {
  await fixture()
  record(421, 'refuted')
  record(423, 'withdrawn')
  const archive = await replay(theories, [420, 421, 422, 423])
  const next = report(archive, 421)
  expect(next.atoms.find((a) => a.id === id)?.outcome).toMatchObject({
    before: 36,
    after: 0,
    fr: 'Motif 421',
  })
  expect(next.atoms.find((a) => a.id.endsWith('-change'))?.outcome).toMatchObject({
    before: 36,
    after: 0,
  })
  expect(next.outcome).toMatchObject({ before: 48, after: 30, state: 'changed' })
  expect(JSON.stringify(next)).not.toContain('Motif 423')
  expect(report(archive, 422)).toBeUndefined()
  expect(report(archive, 423).outcome).toMatchObject({ before: 30, after: 48 })
  expect(report(archive, 420).outcome?.after).toBe(48)
  expect(await replay(theories, [420, 421, 422, 423])).toEqual(archive)
})
it('uses a confirmation once and falls back on conflicting decisions', async () => {
  await fixture()
  record(421, 'confirmed')
  record(422, 'refuted')
  const archive = await replay(theories, [420, 421, 422])
  expect(report(archive, 421).atoms.find((a) => a.id === id)?.outcome?.after).toBe(100)
  expect(report(archive, 422).atoms.find((a) => a.id === id)?.outcome).toMatchObject({
    before: 100,
    after: 36,
  })
})
it('rejects unsourced decisions during the build', async () => {
  const facts = await context.readerFactsAt(420)
  vi.spyOn(context, 'readerFactsAt').mockResolvedValue(facts)
  record(421, 'confirmed')
  await expect(replay(theories, [420, 421])).rejects.toThrow(/Missing atomic evidence/)
})
it('keeps lexical matches stable, handles missing data and separates revisions', async () => {
  await fixture()
  const archive = await replay(theories, [420, 421])
  const scene = {
    actors: ['shedule'],
    text: 'Shedule explains terminology',
    key: 'test',
    title: 'Test',
    href: '/test',
  }
  const queue = scanChapter(theories, { archive, chapter: 421, scenes: [scene, scene] })!
  const item = queue.candidates.find((t) => t.id === 'bw-001')!
  expect(item.outcome).toMatchObject({ state: 'stable', needsReview: true })
  expect(item.atoms).toHaveLength(2)
  expect(item.atoms.every((a) => a.outcome?.before === a.outcome?.after)).toBe(true)
  const point = archive.series[item.id][0]
  expect(
    reassess([point, { ...point, chapter: 421, version: 2 }], 421, { signals: [] }),
  ).toMatchObject({ before: null, state: 'initial' })
  expect(reassess([], 421, { signals: [] })).toMatchObject({
    before: null,
    after: null,
    state: 'unrated',
  })
})
it('scores exact sourced room access once, without inferring a duel from presence', async () => {
  await fixture()
  const source = scenes.sourceData
  vi.spyOn(scenes, 'sourceData').mockImplementation(async (scope, people) => {
    const data = await source(scope, people)
    const events = [421, 422]
      .filter((ch) => ch <= scope.chapter)
      .map((ch) => ({
        ...data.events.at(-1)!,
        id: 'room-' + ch,
        title: 'Chrollo dies in test ' + ch,
        chapter: ch,
        sequence: 1,
        sources: ch === 421 ? [] : [{ chapterId: 'ch-422' }],
      }))
    return { ...data, events: [...data.events, ...events] }
  })
  const sync = positions.synchronizedPositions
  vi.spyOn(positions, 'synchronizedPositions').mockImplementation((data, base) => {
    const result = sync(data, base)
    for (const m of base.moments.filter((m) => m.eventId.startsWith('room-'))) {
      result.timeline.moments = [...result.timeline.moments, m]
      for (const person of ['chrollo-lucilfer', 'prince-tserriednich', 'dogman', 'kurapika']) {
        const rows = result.index.get(person) ?? []
        result.index.set(person, [
          ...rows,
          {
            eventId: m.eventId,
            sourceId: m.eventId,
            locationId: scenes.royalRoom('1004'),
            kind: 'sighting',
            revealedAtChapter: m.chapter,
          },
        ])
      }
    }
    return result
  })
  const archive = await replay(theories, [420, 421, 422, 423])
  const previous = await evaluateWorld(theories, archive, 421)
  const checks = compareWorld(await evaluateWorld(theories, archive, 422), previous)
  expect(previous.every((r) => !r.observations.length)).toBe(true)
  expect(checks.get('bw-088-1-claim-need')).toMatchObject({ adjustment: 'encounter', impact: 4 })
  expect(checks.get('bw-103-1-claim-kill')).toMatchObject({ effect: 'watch', impact: 0 })
  const death = checks.get('bw-080-1-claim-death')!
  expect(death.observations.map((o) => o.key)).toEqual(['room-422'])
  expect(death).toMatchObject({ scope: 'test', kind: 'measurement', impact: 0 })
  const points = archive.series['bw-089']
  const access = 'bw-089-1-claim-access'
  const ratings = points.at(-1)!.assessment.credibility!.ratings
  expect(ratings[access]).toMatchObject({ score: 50, encounter: { eventId: 'room-422' } })
  expect(ratings['bw-089-1-claim-duel'].encounter).toBeUndefined()
  const queue = scanChapter(theories, { archive, chapter: 422, scenes: [] })!
  expect(
    queue.candidates.find((t) => t.id === 'bw-089')?.atoms.find((a) => a.id === access)?.outcome,
  ).toMatchObject({ state: 'changed', source: { href: '/events/room-422' } })
  expect(ratings[access].score).toBeLessThan(75)
  const dogman = queue.candidates.find((t) => t.id === 'bw-051')!
  expect(dogman.outcome).toMatchObject({ before: 49, after: 51 })
  expect(dogman.atoms.find((a) => a.id.endsWith('-delay'))?.outcome).toMatchObject({
    before: 38,
    after: 42,
  })
  expect(archive.series['bw-051'].at(-1)?.assessment.verdict).toBe('open')
  expect(reassess(points, 421, { signals: [], atom: access }).after).toBe(45)
  expect(reassess(points, 422, { signals: [], atom: access })).toMatchObject({
    before: 45,
    after: 50,
  })
  expect(reassess(points, 423, { signals: [], atom: access })).toMatchObject({
    before: 50,
    after: 50,
  })
})
