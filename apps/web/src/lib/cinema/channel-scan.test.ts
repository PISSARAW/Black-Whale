import { afterEach, expect, it, vi } from 'vitest'
import { scanChannel } from './channel-scan'
import { PUBLISHED_CHANNEL } from './published.server'

const key = 'test-only'
const id = (n: number) => String(n).padStart(11, '0')
function item(n: number) {
  return {
    id: id(n),
    snippet: {
      title: 'Example',
      channelId: PUBLISHED_CHANNEL,
      liveBroadcastContent: 'none',
      publishedAt: '2026-12-01T10:00:00Z',
    },
    status: { privacyStatus: 'public', embeddable: true, uploadStatus: 'processed' },
    contentDetails: { duration: 'PT8S' },
    player: { embedWidth: '1280', embedHeight: '720' },
  }
}
function stub() {
  const fetch = vi.fn().mockResolvedValueOnce(
    Response.json({
      items: [
        {
          id: PUBLISHED_CHANNEL,
          contentDetails: { relatedPlaylists: { uploads: 'channel-uploads' } },
        },
      ],
    }),
  )
  vi.stubGlobal('fetch', fetch)
  return fetch
}
const page = (ids: string[], nextPageToken?: string) =>
  Response.json({ items: ids.map((videoId) => ({ contentDetails: { videoId } })), nextPageToken })
afterEach(() => vi.unstubAllGlobals())

it('recognizes short landscape clips and holds missing ratios for review', async () => {
  const rows = Array.from({ length: 6 }, (_, n) => item(n))
  rows[1].player.embedWidth = '405'
  rows[2].player.embedWidth = '720'
  rows[3].player.embedHeight = '0'
  rows[4].player.embedWidth = 'not a number'
  const fetch = stub()
    .mockResolvedValueOnce(page(rows.map((row) => row.id)))
    .mockResolvedValueOnce(
      Response.json({
        items: [
          ...rows.slice(0, 5),
          { ...rows[5], player: { embedHtml: 'width="640" height="480"' } },
        ],
      }),
    )
  const result = await scanChannel({ key })
  expect(result.horizontal.map((row) => row.id)).toEqual([id(0)])
  expect(result.unknown.map((row) => row.id)).toEqual([id(3), id(4), id(5)])
  expect(fetch.mock.calls[2][0].searchParams.get('maxWidth')).toBe('1280')
  expect(fetch.mock.calls[2][0].toString()).not.toContain(key)
  expect(fetch.mock.calls[2][1].headers['X-Goog-Api-Key']).toBe(key)
})

it('rejects live, replay, foreign, inaccessible and unfinished uploads', async () => {
  const rows = Array.from({ length: 9 }, (_, n) => item(n))
  rows[0].snippet.liveBroadcastContent = 'upcoming'
  rows[1].snippet.channelId = 'another'
  rows[2].status.privacyStatus = 'unlisted'
  rows[3].status.embeddable = false
  rows[4].status.uploadStatus = 'uploaded'
  Object.assign(rows[5].contentDetails, { regionRestriction: { blocked: ['FR'] } })
  Object.assign(rows[6], { liveStreamingDetails: { actualEndTime: 'yesterday' } })
  rows[7].contentDetails.duration = 'PT0S'
  rows[8].snippet.liveBroadcastContent = 'live'
  stub()
    .mockResolvedValueOnce(page(rows.map((row) => row.id)))
    .mockResolvedValueOnce(Response.json({ items: [...rows, item(10)] }))
  expect(await scanChannel({ key })).toMatchObject({ horizontal: [], unknown: [] })
})

it('deduplicates across pages and skips known films, trailers, Shorts, overrides and exclusions', async () => {
  const fetch = stub()
    .mockResolvedValueOnce(
      page(['uzu1ua9Agmo', '8cs1ahyOcVA', 'khOpK6429B0', id(0), id(1)], 'next'),
    )
    .mockResolvedValueOnce(page([id(1), id(2), id(3)]))
    .mockResolvedValueOnce(Response.json({ items: [item(3), item(3)] }))
  const report = await scanChannel({
    key,
    ignored: id(0),
    bindings: JSON.stringify({ clip: { film: 'https://youtu.be/' + id(1), trailer: id(2) } }),
  })
  expect(report).toMatchObject({ scanned: 7, known: 6 })
  expect(report.horizontal).toHaveLength(1)
  expect(fetch.mock.calls[2][0].searchParams.get('pageToken')).toBe('next')
  expect(fetch.mock.calls[3][0].searchParams.get('id')).toBe(id(3))
})

it('batches video lookups and never reports an incomplete scan as empty', async () => {
  const ids = Array.from({ length: 51 }, (_, i) => id(i))
  const fetch = stub()
    .mockResolvedValueOnce(page(ids.slice(0, 50), 'next'))
    .mockResolvedValueOnce(page(ids.slice(50)))
    .mockResolvedValueOnce(Response.json({ items: [] }))
    .mockResolvedValueOnce(new Response(null, { status: 403 }))
  await expect(scanChannel({ key })).rejects.toThrow('YouTube HTTP 403')
  expect(fetch.mock.calls[3][0].searchParams.get('id').split(',')).toHaveLength(50)
  expect(fetch.mock.calls[4][0].searchParams.get('id')).toBe(id(50))
})

it('stops on repeated page tokens', async () => {
  stub().mockResolvedValueOnce(page([], 'loop')).mockResolvedValueOnce(page([], 'loop'))
  await expect(scanChannel({ key })).rejects.toThrow('Incomplete playlist')
})
it('requires credentials before any request', async () => {
  const fetch = stub()
  await expect(scanChannel({ key: '' })).rejects.toThrow()
  expect(fetch).not.toHaveBeenCalled()
})
