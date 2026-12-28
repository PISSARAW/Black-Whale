import { it, expect, vi } from 'vitest'
import { load } from '../../../routes/earth/+page.server'
async function request(path: string, limit: number | null) {
  const setHeaders = vi.fn()
  const event = {
    url: new URL(path, 'https://example.org'),
    setHeaders,
    parent: async () => ({ spoilerFilter: { limit } }),
  }
  const result = await load(event as unknown as Parameters<typeof load>[0])
  expect(setHeaders).toHaveBeenCalledWith({
    'cache-control': 'private, no-store',
    'referrer-policy': 'no-referrer',
    'x-robots-tag': 'noindex, follow',
  })
  return result
}
it.each(['/fr/earth', '/earth'])(
  'rejects later places and strips later evidence under %s',
  async (path) => {
    const result = await request(path + '?place=he-115&chapter=420', 39)
    expect(result).toMatchObject({
      available: false,
      cap: 39,
      report: null,
      atlas: { limit: 39, fr: path.startsWith('/fr') },
    })
    expect(JSON.stringify(result)).not.toContain('he-115')
  },
)
it.each(['place=missing', 'scene=missing', 'eventId=missing', 'trail=missing', 'stop=missing'])(
  'marks stale %s unavailable',
  async (query) => {
    expect(await request('/earth?' + query, null)).toMatchObject({ available: false })
  },
)
it('narrows a personal limit without enabling the lab', async () => {
  expect(await request('/fr/earth?chapter=39&place=he-014', 190)).toMatchObject({
    available: true,
    cap: 39,
    edition: 39,
    report: null,
  })
})
