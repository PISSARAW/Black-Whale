import test from 'node:test'
import assert from 'node:assert/strict'
import { collect, plan, report, markdown } from './collect.mjs'
import { panel, site } from './catalog.mjs'
import { parseResponse, requestFor } from './providers.mjs'

const env = {
  VISIBILITY_PROVIDERS: 'google,bing,openai,perplexity',
  VISIBILITY_MAX_REQUESTS: '2000',
  SERPAPI_KEY: 'fake-secret',
  OPENAI_API_KEY: 'fake-secret',
  PERPLEXITY_API_KEY: 'fake-secret',
}
const link = site + '/fr/chapters/410'
const elsewhere = 'https://example.com'
const serp = {
  search_metadata: { status: 'Success' },
  organic_results: [
    { link: elsewhere, position: 1 },
    { link, position: 3 },
  ],
}
function answer(text, annotations = []) {
  return {
    status: 'completed',
    output: [
      {
        type: 'message',
        role: 'assistant',
        status: 'completed',
        content: [{ type: 'output_text', text, annotations }],
      },
    ],
  }
}
const openai = answer('answer', [{ type: 'url_citation', url: link + '?utm_source=openai' }])
openai.output.push({ type: 'web_search_call', status: 'completed' })
const perplexity = answer('answer[1]')
perplexity.output.push({
  type: 'search_results',
  results: [
    { id: 1, url: elsewhere },
    { id: 2, url: link },
  ],
})

test('all 500 bilingual targets reach four providers and produce P6 scores', async () => {
  let calls = 0
  const fetcher = async (url) => {
    calls++
    const host = new URL(url).hostname
    return Response.json(
      host === 'serpapi.com' ? serp : host === 'api.openai.com' ? openai : perplexity,
    )
  }
  const state = await collect({ env, fetcher, items: panel.slice(0, 500) })
  const summary = report(state)
  assert.equal(calls, 2000)
  assert.equal(summary.observed, 2000)
  assert.equal(summary.failed, 0)
  assert.match(markdown(summary), /2000 of 2000 measured/)
  assert.match(markdown(summary), /Perplexity Agent fast · fr \| 250 \| — \| — \| 0/)
  assert.equal(
    summary.groups.reduce((n, g) => n + (g.pendingReview ?? 0), 0),
    500,
  )
  assert.equal(
    summary.groups.reduce((n, g) => n + (g.top10 ?? 0), 0),
    1000,
  )
  assert.equal(state.rows.find((r) => r.service.startsWith('OpenAI')).url, link)
  assert.ok(!JSON.stringify(state).includes('fake-secret'))
})
test('uses local markets and sends no expected answer URL', () => {
  const google = new URL(requestFor('google', panel[0], 'a').url)
  assert.equal(google.searchParams.get('q'), panel[0].query)
  assert.equal(google.searchParams.get('gl'), 'fr')
  assert.equal(new URL(requestFor('bing', panel[1], 'a').url).searchParams.get('mkt'), 'en-US')
  assert.ok(!requestFor('openai', panel[0], 'a').init.body.includes(site))
  assert.equal(plan({ ...env, VISIBILITY_SAMPLE: 'true' }).items.length, 2)
})
test('rejects missing secrets and insufficient budget before any request', async () => {
  let calls = 0
  for (const change of [
    { OPENAI_API_KEY: '' },
    { VISIBILITY_MAX_REQUESTS: '1999' },
    { VISIBILITY_PROVIDERS: 'bad' },
  ]) {
    await assert.rejects(
      collect({ env: { ...env, ...change }, items: panel.slice(0, 500), fetcher: () => calls++ }),
    )
  }
  assert.equal(calls, 0)
})
test('counts only referenced sources, never snippets or a URL in plain prose', () => {
  assert.equal(parseResponse('perplexity', perplexity).url, null)
  const data = structuredClone(perplexity)
  data.output[0].content[0].text = 'answer[1, 2][2]'
  assert.deepEqual(parseResponse('perplexity', data).citations, [link])
  const plain = answer(link)
  plain.output.push({ type: 'web_search_call', status: 'completed' })
  assert.equal(parseResponse('openai', plain).url, null)
  assert.throws(() => parseResponse('openai', answer(link)))
  assert.throws(() => parseResponse('google', { ...serp, organic_results: [] }))
  assert.throws(() => parseResponse('bing', { ...serp, error: 'bad key' }))
})
test('isolates throttling and redacts transport errors while retaining valid negatives', async () => {
  const state = await collect({
    items: panel.slice(0, 4),
    env: { ...env, VISIBILITY_PROVIDERS: 'google,bing,openai' },
    fetcher: async (url) => {
      if (url.includes('google')) return new Response(null, { status: 429 })
      if (url.includes('openai')) throw Error('fake-secret')
      return Response.json({ ...serp, organic_results: [{ position: 1, link: elsewhere }] })
    },
  })
  const totals = report(state)
  assert.equal(totals.failed, 4)
  assert.equal(totals.skipped, 4)
  assert.equal(totals.observed, 4)
  assert.ok(state.rows.every((r) => r.rank === null))
  assert.ok(!JSON.stringify(state).includes('fake-secret'))
})
