import { it, expect } from 'vitest'
import { warView } from './warWindow'
import { warCases } from './warCases'
import { readDataFile } from './data-files'
import { council, movements } from './warPeople'
import { warViews } from '$lib/war/tabs'
import { load } from '../../routes/war/+page.server'

const all = { chapter: 420, since: 340, actor: '', query: '', room: '', locale: 'fr' } as const
it('uses the cookie as a hard maximum even at zero', async () => {
  for (const view of warViews) {
    const result = await load({
      url: new URL('https://example.test/fr/war?chapter=420&view=' + view),
      cookies: { get: () => '0' },
      setHeaders: () => {},
    } as unknown as Parameters<typeof load>[0])
    expect(result).toMatchObject({ chapter: 0 })
    expect(JSON.stringify(result)).not.toMatch(/morena|kurapika|halkenburg|benjamin|borksen/i)
  }
})
it('keeps royal succession distinct from the death of the original body', async () => {
  const councilAt = await council(406)
  expect(councilAt.map((p) => p.rank)).toEqual(Array.from({ length: 14 }, (_, i) => i + 1))
  expect(councilAt[8].status?.state).toBe('body')
  expect((await council(413))[8].status?.state).toBe('rights')
  expect((await council(367))[11].status).toBeNull()
  expect((await council(368))[11].status?.state).toBe('death')
})
it('filters movements by room, passenger and chapter', async () => {
  const data = await movements({ ...all, query: 'Kurapika 1014', since: 358, chapter: 360 })
  expect(data.hits.length).toBeGreaterThan(0)
  expect(
    data.hits.every(
      (hit) => hit.id === 'kurapika' && hit.place.includes('1014') && hit.chapter <= 360,
    ),
  ).toBe(true)
})
it('excludes reader disclosures and other observers from a viewpoint', async () => {
  const data = await warView('knowledge', { ...all, actor: 'borksen' })
  if (data.view !== 'knowledge') throw Error()
  expect(data.knowledge.reader).toEqual([])
  expect(data.knowledge.facts.length).toBeGreaterThan(0)
  expect(data.knowledge.facts.flatMap((f) => f.edges).every((e) => e.actor.id === 'borksen')).toBe(
    true,
  )
})
it('grounds every clue in an existing event and hides late resolutions', async () => {
  const events = await readDataFile<{ id: string; chapter: number }[]>('events/events.json')
  for (const clue of warCases(420, 'en').flatMap((c) => c.evidence)) {
    expect(events.some((e) => e.id === clue.id && e.chapter === clue.chapter)).toBe(true)
  }
  expect(warCases(406, 'en').find((c) => c.key === 'rights')?.resolved).toBe(false)
  expect(warCases(413, 'fr').find((c) => c.key === 'rights')?.resolved).toBe(true)
})
it('keeps relation history and catch-up within the selected window', async () => {
  const scope = { ...all, since: 407, chapter: 409 }
  const recap = await warView('recap', scope)
  const graph = await warView('network', scope)
  if (recap.view !== 'recap' || graph.view !== 'network') throw Error()
  expect(
    recap.stories.flatMap((s) => s.chapters).every((c) => c.number >= 407 && c.number <= 409),
  ).toBe(true)
  expect(graph.graph.edges.length).toBeGreaterThan(0)
  expect(graph.graph.edges.every((e) => e.chapter >= 407 && e.chapter <= 409)).toBe(true)
})
it('does not silently switch to the reader when the requested observer is unavailable', async () => {
  const data = await warView('knowledge', { ...all, chapter: 369, actor: 'borksen' })
  expect(data).toMatchObject({ knowledge: { facts: [], reader: [], unavailable: true } })
})
