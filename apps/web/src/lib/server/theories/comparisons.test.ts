import { describe, it, expect, vi } from 'vitest'
import { load } from '../../../routes/theories/arena/[comparison]/+page.server'
import { comparisons } from './comparisons'
function read(comparison: string, limit = '420', requested = '420') {
  return load({
    url: new URL(
      'https://example.org/theories/arena/' +
        comparison +
        '?a=bw-001&b=bw-004&chapter=' +
        requested,
    ),
    params: { comparison },
    cookies: { get: () => limit },
    setHeaders: vi.fn(),
  } as unknown as Parameters<typeof load>[0])
}
describe('Editorial comparisons', () => {
  it('resolves each permanent URL to its documented pair even with conflicting query parameters', async () => {
    expect(new Set(comparisons.map((item) => item.slug)).size).toBe(comparisons.length)
    for (const item of comparisons) {
      const result = await read(item.slug)
      expect(result.match?.sides.map((side) => side.id)).toEqual([item.left, item.right])
      expect(result.match?.relation.rank, item.slug).toBeLessThan(4)
      expect(result.feature?.path).toBe('/theories/arena/' + item.slug)
      expect(result.match?.sides.every((side) => side.current.sources.length > 0)).toBe(true)
    }
  }, 30000)
  it('rejects unknown and unavailable pairs without substituting a default comparison', async () => {
    for (const page of [
      () => read('unknown'),
      () => read('beyond-netero', '411'),
      () => read('beyond-netero', '420', '411'),
    ]) {
      await expect(page()).rejects.toMatchObject({ status: 404 })
    }
  })
})
