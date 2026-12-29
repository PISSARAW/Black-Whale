import { describe, it, expect } from 'vitest'
import { revisions } from './atlas/review'
import { explorer } from './explorer.server'
import { buildAtlas } from './atlas/index.server'
import { indexGraph, interpret } from './atlas/graph'
import { journey, resultRows, readPlan, writePlan } from './atlas/queries'
import { changes } from './chronology/changes'
import { reporting } from './hierarchy'

async function evidence(chapter: number, locale: 'fr' | 'en' = 'fr') {
  return indexGraph(await buildAtlas(await explorer({ locale, chapter }), locale))
}
describe('dated research', () => {
  it('distinguishes an explicit gap in knowledge from missing testimony in either language', async () => {
    for (const locale of ['fr', 'en'] as const) {
      const g = await evidence(410, locale)
      const ask = (q: string) => resultRows(g, interpret(g, q))
      const missing = ask(
        locale === 'fr' ? 'Que ne sait pas Borksen ?' : "What doesn't Borksen know?",
      )
      expect(missing.map((h) => h.edge.chapter)).toEqual([409])
      expect(ask('Que sait Borksen ?').map((h) => h.edge.status)).not.toContain('unaware')
      expect(ask("Qui n'est pas allié à Morena ?")).toEqual([])
    }
  })
  it('never promotes an indirect path to a named relationship', async () => {
    const g = await evidence(420)
    const ask = (q: string) => journey(g, interpret(g, q), false)
    expect(ask('Est-ce que Borksen est alliée à Morena ?')).toEqual([])
    expect(ask('Kurapika protège-t-il Woble ?')?.map((h) => h.node.id)).toEqual(['p:kurapika'])
    expect(resultRows(g, interpret(g, 'Qui a trahi Momoze ?')).map((h) => h.node.id)).toEqual([
      'p:tuffdy',
    ])
    expect(resultRows(g, interpret(g, 'Qui a trahi Morena ?'))).toEqual([])
  })
  it('filters both halves of a common-scene search and preserves intermediate stops in links', async () => {
    const g = await evidence(420)
    const rows = resultRows(
      g,
      interpret(g, 'Quelles scènes réunissent Kurapika et Bill entre les chapitres 380 et 401 ?'),
    )
    expect(rows.length).toBeGreaterThan(1)
    expect(
      rows.every(
        (h) =>
          h.node.kind === 'scene' &&
          h.also?.chapter === h.edge.chapter &&
          h.edge.chapter! >= 380 &&
          h.edge.chapter! <= 401,
      ),
    ).toBe(true)
    for (const word of ['via', 'sans']) {
      const query = interpret(g, 'Quel lien entre Kurapika et Morena ' + word + ' Bill ?')
      const url = new URLSearchParams()
      for (const [key, value] of Object.entries(writePlan(query))) if (value) url.set(key, value)
      const path = journey(g, readPlan(url, 'all'), false)
      expect(path?.at(-1)?.node.id).toBe('p:morena-prudo')
      expect(path?.some((h) => h.node.id === 'p:bill')).toBe(word === 'via')
    }
  })
  it('publishes corrections, question sources and relic sightings only when readable', async () => {
    const before = await evidence(404),
      after = await evidence(406)
    const review = (g: typeof before) =>
      resultRows(g, interpret(g, 'Quelles contradictions sur Hisoka ?'))
    expect(review(before)).toEqual([])
    expect(review(after).map((h) => h.edge.chapter)).toEqual([392, 405])
    expect(before.nodes.has('o:lotus-anchorite')).toBe(false)
    expect(after.links.get('o:lotus-anchorite')?.some((h) => h.node.id === 'l:tier-1')).toBe(true)
    const questions = [...before.nodes.values()].filter((n) => n.kind === 'question')
    expect(questions.length).toBeGreaterThan(10)
    expect(
      questions.every(
        (n) => n.chapter! <= 404 && before.links.get(n.id)?.every((h) => h.edge.chapter! <= 404),
      ),
    ).toBe(true)
    expect(interpret(before, questions[0].name).focus).toBe(questions[0].id)
  })
})
it('tracks overlapping assignments, secondary reports and changes without rewriting the earlier roster', async () => {
  const past = await explorer({ locale: 'fr', chapter: 409 })
  const now = await explorer({ locale: 'fr', chapter: 420 })
  const posts = now.factions
    .filter((f) => f.members.some((p) => p.id === 'kurapika'))
    .map((f) => f.id)
  expect(posts.sort()).toEqual(['prince-woble', 'zodiacs'])
  const home = now.factions.find((f) => f.id === 'prince-woble')!
  const bill = home.members.find((m) => m.id === 'bill')
  expect(reporting(home, bill).managers.map((p) => p.id)).toEqual(['kurapika', 'queen-oito'])
  const diff = changes(
    home,
    past.factions.find((f) => f.id === home.id),
  )
  expect(diff.map((d) => d.id)).toContain('oito-nephew-fake-woble')
  const target = (a: typeof now) => a.factions.find((f) => f.id === 'mafia-heilly')!
  expect(
    changes(target(now), target(past)).find((c) => c.id === 'borksen')?.current?.member.assigned,
  ).toBe(true)
  expect(target(past).members.some((m) => m.id === 'borksen')).toBe(false)
})

it('flags conflicting dated evidence without confusing a later alliance with an earlier conflict', () => {
  const node = { id: 'f:b', name: 'B', kind: 'group' as const }
  const link = (chapter: number, relation: string) => ({
    node,
    edge: { a: 'f:a', b: 'f:b', label: relation, chapter, relation, status: 'observed' as const },
  })
  expect(revisions([link(393, 'alliance'), link(394, 'conflict')])).toEqual([])
  expect(revisions([link(393, 'alliance'), link(393, 'conflict')])[0]).toHaveLength(2)
})
