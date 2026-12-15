import test from 'node:test'
import assert from 'node:assert/strict'
import { campaign } from './theories.mjs'
import { countryPanel, countryReport, countryMarkdown, markets } from './arabic-countries.mjs'
import { trends } from './country-trends.mjs'
import { collect, report } from './collect.mjs'
import { countryResult } from './providers.mjs'
import { site } from './catalog.mjs'

const env = {
  VISIBILITY_PROVIDERS: 'google,bing',
  VISIBILITY_MAX_REQUESTS: '528',
  SERPAPI_KEY: 'private-key',
}
const tour = site + '/ar/black-whale/tour'
const other = 'https://example.com'
function data(params, links) {
  return {
    search_metadata: { status: 'Success' },
    search_parameters: params,
    organic_results: links.map((link, i) => ({ link, position: i + 1 })),
  }
}
function response(url) {
  const params = new URL(url).searchParams
  const market = params.has('gl') ? { gl: params.get('gl') } : { mkt: params.get('mkt') }
  return Response.json(
    data(market, [site + '/', other, tour + '/faq?utm_source=x', site + '/ar/tour?world=free']),
  )
}

test('22 markets share 12 identical queries, comparing the site and tour with one call', async () => {
  const items = await campaign('arabic-countries')
  assert.equal(Object.keys(markets).length, 22)
  assert.equal(new Set(items.map((i) => i.id)).size, 264)
  let calls = 0
  const state = await collect({
    env,
    items,
    fetcher: async (url) => {
      calls++
      return response(url)
    },
  })
  assert.equal(calls, 528)
  assert.ok(report(state).groups.every((g) => g.targets === 12 && g.observed === 12))
  const snapshot = countryReport(state)
  assert.equal(snapshot.groups.length, 44)
  for (const g of snapshot.groups) {
    assert.deepEqual(
      g.queries.map((q) => q.query),
      snapshot.groups[0].queries.map((q) => q.query),
    )
    assert.equal(g.measured, 12)
    assert.equal(g.siteFirst, 12)
    assert.equal(g.first, 0)
    assert.equal(g.top3, 12)
    assert.equal(g.top10, 12)
    assert.equal(g.unconfirmed, 0)
    assert.equal(g.queries[0].tourUrl, tour + '/faq')
  }
  assert.ok(!JSON.stringify(snapshot).includes('private-key'))
  assert.match(countryMarkdown(snapshot), /المغرب/)
})
test('allows an explicit subset, keeps sample size and validates before spending', async () => {
  const items = await campaign('arabic-countries:ma,EG')
  assert.deepEqual(items, countryPanel('MA,EG'))
  assert.equal(items.length, 24)
  assert.throws(() => countryPanel('SA,sa'))
  await assert.rejects(campaign('arabic-countries:'))
  assert.throws(() => countryPanel('FR'))
  const sample = await collect({
    items,
    env: { ...env, VISIBILITY_SAMPLE: 'true' },
    fetcher: response,
  })
  assert.equal(sample.rows.length, 4)
  assert.equal(sample.items[0].query, sample.items[1].query)
  let calls = 0
  for (const config of [
    { VISIBILITY_MAX_REQUESTS: '47' },
    { VISIBILITY_PROVIDERS: 'openai', OPENAI_API_KEY: 'fake' },
  ]) {
    await assert.rejects(collect({ items, env: { ...env, ...config }, fetcher: () => calls++ }))
  }
  assert.equal(calls, 0)
})
test('keeps negative observations distinct from errors, partial runs and wrong markets', async () => {
  const items = countryPanel('EG').slice(0, 4)
  const fetcher = async (url) => {
    const params = new URL(url).searchParams
    if (params.has('mkt')) return new Response(null, { status: 429 })
    if (params.get('q') === items[0].query) return Response.json(data({ gl: 'sa' }, [tour]))
    if (params.get('q') === items[1].query) return Response.json(data({}, [tour]))
    return Response.json(
      data({ gl: 'eg' }, [site + '/ar/black-whale/tourist', site + '/tour', other]),
    )
  }
  const snapshot = countryReport(await collect({ env, items, fetcher }))
  const [google, bing] = snapshot.groups
  assert.equal(google.failed, 1)
  assert.equal(google.notFound, 2)
  assert.equal(google.unconfirmed, 1)
  assert.equal(google.queries[2].depth, 3)
  assert.equal(google.measured, 2)
  assert.equal(google.queries[1].tourRank, 1)
  assert.equal(google.first, 0)
  assert.equal(google.siteFirst, 2)
  assert.equal(google.top10, 0)
  assert.equal(bing.failed, 1)
  assert.equal(bing.skipped, 3)
  assert.equal(bing.notFound, 0)
  assert.throws(() => countryResult('bing', data({ mkt: 'ar-SA' }, [tour]), 'EG'))
  assert.equal(
    countryResult('google', data({ gl: 'eg' }, [site + '/ar/tour?world=free']), 'EG').tourRank,
    1,
  )
})
test('compares by engine, market and unchanged query and accounts for depth', () => {
  function snapshot(ranks) {
    const queries = ranks.map((rank, id) => ({
      id,
      query: 'Q' + id,
      status: rank ? 'ranked' : 'not-found',
      tourRank: rank,
      marketEchoed: true,
      depth: 10,
    }))
    return { date: '2026-12-15', groups: [{ provider: 'google', country: 'MA', queries }] }
  }
  const a = snapshot([4, 1, null, 7, 13, 1, 1, 1, 1])
  const b = snapshot([1, 4, 5, null, null, 1, 1, 1, 1])
  b.groups[0].queries[5].query = 'changed'
  b.groups[0].queries[6].marketEchoed = false
  b.groups[0].queries[7] = { id: 7, query: 'Q7', status: 'failed' }
  const { results } = trends(a, b)
  assert.deepEqual(
    results.map((r) => r.status),
    ['up', 'down', 'entered', 'left', 'unknown', 'baseline', 'unverified', 'unverified', 'stable'],
  )
  assert.deepEqual(
    results.slice(0, 3).map((r) => r.delta),
    [3, -3, null],
  )
  b.groups[0].country = 'EG'
  assert.ok(trends(a, b).results.every((r) => r.status === 'baseline'))
  b.groups[0].country = 'MA'
  b.groups[0].provider = 'bing'
  assert.ok(trends(a, b).results.every((r) => r.status === 'baseline'))
})
