import { describe, it, expect } from 'vitest'
import { GET } from '../../../routes/theories/graph.jsonld/+server'
import { GET as index } from '../../../routes/theories/sources.md/+server'
import { SITE_URL } from '../../seo/config'
import { publications } from './publications'
import { theoryReferences } from './connections'
import { mysteriesAt } from './mysteries'

type Ref = { '@id': string }
type Entity = Ref & {
  '@type': string
  name: string
  url: string
  identifier?: string
  author: Ref
  datePublished: string
  hasPart: Ref[]
  about: Ref[]
  mentions: Ref[]
  citation: Ref[]
  subjectOf?: Ref
}

function request(prefix: string, chapter = 420, limit?: string) {
  return {
    url: new URL(prefix + '/theories/graph.jsonld?chapter=' + chapter, SITE_URL),
    cookies: { get: () => limit },
  } as unknown as Parameters<typeof GET>[0]
}
async function graph(event: Parameters<typeof GET>[0]) {
  const response = await GET(event)
  expect(response.headers.get('content-type')).toContain('application/ld+json')
  expect(response.headers.get('cache-control')).toContain('no-store')
  expect(response.headers.get('vary')).toBe('Cookie')
  const body = await response.json()
  expect(body['@context']).toBe('https://schema.org')
  const nodes = body['@graph'] as Entity[]
  const byId = new Map(nodes.map((node) => [node['@id'], node]))
  expect(byId.size).toBe(nodes.length)
  for (const node of nodes) {
    expect(node.name?.trim()).toBeTruthy()
    for (const edge of [
      node.author,
      node.about,
      node.mentions,
      node.citation,
      node.hasPart,
      node.subjectOf,
    ].flat()) {
      if (edge) expect(byId.has(edge['@id']), edge['@id']).toBe(true)
    }
  }
  return { nodes, byId }
}

describe('Theory knowledge graph', () => {
  it.each(['', '/fr'])(
    'connects each creator, publication and visible archive record in %s',
    async (prefix) => {
      const event = request(prefix)
      const data = await publications(event.url, event.cookies)
      expect(data.graph).toBe(SITE_URL + prefix + '/theories/graph.jsonld')
      expect(await (await index(event)).text()).toContain(data.graph)
      const { nodes, byId } = await graph(event)
      expect(nodes.filter((n) => n['@type'] === 'Article')).toHaveLength(data.items.length)
      expect(nodes.filter((n) => n['@type'] === 'CollectionPage')).toHaveLength(
        data.creators.length + mysteriesAt(420).length,
      )
      for (const item of data.items) {
        const article = byId.get(item.url)!
        const profile = data.creators.find((c) => c.slug === item.creator)!
        expect(article.name).toBe(item.title)
        expect(byId.get(profile.url)?.hasPart).toContainEqual({ '@id': item.url })
        const work = byId.get(article.citation[0]['@id'])!
        expect(work.url).toBe(item.sources[0].url)
        expect(work.author['@id']).toBe(profile.url + '#creator')
        expect(byId.get(work.author['@id'])?.name).toBe(profile.name)
        const refs = (await theoryReferences(item.id, data.chapter, data.locale))!
        const edges = [...article.about, ...article.mentions, ...article.citation].map(
          (r) => r['@id'],
        )
        for (const link of Object.values(refs).flat())
          expect(edges).toContain(SITE_URL + prefix + link.path)
      }
      expect(JSON.stringify(nodes)).not.toMatch(/"(score|delta|verdict|rankScore)":/)
    },
    20000,
  )

  it('keeps individual forum posts separate and joins repeated video credits', async () => {
    const { nodes, byId } = await graph(request(''))
    const source = (id: string) =>
      byId.get(nodes.find((n) => n.identifier === id)!.citation[0]['@id'])!
    const a = source('bw-062'),
      b = source('bw-051')
    expect(a.url).toBe(b.url)
    expect(a.author).not.toEqual(b.author)
    expect(a.datePublished).not.toBe(b.datePublished)
    const articles = nodes.filter((n) => n['@type'] === 'Article')
    const videos = nodes.filter(
      (n) => n['@type'] === 'CreativeWork' && n.url.includes('youtube.com'),
    )
    expect(
      videos.some((v) => articles.filter((n) => n.citation[0]['@id'] === v['@id']).length > 1),
    ).toBe(true)
  })

  it('isolates locales and gates delayed event disclosures and powers', async () => {
    const [fr, en, early, hidden] = await Promise.all([
      graph(request('/fr')),
      graph(request('')),
      graph(request('/fr', 420, '404')),
      graph(request('', 385)),
    ])
    const lynch = '/events/ch-392-lynch-exposes-the-false-hisoka'
    expect(en.byId.has(SITE_URL + lynch)).toBe(true)
    expect(JSON.stringify(early.nodes)).not.toContain(lynch)
    expect(JSON.stringify(hidden.nodes)).not.toContain('/abilities/silent-majority')
    for (const n of early.nodes)
      if (n['@id'].startsWith(SITE_URL)) expect(n['@id']).toMatch(/\/fr\/.*\?chapter=404(#.*)?$/)
    const scene = '/events/ch-369-silent-majority-possesses-loberry'
    expect(fr.byId.get(SITE_URL + '/fr' + scene)?.name).toBe(
      'Silent Majority prend possession de Loberry',
    )
    expect(en.byId.get(SITE_URL + scene)?.name).toContain('Silent Majority possesses')
    expect((await graph(request('', 369))).nodes).toEqual([])
    const invalid = request('')
    invalid.url.searchParams.set('chapter', 'bad')
    await expect(GET(invalid)).rejects.toMatchObject({ status: 400 })
  }, 20000)
})
