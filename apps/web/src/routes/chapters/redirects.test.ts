import { describe, expect, it } from 'vitest'
import { load } from './[number]/+page.server'

async function visit(path: string, limit?: number) {
  const url = new URL(path, 'https://example.test')
  return load({
    url,
    params: { number: url.pathname.split('/').pop() },
    cookies: { get: () => limit?.toString() },
    setHeaders: () => {},
  } as unknown as Parameters<typeof load>[0])
}

describe.each(['', '/fr'])('pre-voyage chapters %s', (prefix) => {
  it.each(Array.from({ length: 19 }, (_, i) => 340 + i))(
    'links chapter %i to its anchor',
    async (n) => {
      await expect(visit(prefix + '/chapters/' + n + '?chapter=358')).rejects.toMatchObject({
        status: 307,
        location: prefix + '/timeline?chapter=358#chapter-' + n,
      })
    },
  )
  it('respects both limits and rejects malformed or unrelated slugs', async () => {
    for (const slug of ['339', '0348', '348a', '348?chapter=347', '358']) {
      await expect(visit(prefix + '/chapters/' + slug, 357)).rejects.toMatchObject({ status: 404 })
    }
  })
})
