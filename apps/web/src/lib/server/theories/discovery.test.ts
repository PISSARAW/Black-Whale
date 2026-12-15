import { describe, it, expect, vi } from 'vitest'
import { load } from '../../../routes/theories/+page.server'
import { registryAt } from './registry'
import { theories } from './catalog'
function browse(query = '', cap = '420') {
  return load({
    url: new URL('https://example.org/theories?' + query),
    cookies: { get: () => cap },
    setHeaders: vi.fn(),
  } as unknown as Parameters<typeof load>[0])
}
describe('Theory discovery', () => {
  it('paginates without dropping or repeating entries', async () => {
    const first = await browse()
    expect(first.entries).toHaveLength(24)
    const pages = await Promise.all(
      Array.from({ length: first.pages }, (_, i) => browse('page=' + (i + 1))),
    )
    expect(pages.flatMap((p) => p.entries.map((e) => e.id))).toEqual(
      registryAt(theories, 420).map((e) => e.id),
    )
    expect((await browse('page=999')).page).toBe(first.pages)
  }, 30000)
  it('distinguishes text matches from dossier membership', async () => {
    const search = await browse('q=Silent+Majority')
    const group = search.mysteries.find((m) => m.slug === 'silent-majority')!
    expect(group.hits).toBeGreaterThan(0)
    expect(group.hits).toBeLessThan(search.total)
    const subset = await browse('mystery=silent-majority&platform=YouTube&sort=oldest&view=list')
    expect(subset.total).toBeGreaterThan(0)
    expect(
      subset.entries.every((e) => e.current.sources.some((s) => s.platform === 'YouTube')),
    ).toBe(true)
    expect(subset.params).toMatchObject({
      sort: 'oldest',
      platform: 'YouTube',
      mystery: 'silent-majority',
    })
  })
  it('limits suggestions, affiliations and selections to the reader chapter', async () => {
    const capped = await browse('chapter=420&view=detail', '370')
    expect(capped.chapter).toBe(370)
    expect(capped.options.some((o) => o.key === 'faction')).toBe(false)
    expect(capped.entries.map((e) => e.path)).toContain(capped.surprise)
    expect(JSON.stringify(capped)).not.toContain('bw-082')
    const empty = await browse('chapter=359')
    expect(empty.picks).toEqual([])
    expect(empty.surprise).toBeUndefined()
    expect(empty.mysteries).toEqual([])
  })
  it('keeps verdict and score distinct and handles invalid sort input', async () => {
    const data = await browse('status=refuted&sort=__proto__')
    expect(data.sort).toBe('recent')
    expect(data.total).toBeGreaterThan(0)
    expect(data.entries.every((e) => e.assessment.score === 0)).toBe(true)
  })
})
it('sends only the grid fields while keeping full evidence in detailed results', async () => {
  const grid = await browse()
  const full = await browse('view=detail')
  expect(grid.entries.map((e) => e.id)).toEqual(full.entries.map((e) => e.id))
  expect(grid.entries[0].assessment).not.toHaveProperty('claims')
  expect(full.entries[0].assessment).toHaveProperty('claims')
  expect(JSON.stringify(grid.entries).length).toBeLessThan(JSON.stringify(full.entries).length)
})
