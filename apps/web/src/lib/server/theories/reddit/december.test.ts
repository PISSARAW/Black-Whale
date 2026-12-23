import { expect, it } from 'vitest'
import { theories } from '../catalog'
import { registryAt } from '../registry'
import { theoryReferences } from '../connections'
import { editorialReviewAt } from '../editorialReviews'
import { reviewedHypothesesAt } from '../hypothesisReviews'
import { december } from './december'

it('covers the 18 Reddit proposals and preserves both existing discussions', async () => {
  const ids = ['bw-034', 'bw-076', ...Object.keys(december)]
  const entries = registryAt(theories, 420).filter((entry) => ids.includes(entry.id))
  expect(entries).toHaveLength(18)
  const posts = new Set<string>()
  for (const entry of entries) {
    const { id, current } = entry
    const source = current.sources[0]
    expect(source.platform).toBe('Reddit')
    posts.add(source.url)
    for (const note of editorialReviewAt(entry, 420)?.notes ?? [])
      for (const link of note.links) posts.add(link.url)
    expect(registryAt(theories, current.chapter - 1, id)).toEqual([])
    const refs = await theoryReferences(id, 420)
    expect(refs?.characters.length, id).toBeGreaterThan(1)
    for (const { review } of reviewedHypothesesAt(entry, 420, () => null)) {
      expect(review?.reason.fr, id).toBeTruthy()
      expect(review?.objection.fr, id).toBeTruthy()
    }
  }
  expect(posts.size).toBe(15)
  expect((await theoryReferences('bw-034', 420))?.characters.map((c) => c.path)).toContain(
    '/characters/shikaku',
  )
  expect((await theoryReferences('bw-076', 420))?.characters.map((c) => c.path)).toContain(
    '/characters/prince-woble',
  )
}, 15000)
