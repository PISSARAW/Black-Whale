import { log } from '@black-whale/archive/server/log'
import { GET as feed } from '../../routes/cinema.rss/+server'
import { GET as subtitles } from '../../routes/cinema/subtitles/niveau-zero.en.vtt/+server'
import { describe, expect, it, vi, afterEach } from 'vitest'
import * as files from './data-files'
import { load } from '../../routes/cinema/+page.server'
import { effectiveLimit } from './effectiveLimit'
vi.mock('$lib/cinema/releases.server', () => ({
  localTrailerDate: () => undefined,
  cinemaReleases: async () => ({ 'beyond-neroes-children': { film: { id: 'example0001' } } }),
}))

afterEach(() => vi.restoreAllMocks())
async function limitedPage() {
  const result = await load({ cookies: { get: () => '370' } } as unknown as Parameters<
    typeof load
  >[0])
  if (!result) throw Error('Missing page')
  expect(result.films.map((f: { slug: string }) => f.slug)).toEqual([
    'hisoka-vs-chrollo',
    'silent-majority',
    'lukso',
    'lukso-promise',
    'day-one',
    'day-one-kurapika',
  ])
}
describe('cinema chapter coverage', () => {
  it.each(
    [
      [],
      [{ number: 340 }, { number: '420' }],
      [{ number: null }],
      [{ number: NaN }],
      [{ number: 0 }],
      [null],
      {},
    ].map((rows) => ({ rows })),
  )('retains the cap for $rows', async ({ rows }) => {
    vi.spyOn(files, 'readDataFile').mockResolvedValue(rows)
    const report = vi.spyOn(log, 'error').mockImplementation(() => {})
    await limitedPage()
    expect(report).toHaveBeenCalledOnce()
  })
  it('keeps cinema available on read errors', async () => {
    vi.spyOn(files, 'readDataFile').mockRejectedValue(new Error('missing'))
    const report = vi.spyOn(log, 'error').mockImplementation(() => {})
    await limitedPage()
    expect(report).toHaveBeenCalledOnce()
    expect(effectiveLimit(0, -Infinity)).toBe(0)
    expect(effectiveLimit(370, NaN)).toBe(370)
  })
})
it('makes an undated release available in RSS only at full coverage', async () => {
  vi.spyOn(files, 'readDataFile').mockResolvedValue([{ number: 420 }])
  for (const cap of [419, 420, 421]) {
    const response = await feed({
      cookies: { get: () => String(cap) },
      url: new URL('https://example.test/cinema.rss'),
    } as unknown as Parameters<typeof feed>[0])
    expect((await response.text()).includes('beyond-neroes-children')).toBe(cap >= 420)
  }
})
it('protects subtitles when the chapter catalog cannot be loaded', async () => {
  vi.spyOn(files, 'readDataFile').mockRejectedValue(new Error('missing'))
  const request = (n: number) =>
    subtitles({ cookies: { get: () => String(n) } } as unknown as Parameters<typeof subtitles>[0])
  await expect(request(409)).rejects.toMatchObject({ status: 404 })
  expect((await request(410)).status).toBe(200)
})
