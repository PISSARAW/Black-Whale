import { test } from 'node:test'
import assert from 'node:assert/strict'
import { credentials, poll, approve, client } from './monitor.mjs'
const now = Date.parse('2026-12-15T15:00:00Z')
const hour = 3600000
const config = {
  author: '42',
  token: 'secret',
  contact: 'team@example.org',
  expiry: now + 86400000,
}
const user = { id: '42', username: 'Un4v5s8bgsVk9Xp', protected: false }
const post = {
  author_id: '42',
  id: '100',
  created_at: new Date(now - 90000).toISOString(),
  text: 'never copy',
  edit_history_tweet_ids: ['100'],
}
const initial = { cursor: now - hour, items: [] }
const ctx = {
  config,
  now,
  api: async (path) =>
    path === 'users/42' ? { data: user } : { data: [post], meta: { result_count: 1 } },
}
test('refuses missing or expired authorization before a request', () => {
  assert.throws(() => credentials({}, now))
  const env = {
    TOGASHI_X_ID: '42',
    X_BEARER_TOKEN: 'secret',
    HUNTER_NEWS_CONTACT: 'team@example.org',
    HUNTER_NEWS_NOTICE: 'https://example.org/privacy',
    HUNTER_NEWS_APPROVED_UNTIL: new Date(now).toISOString(),
  }
  assert.throws(() => credentials(env, now))
  assert.equal(credentials(env, now - 1).author, '42')
})
test('only calls api.x.com with a header and never follows redirects', async () => {
  const api = client(config, async (url, options) => {
    assert.equal(url.origin, 'https://api.x.com')
    assert.equal(options.redirect, 'error')
    assert.equal(options.headers.Authorization, 'Bearer secret')
    assert.ok(!url.href.includes('secret'))
    return Response.json({ ok: true })
  })
  await api('users/42', {})
  await assert.rejects(client(config, async () => new Response('', { status: 429 }))('tweets', {}))
})
test('first poll does not backfill and private or renamed accounts fail closed', async () => {
  assert.deepEqual((await poll(ctx, { items: [] })).items, [])
  for (const change of [
    { protected: true },
    { id: '10' },
    { username: 'other' },
    { withheld: {} },
  ]) {
    await assert.rejects(
      poll({ ...ctx, api: async () => ({ data: { ...user, ...change } }) }, initial),
    )
  }
})
test('requires human review, never persists text, handles pagination and duplicates', async () => {
  const api = async (path, p) => {
    if (path !== 'users/42/tweets') return ctx.api(path)
    const data = [
      post,
      { ...post, id: '97', edit_history_tweet_ids: ['97'], referenced_tweets: [{}] },
    ]
    return { data, meta: { result_count: 2, next_token: p.pagination_token ? undefined : 'page2' } }
  }
  const state = await poll({ ...ctx, api }, initial)
  assert.deepEqual(state.items, [{ id: '100', created: post.created_at }])
  await assert.rejects(approve(ctx, state, { id: '100', kind: 'rumour' }))
  const approved = await approve(ctx, state, { id: '100', kind: 'manuscript' })
  assert.equal(approved.items[0].kind, 'manuscript')
  assert.deepEqual((await poll(ctx, approved)).items, approved.items)
})
test('deleted, edited, withheld and expired sources disappear', async () => {
  const state = await poll(ctx, initial)
  for (const data of [
    [],
    [{ ...post, edit_history_tweet_ids: ['100', '200'] }],
    [{ ...post, withheld: {} }],
    [{ ...post, author_id: '4' }],
  ]) {
    const api = async (path) => (path === 'tweets' ? { data } : ctx.api(path))
    assert.deepEqual((await poll({ ...ctx, api }, state)).items, [])
    await assert.rejects(approve({ ...ctx, api }, state, { id: '100', kind: 'manuscript' }))
  }
  assert.deepEqual((await poll({ ...ctx, now: now + 86400000 }, state)).items, [])
})
