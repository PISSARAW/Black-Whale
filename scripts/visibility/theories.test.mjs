import test from 'node:test'
import assert from 'node:assert/strict'
import { latest, panel, site } from './catalog.mjs'
import { campaign } from './theories.mjs'
import { collect, report, plan } from './collect.mjs'
import { parseResponse } from './providers.mjs'

function fixture(url) {
  const locale = url.includes('/fr/') ? 'fr' : 'en'
  const base = url.replace('catalog.json', '')
  return {
    locale,
    chapter: latest,
    kind: 'fan-theories',
    creators: [
      {
        slug: 'creator-123',
        name: '沐易部落',
        platform: 'YouTube',
        url: base + 'creators/creator-123',
      },
    ],
    items: [
      {
        id: 'bw-132',
        title: locale === 'fr' ? 'Le futur' : 'The future',
        creator: 'creator-123',
        url: base + 'bw-132-future',
      },
    ],
  }
}
const local = async (url) => Response.json(fixture(url))
test('keeps the original budget and pairs both language editions', async () => {
  assert.equal(await campaign(undefined, local), panel)
  const items = await campaign('theories', local)
  assert.deepEqual(
    items.map((i) => i.locale),
    ['fr', 'en', 'fr', 'en'],
  )
  assert.equal((await campaign('all', local)).length, panel.length + 4)
  assert.match(items[0].query, /沐易部落/)
  assert.ok(items.every((item) => !item.prompt.includes(site)))
  assert.throws(() =>
    plan(
      { VISIBILITY_PROVIDERS: 'google', SERPAPI_KEY: 'fixture', VISIBILITY_MAX_REQUESTS: '3' },
      items,
    ),
  )
})
test('rejects incomplete or mismatched snapshots before collection', async () => {
  for (const patch of [
    { chapter: latest - 1 },
    { items: [] },
    { locale: 'en' },
    { creators: [{ slug: 'bad', url: 'https://example.org' }] },
  ]) {
    await assert.rejects(
      campaign('theories', async (url) => Response.json({ ...fixture(url), ...patch })),
    )
  }
  await assert.rejects(campaign('theories', async () => new Response('', { status: 404 })))
})
test('reports the requested page even when another Black Whale result ranks higher', async () => {
  const items = await campaign('theories', local)
  const target = items[2].target
  const state = await collect({
    items,
    env: { VISIBILITY_PROVIDERS: 'google', SERPAPI_KEY: 'fixture', VISIBILITY_MAX_REQUESTS: '4' },
    fetcher: async () =>
      Response.json({
        search_metadata: { status: 'Success' },
        organic_results: [
          { position: 1, link: site + '/' },
          { position: 6, link: target + '?utm_source=test' },
        ],
      }),
  })
  assert.deepEqual(
    state.rows.map((r) => r.rank),
    [null, null, 6, null],
  )
  assert.equal(report(state).groups.filter((g) => g.top10).length, 1)
  const answer = {
    status: 'completed',
    output: [
      { type: 'web_search_call', status: 'completed' },
      {
        type: 'message',
        role: 'assistant',
        status: 'completed',
        content: [
          {
            type: 'output_text',
            text: 'Theory',
            annotations: [site + '/', target + '#source'].map((url) => ({
              type: 'url_citation',
              url,
            })),
          },
        ],
      },
    ],
  }
  assert.equal(parseResponse('openai', answer, target).url, target + '#source')
  assert.equal(parseResponse('openai', answer, items[3].target).url, null)
})

test('Hunter Earth pairs map and guide prompts without changing the default panel', async () => {
  const items = await campaign('hunter-earth')
  assert.equal(new Set(items.map((item) => item.id)).size, 6)
  assert.deepEqual(
    items.map((item) => item.locale),
    ['fr', 'en', 'fr', 'en', 'fr', 'en'],
  )
  assert.deepEqual(
    items.map((item) => item.target),
    ['/fr/earth', '/earth', '/fr/earth', '/earth', '/fr/earth/guide', '/earth/guide'].map(
      (path) => site + path,
    ),
  )
  assert.equal(await campaign(), panel)
})
