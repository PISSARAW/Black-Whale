import { test } from 'node:test'
import assert from 'node:assert/strict'
import { campaign } from './theories.mjs'
import { requestFor } from './providers.mjs'
import { plan } from './collect.mjs'

test('Arabic campaign is opt-in and independent from the default budget', async () => {
  const items = await campaign('arabic-tour')
  assert.equal(new Set(items.map((i) => i.id)).size, 12)
  assert.equal((await campaign()).length, 500)
  for (const item of items) {
    assert.match(item.query, /\p{Script=Arabic}/u)
    const google = new URL(requestFor('google', item, 'test').url).searchParams
    assert.equal(google.get('hl'), 'ar')
    assert.equal(google.get('gl'), 'sa')
    assert.equal(new URL(requestFor('bing', item, 'test').url).searchParams.get('mkt'), 'ar-SA')
    for (const provider of ['openai', 'perplexity']) {
      const { input } = JSON.parse(requestFor(provider, item, 'test').init.body)
      assert.ok(input.includes(item.query))
      assert.ok(!input.includes('exploreblackwhale.com'))
    }
  }
  assert.throws(
    () =>
      plan(
        { VISIBILITY_PROVIDERS: 'google', SERPAPI_KEY: 'test', VISIBILITY_MAX_REQUESTS: '11' },
        items,
      ),
    /Insufficient/,
  )
})

test('the dialect panel measures two independent queries per market without expanding other panels', async () => {
  const items = await campaign('arabic-variants')
  assert.equal(items.length, 12)
  assert.equal(new Set(items.map((i) => i.id)).size, 12)
  assert.equal(new Set(items.map((i) => i.query)).size, 12)
  for (const code of ['EG', 'SA', 'JO', 'IQ', 'MA', 'DZ']) {
    const local = items.filter((i) => i.country === code)
    assert.equal(local.length, 2)
    for (const item of local) {
      const google = new URL(requestFor('google', item, 'test').url)
      assert.equal(google.searchParams.get('gl'), code.toLowerCase())
      assert.equal(google.searchParams.get('hl'), 'ar')
      assert.equal(
        new URL(requestFor('bing', item, 'test').url).searchParams.get('mkt'),
        'ar-' + code,
      )
      for (const provider of ['openai', 'perplexity']) {
        const { input } = JSON.parse(requestFor(provider, item, 'test').init.body)
        assert.ok(input.includes(item.query))
        assert.ok(!input.includes('exploreblackwhale.com'))
      }
    }
  }
  assert.equal((await campaign('arabic-tour')).length, 12)
  assert.equal((await campaign()).length, 500)
})
