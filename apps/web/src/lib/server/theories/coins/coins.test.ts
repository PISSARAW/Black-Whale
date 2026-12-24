import { expect, it, vi } from 'vitest'
import { coinIds, coinTheories } from './index'
import { theories } from '../catalog'
import { registryAt } from '../registry'
import { loadArena } from '../arenaPage'
import { theoryReferences } from '../connections'

function read(query: string, cap = '420') {
  return loadArena({
    url: new URL('https://example.org/theories/arena/zhang-lei-coins?' + query),
    params: { comparison: 'zhang-lei-coins' },
    cookies: { get: () => cap },
    setHeaders: vi.fn(),
  } as unknown as Parameters<typeof loadArena>[0])
}

it('keeps 25 distinct BW entries with traceable sources, actors and chapter limits', async () => {
  expect(coinIds).toEqual(Array.from({ length: 25 }, (_, n) => 'bw-' + (154 + n)))
  let videos = 0
  for (const {
    id,
    versions: [v],
  } of coinTheories) {
    expect(registryAt(theories, v.chapter - 1, id)).toEqual([])
    expect(v.hypotheses[0].actors).toContain('prince-zhanglei')
    expect(v.sources.every((s) => s.originalTitle && s.author && s.published)).toBe(true)
    expect(v.coinReview?.objection.fr).toBeTruthy()
    for (const s of v.sources.filter((s) => s.platform === 'YouTube')) {
      videos++
      expect(s.startSeconds).toBeGreaterThan(0)
    }
    const refs = await theoryReferences(id, 420)
    expect(
      refs?.abilities.map((a) => a.path),
      id,
    ).toContain('/abilities/zhanglei-guardian-coins')
  }
  expect(videos).toBe(7)
}, 20000)
it('compares only visible coins and preserves valid choices', async () => {
  const data = await read('a=bw-156&b=bw-159')
  expect(data.feature?.fr).toBe('Les monnaies de Zhang Lei')
  expect(data.collection.map((x) => x.id)).toEqual(coinIds)
  expect(data.choices).toHaveLength(25)
  expect(data.match?.sides.map((x) => x.id)).toEqual(['bw-156', 'bw-159'])
  const capped = await read('a=bw-001&b=bw-155&chapter=420', '404')
  expect(capped.choices.map((x) => x.id)).not.toContain('bw-155')
  expect(capped.match?.sides.map((x) => x.id)).toEqual(['bw-154', 'bw-170'])
  await expect(read('chapter=399')).rejects.toMatchObject({ status: 404 })
}, 20000)
