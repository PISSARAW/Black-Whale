import { afterEach, expect, it, vi } from 'vitest'
import { interpretTour } from './interpretation'

afterEach(() => {
  vi.unstubAllGlobals()
})
it.each(['/tour/search', '/tour/ask'] as const)(
  'reports busy replies and allows a retry on %s',
  async (path) => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ reason: 'busy' }))
      .mockResolvedValueOnce(new Response(null, { status: 429 }))
      .mockResolvedValueOnce(Response.json({ topic: 'allegiance', keywords: ['dining'] }))
    vi.stubGlobal('fetch', request)
    const signal = new AbortController().signal
    const send = () => interpretTour(path, { query: 'my question', locale: 'en' }, signal)
    expect((await send()).reason).toBe('busy')
    expect((await send()).reason).toBe('busy')
    expect((await send()).topic).toBe('allegiance')
    expect(request).toHaveBeenCalledWith(path, expect.objectContaining({ signal }))
  },
)
