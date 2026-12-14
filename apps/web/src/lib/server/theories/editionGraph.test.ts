import { describe, it, expect } from 'vitest'
import { GET } from '../../../routes/[edition=theoryEdition]/theories/graph.jsonld/+server'
import { GET as feed } from '../../../routes/[edition=theoryEdition]/theories/answers.json/+server'
import { GET as page } from '../../../routes/[edition=theoryEdition]/theories/[...path]/+server'
import { GET as full } from '../../../routes/theories/answers.json/+server'
import { SITE_URL } from '../../seo/config'
import { shortEditions } from '../../seo/theoryLanguages'
import { knowledgeGraph } from './knowledgeGraph'
import { publicationContext } from './publications'
import { editionContext, type editionFeed } from './editionAnswers'

type Ref = { '@id': string }
type Entity = Ref & {
  '@type': string
  name: string
  url: string
  inLanguage?: string
  identifier?: string
  encoding?: { contentUrl: string }
  author?: Ref
  about?: Ref | Ref[]
  citation?: Ref[]
  mentions?: Ref[]
  hasPart?: Ref[]
  subjectOf?: Ref
  datePublished?: string
  description?: { '@language': string }
}

function request(path: string, limit?: string) {
  const url = new URL(path, SITE_URL)
  return {
    url,
    params: { edition: url.pathname.split('/')[1] },
    cookies: { get: () => limit },
  } as unknown as Parameters<typeof GET>[0]
}
async function graph(path: string, limit?: string) {
  const response = await GET(request(path, limit))
  const data = await response.json()
  const nodes: Entity[] = data['@graph']
  const byId = new Map(nodes.map((node) => [node['@id'], node]))
  expect(data['@context']).toBe('https://schema.org')
  expect(byId.size).toBe(nodes.length)
  expect(JSON.stringify(nodes)).not.toMatch(/"(score|delta|verdict|rankScore)":/)
  for (const n of nodes) {
    for (const edge of [n.author, n.about, n.citation, n.hasPart, n.mentions, n.subjectOf].flat()) {
      if (edge && edge['@id']) expect(byId.has(edge['@id']), edge['@id']).toBe(true)
    }
  }
  return { response, nodes, byId }
}

describe('Graph discovery in short editions', () => {
  it.each(shortEditions)(
    'connects the $tag edition to real archive paths and dated sources',
    async ({ code, tag }) => {
      const prefix = '/' + code + '/theories/'
      const data: ReturnType<typeof editionFeed> = await (
        await feed(request(prefix + 'answers.json'))
      ).json()
      expect(data.graph).toBe(SITE_URL + prefix + 'graph.jsonld')
      const { response, nodes, byId } = await graph(data.graph)
      expect(response.headers.get('content-language')).toBe(tag)
      expect(response.headers.get('content-type')).toContain('application/ld+json')
      expect(response.headers.get('x-robots-tag')).toBe('noindex')
      expect(nodes.filter((n) => n['@type'] === 'Article')).toHaveLength(data.items.length)
      const profiles = new Map(data.creators.map((c) => [c.slug, c]))
      for (const row of data.items) {
        const article = byId.get(row.url)!
        expect(article.name).toBe(row.title)
        expect(article.identifier).toBe(row.id)
        expect(article.inLanguage).toBe(tag)
        expect(article.description?.['@language']).toBe('en')
        expect(article.encoding?.contentUrl).toBe(row.markdown)
        const profile = profiles.get(row.creator)!
        expect(byId.get(profile.url)?.hasPart).toContainEqual({ '@id': row.url })
        expect(byId.get(profile.url)?.encoding?.contentUrl).toBe(profile.markdown)
        const work = byId.get(article.citation![0]['@id'])!
        expect(work.author?.['@id']).toBe(profile.url + '#creator')
        expect(work.url).toBe(row.sources[0].url)
        expect(work.datePublished).toBe(row.sources[0].published)
      }
      for (const node of nodes) {
        if (node.url.startsWith(SITE_URL + prefix)) continue
        if (node.url.startsWith(SITE_URL + '/'))
          expect(new URL(node.url).pathname).toMatch(
            /^\/(characters|abilities|events|chapters|mysteries|voyage)\//,
          )
      }
      for (const url of [
        data.markdown,
        data.items[0].markdown,
        data.creators[0].markdown,
        data.items[0].url,
        data.creators[0].url,
      ]) {
        expect(await (await page(request(url))).text()).toContain(data.graph)
      }
    },
  )
  it('keeps strict reader limits on graph IDs, encodings and archive references', async () => {
    const { nodes, response } = await graph('/ar/theories/graph.jsonld?chapter=420', '404')
    expect(response.headers.get('cache-control')).toBe('private, no-store')
    expect(response.headers.get('vary')).toBe('Cookie')
    expect(nodes.length).toBeGreaterThan(0)
    for (const node of nodes) {
      for (const url of [node['@id'], node.url, node.encoding?.contentUrl]) {
        if (url?.startsWith(SITE_URL + '/')) expect(new URL(url).search).toBe('?chapter=404')
      }
    }
    expect(JSON.stringify(nodes)).not.toContain('ch-392-lynch-exposes-the-false-hisoka')
    expect((await graph('/ja/theories/graph.jsonld?chapter=369')).nodes).toEqual([])
  })
  it('omits untranslated revisions and references to them without borrowing another language', async () => {
    const event = request('/ja/theories/graph.jsonld')
    const reference = await publicationContext(event.url, event.cookies)
    const edition = editionContext('ja', '')
    const copy = { ...edition.copy, titles: { 'bw-001/1': edition.copy.titles['bw-001/1'] } }
    const result = await knowledgeGraph(reference, { ...edition, copy })
    const nodes = result['@graph']
    expect(nodes.filter((n) => n['@type'] === 'Article').map((n) => n.identifier)).toEqual([
      'bw-001',
    ])
    const ids = new Set(nodes.map((n) => n['@id']))
    for (const n of nodes.filter((n) => n['@type'] === 'CollectionPage')) {
      expect(n.hasPart).toHaveLength(1)
      for (const row of n.hasPart as Ref[]) expect(ids.has(row['@id'])).toBe(true)
    }
  })
  it('rejects invalid language and chapter requests', async () => {
    await expect(graph('/es/theories/graph.jsonld?chapter=no')).rejects.toMatchObject({
      status: 400,
    })
    await expect(graph('/xx/theories/graph.jsonld')).rejects.toMatchObject({ status: 404 })
  })
  it.each(['', '/fr'])('links the full %s feed to its graph', async (prefix) => {
    const body = await (await full(request(prefix + '/theories/answers.json', '404'))).json()
    expect(body.graph).toBe(SITE_URL + prefix + '/theories/graph.jsonld?chapter=404')
  })
})
