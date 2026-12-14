import { expect, it } from 'vitest'
import { worldCoverage } from './worldCoverage'
import { readDataFile } from './data-files'
import { worldScenes } from './worldScenes'
import { type SceneChapter } from './worldObservations'
import { type WorldTimeEvent } from '@black-whale/world-model'
import { stateSnapshot } from './stateProjection'

it('reports visible character coverage with paired trials', async () => {
  const report = await worldCoverage(420)
  if (!report) throw new Error('Missing voyage coverage')
  expect(report.byKind).toHaveLength(14)
  expect(report.byKind.every((row) => row.people > 0 && row.people <= report.covered)).toBe(true)
  expect(report.covered).toBeLessThanOrEqual(report.people)
  expect(report.observed).toBeGreaterThanOrEqual(125)
  expect(report.sightings).toBeGreaterThanOrEqual(302)
  expect(report.conflicts).toBe(0)
  const { samples, prospective, retrospective } = report.benchmark
  expect(samples).toBeGreaterThanOrEqual(289)
  for (const score of [prospective, retrospective]) {
    expect(score.correct + score.wrong + score.unknown).toBe(samples)
    expect(score.probableCorrect).toBeLessThanOrEqual(score.probable)
  }
  expect(prospective.probable).toBe(0)
  expect(retrospective.probable).toBeGreaterThan(0)
})
it('does not reuse a later reader’s data and does not expose individual cases', async () => {
  const later = await worldCoverage(420)
  const early = await worldCoverage(369)
  expect(early!.benchmark.samples).toBeLessThan(later!.benchmark.samples)
  expect(early!.byKind.find((r) => r.kind === 'alliance')?.people).toBe(0)
  expect(JSON.stringify(early)).not.toMatch(/ch-\d+|borksen|tier-/)
  expect(await worldCoverage(358)).toBeNull()
  expect(await worldCoverage(0)).toBeNull()
})
it('checks all explicit scene links against an event, chapter, location and subjects', async () => {
  const chapters = await readDataFile<SceneChapter[]>('chapters/chapters.json')
  const events =
    await readDataFile<(WorldTimeEvent & { sources: { chapterId: string }[] })[]>(
      'events/events.json',
    )
  const ids = async (name: string) =>
    new Set((await readDataFile<{ id: string }[]>(name + '/' + name + '.json')).map((x) => x.id))
  const people = await ids('characters')
  const places = await ids('locations')
  const linked = new Set<string>()
  for (const chapter of chapters)
    for (const scene of chapter.timeline ?? []) {
      if (!scene.worldEventId) continue
      expect(linked.has(scene.worldEventId)).toBe(false)
      linked.add(scene.worldEventId)
      const e = events.find((e) => e.id === scene.worldEventId)
      expect(e?.chapter).toBe(chapter.number)
      expect(e?.sources.some((s) => s.chapterId === 'ch-' + chapter.number)).toBe(true)
      expect(places.has(scene.locationId!), scene.locationId).toBe(true)
      for (const id of scene.charactersInvolved ?? []) expect(people.has(id), id).toBe(true)
    }
  expect(linked.size).toBeGreaterThanOrEqual(51)
})
it('keeps a remote listener, a room and its corridor distinct', async () => {
  const at = await worldScenes({ chapter: 364, since: 364, locale: 'fr' }, [
    'vincent',
    'prince-benjamin',
  ])
  const hearing = at.find((pair) => pair[0].sequence === 2)!
  expect(hearing[0].position.status).not.toBe('CONFIRMED')
  expect(hearing[1].position.locationId).toMatch(/room-1001$/)
  const guards = await worldScenes({ chapter: 414, since: 414, locale: 'en' }, ['yushohi'])
  expect(guards[0][0].position.locationId).toMatch(/corridor-outside-room-1009$/)
})
it('distinguishes exposure from infection and a plan from a delivered message', async () => {
  const exposed = await stateSnapshot({ chapter: 417, slugs: ['prince-tyson'] })
  expect(exposed.find((r) => r.kind === 'health')?.text).toContain('infection unconfirmed')
  const letter = await stateSnapshot({ chapter: 415, slugs: ['queen-oito'] })
  expect(letter.find((r) => r.kind === 'intention')?.text).toContain('Prepares a letter')
  expect(letter.some((r) => r.kind === 'communication')).toBe(false)
})
