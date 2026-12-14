import { describe, expect, it } from 'vitest'
import { loadReadingKnowledgeGraph } from './reading-knowledge'
import { readingWindow } from './reading'

const all = { actor: null, story: null }
const hideout = 'heil-ly-hideout-location'

describe('common reading knowledge graph', () => {
  it('only exposes observers and scenes through the cookie-capped reading chapter', async () => {
    const { chapter } = await readingWindow('parallel', '420', 369)
    const graph = await loadReadingKnowledgeGraph(chapter, 'fr', all)
    expect(graph.actors.map(({ id }) => id)).toEqual(['class-envoys', 'loberry'])
    expect(graph.facts).toHaveLength(2)
    expect(graph.facts.flatMap(({ edges }) => edges).map(({ chapter }) => chapter)).toEqual([
      369, 369,
    ])
    expect(graph.reader).toEqual([expect.objectContaining({ actor: null, chapter: 369 })])
    expect(JSON.stringify(graph)).not.toMatch(/borksen|mafia-war|lynch|myuhan|ch-411/i)
  })

  it('links separate deductions to one fact only when each source is visible', async () => {
    const early = await loadReadingKnowledgeGraph(400, 'en', all)
    const later = await loadReadingKnowledgeGraph(409, 'fr', all)
    expect(
      early.facts.find(({ id }) => id === hideout)?.edges.map(({ actor }) => actor.id),
    ).toEqual(['phantom-troupe'])
    expect(later.facts.find(({ id }) => id === hideout)?.edges).toEqual([
      expect.objectContaining({
        actor: { id: 'phantom-troupe', name: 'La Brigade fantôme' },
        chapter: 400,
        state: 'inferred',
        source: expect.objectContaining({
          kind: 'event',
          href: '/events/ch-400-the-phantom-troupe-confirms-the-hideout-is-on-tier-2',
        }),
      }),
      expect.objectContaining({
        actor: { id: 'borksen', name: 'Borksen' },
        chapter: 409,
        state: 'inferred',
        source: {
          kind: 'chapter',
          label: 'Borksen situe la planque des Heil-Ly',
          href: '/timeline?story=morena-borksen&chapter=409#chapter-409',
        },
      }),
    ])
  })

  it('filters by observer and storyline without attaching reader-only facts to a character', async () => {
    const onlyBorksen = await loadReadingKnowledgeGraph(410, 'fr', { ...all, actor: 'borksen' })
    expect(onlyBorksen.reader).toEqual([])
    expect(onlyBorksen.facts).toHaveLength(3)
    expect(
      onlyBorksen.facts.flatMap(({ edges }) => edges).every(({ actor }) => actor.id === 'borksen'),
    ).toBe(true)

    const mafia = await loadReadingKnowledgeGraph(410, 'fr', {
      actor: 'borksen',
      story: 'mafia-war',
    })
    expect(mafia.actor).toBeNull()
    expect(
      mafia.facts.flatMap(({ edges }) => edges).every(({ story }) => story === 'mafia-war'),
    ).toBe(true)
    expect(mafia.reader.map(({ chapter }) => chapter)).toEqual([393])
  })
})
