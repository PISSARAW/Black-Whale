import { expect, it } from 'vitest'
import { network } from './warNetwork'
import { networkOrigins } from './networkOrigins'
import { networkEvents } from './networkEvents'
import { readDataFile } from './data-files'
import {
  adjacent,
  changes,
  findActors,
  kinds,
  other,
  pathBetween,
  snapshot,
} from '$lib/war/network/model'
import { readableEvent } from '@black-whale/archive/server/eventReveals'

const scope = { locale: 'fr', chapter: 420, since: 340, actor: '', room: '', query: '' } as const
const at = (chapter: number) => network({ ...scope, chapter })

it('grounds every entry and both endpoints in the archive in both languages', async () => {
  const canon = await readDataFile<{ id: string; chapter: number }[]>('events/events.json')
  const sources = new Map(canon.map((e) => [e.id, e.chapter]))
  const fr = await network(scope)
  const en = await network({ ...scope, locale: 'en' })
  expect(fr.edges.map((e) => e.id)).toEqual(en.edges.map((e) => e.id))
  expect(fr.edges.length).toBeGreaterThan(60)
  expect(new Set(fr.edges.map((e) => e.id)).size).toBe(fr.edges.length)
  for (const [event, a, b] of [...networkOrigins, ...networkEvents]) {
    expect(
      fr.edges.some((e) => e.a === a && e.b === b && e.event === event),
      event,
    ).toBe(true)
  }
  for (const edge of [...fr.edges, ...en.edges]) {
    expect(sources.get(edge.event)).toBeLessThanOrEqual(edge.chapter)
    expect(readableEvent(edge.event, edge.chapter)).toBe(true)
    expect(edge.evidence.length).toBeGreaterThan(15)
    expect(edge.from && edge.to).toBeTruthy()
  }
})
it('uses the disclosure date for a flashback and only ends documented ties', async () => {
  const early = await at(404)
  expect(JSON.stringify(early)).not.toContain('ch-393-bonolenov-kills-lynch')
  const late = await at(405)
  expect(adjacent(snapshot(late.edges, 404), 'lynch-fullbokko')).toHaveLength(2)
  expect(adjacent(snapshot(late.edges, 405), 'lynch-fullbokko')).toHaveLength(0)
  const diff = changes(late.edges, 403, [...kinds])
  expect(diff.filter((d) => d.state === 'end')).toHaveLength(3)
  expect(diff.find((d) => d.edge.a === 'prince-halkenburg')?.state).toBe('new')
  expect(changes(late.edges, 405, [...kinds])).toEqual([])
})
it('does not turn a revised assessment into a break, or resurrect an older state when filtering', async () => {
  const graph = await at(386)
  const delta = changes(graph.edges, 384, ['conflict'])
  expect(delta).toHaveLength(1)
  expect(delta[0]).toMatchObject({
    state: 'change',
    previous: { type: 'cooperation' },
    edge: { type: 'conflict' },
  })
  expect(
    adjacent(
      snapshot(graph.edges, 386).filter((e) => e.type === 'cooperation'),
      'theta',
    ),
  ).toHaveLength(0)
})
it('finds the shortest documented path, including faction steps, without inferring an alliance', async () => {
  const graph = await network(scope)
  const links = snapshot(graph.edges, 420)
  const path = pathBetween(links, 'kurapika', 'borksen')
  expect(path.reduce((id, e) => other(e, id), 'kurapika')).toBe('borksen')
  expect(path.map((e) => e.type)).toContain('conflict')
  expect(
    pathBetween(
      links.filter((e) => e.type === 'alliance'),
      'kurapika',
      'borksen',
    ),
  ).toEqual([])
  expect(pathBetween(links, 'kurapika', 'prince-woble')).toHaveLength(1)
  expect(findActors(graph.actors, 'heilly', links)[0]?.id).toBe('mafia-heilly')
  expect(findActors(graph.actors, 'Senritsu', links)[0]?.id).toBe('melody')
})
it('resolves old name links and never leaks identities or entries across the reader boundary', async () => {
  const early = await network({ ...scope, chapter: 370, actor: 'Woble Hui Guo Rou' })
  expect(early.focus).toBe('prince-woble')
  expect(JSON.stringify(early)).not.toMatch(
    /borksen|mafia-heilly|morena-prudo|oito-nephew-fake-woble/i,
  )
  expect((await at(0)).actors).toEqual([])
  expect((await at(411)).actors.some((a) => a.id === 'oito-nephew-fake-woble')).toBe(false)
})
