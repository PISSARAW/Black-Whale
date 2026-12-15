import { afterEach, expect, it, vi } from 'vitest'
import { get } from 'svelte/store'
import { refresh, settings, unread } from './client'
import { parse } from './model'
const item = {
  kind: 'chapter',
  token: 'a'.repeat(24),
  path: '/test',
  title: 'Private title',
  text: 'Sensitive',
  chapter: 359,
}
afterEach(() => {
  vi.unstubAllGlobals()
  settings.set(parse(null))
})
it('sends one generic notification only with explicit opt-in and clears stale results on failure', async () => {
  const notices: unknown[] = []
  class Notice {
    static permission = 'granted'
    constructor(title: string, options: unknown) {
      notices.push([title, options])
    }
  }
  vi.stubGlobal('window', { Notification: Notice })
  vi.stubGlobal('Notification', Notice)
  vi.stubGlobal('localStorage', { setItem: vi.fn() })
  const fetcher = vi.fn(async () => Response.json({ chapter: 359, items: [item], offline: false }))
  vi.stubGlobal('fetch', fetcher)
  settings.set(parse(JSON.stringify({ rules: [{ scope: 'chapter', query: '' }] })))
  await refresh('fr')
  expect(notices).toHaveLength(0)
  settings.update((value) => ({ ...value, desktop: true }))
  await refresh('fr')
  await refresh('fr')
  expect(notices).toHaveLength(1)
  expect(JSON.stringify(notices)).not.toContain('Private title')
  expect(get(unread)).toHaveLength(1)
  fetcher.mockRejectedValueOnce(Error('offline'))
  await refresh('en')
  expect(get(unread)).toHaveLength(0)
})
it('discards late requests from a higher chapter', async () => {
  let resolve!: (response: Response) => void
  const old = new Promise<Response>((done) => {
    resolve = done
  })
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockReturnValueOnce(old)
      .mockResolvedValueOnce(Response.json({ items: [], chapter: 0 })),
  )
  settings.set(parse(JSON.stringify({ rules: [{ scope: 'chapter', query: '' }] })))
  const first = refresh('en')
  await refresh('en', true)
  resolve(Response.json({ items: [item], chapter: 359 }))
  await first
  expect(get(unread)).toHaveLength(0)
})
