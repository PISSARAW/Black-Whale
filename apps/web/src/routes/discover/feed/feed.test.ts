import { describe, expect, it, vi } from 'vitest'
import { preferences, rank, type Story } from './feed'
import { load } from './+page.server'
import { follows } from '$lib/server/community/store'
vi.mock('$lib/server/community/store', () => ({ follows: vi.fn(async () => []) }))
const options = {
  ...preferences(null),
  favorites: [] as string[],
  filter: 'all',
  mode: 'personal',
} as const
const base: Story = {
  id: 'a',
  kind: 'theory',
  path: '/a',
  chapter: 360,
  creator: 'alice',
  date: '2025-01-01',
  text: '',
  title: '',
}
const rows: Story[] = [
  base,
  { ...base, id: 'b', path: '/b', date: '2026-03-02' },
  { ...base, id: 'c', path: '/c', kind: 'chapter', creator: undefined, date: '2026-03-03' },
]
describe('Discover', () => {
  it('ignores malformed settings', () => {
    expect(preferences('{')).toEqual(preferences(null))
    expect(preferences('{"interests":["film","x"],"hidden":[false]}')).toEqual({
      interests: ['film'],
      hidden: [],
    })
  })
  it('explains favorites and related authors', () => {
    const list = rank(rows, { ...options, favorites: ['a'] })
    expect(list[0].favorite).toBe(true)
    expect(list.find((x) => x.id === 'b')?.related).toBe(true)
  })
  it('keeps publication dates independent of preferences', () => {
    expect(
      rank([...rows, { ...base, date: undefined }], {
        ...options,
        favorites: ['a'],
        mode: 'latest',
      }).map((x) => x.id),
    ).toEqual(['c', 'b', 'a'])
  })
  it('limits saved items and honors hidden paths', () => {
    expect(
      rank([...rows, { ...base, id: 'd', path: '/d', followed: true }], {
        ...options,
        favorites: ['a'],
        mode: 'saved',
        hidden: ['/a'],
      }).map((x) => x.id),
    ).toEqual(['d'])
  })
  it('prioritizes interests without excluding other sections', () => {
    const list = rank(rows, { ...options, interests: ['theory'] })
    expect(list.map((x) => x.id)).toEqual(['b', 'c', 'a'])
  })
})
async function read(chapter: number) {
  const setHeaders = vi.fn()
  const result = await load({
    cookies: { get: (key: string) => (key === 'userSpoilerLimit' ? String(chapter) : undefined) },
    url: new URL('https://example.test/fr/discover/feed?chapter=420'),
    setHeaders,
  } as unknown as Parameters<typeof load>[0])
  expect(setHeaders).toHaveBeenCalledWith({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  return result as { rows: Story[]; offline: boolean }
}
it('filters every source on the server before ranking and keeps zero strict', async () => {
  expect((await read(0)).rows).toEqual([])
  const { rows } = await read(359)
  expect(rows.every((r) => r.chapter !== null && r.chapter <= 359)).toBe(true)
  expect(rows.some((r) => r.title === 'Départ')).toBe(true)
  expect(rows.some((r) => r.path.includes('morenas-game'))).toBe(false)
})
it('uses the visible creator and keeps public cards if subscriptions fail', async () => {
  const { rows } = await read(420)
  expect(new Set(rows.map((r) => r.path)).size).toBe(rows.length)
  expect(new Set(rows.map((r) => r.kind)).size).toBe(3)
  const theory = rows.find((r) => r.kind === 'theory')!
  vi.mocked(follows).mockResolvedValueOnce(['creator/' + theory.creator])
  expect((await read(420)).rows.find((r) => r.path === theory.path)?.followed).toBe(true)
  vi.mocked(follows).mockRejectedValueOnce(Error('offline'))
  expect((await read(420)).offline).toBe(true)
})
