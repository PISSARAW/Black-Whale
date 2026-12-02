import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('$env/dynamic/private', () => ({ env: process.env }))

const channel = 'UC' + 'x'.repeat(22)
const filmId = 'morena-film'
const trailerId = 'morena-clip'
const description = '0:00 Opening\n1:00 The table\n2:00 The last card'

function apiItem(id: string) {
  return {
    id,
    snippet: {
      channelId: channel,
      description,
      publishedAt: '2026-12-01T10:00:00Z',
      thumbnails: { high: { url: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` } },
      defaultAudioLanguage: 'en',
    },
    status: { privacyStatus: 'public', embeddable: true, uploadStatus: 'processed' },
    contentDetails: { duration: 'PT26M14S', caption: 'true' },
    localizations: { fr: { description: '0:00 Ouverture\n1:00 La table\n2:00 La dernière carte' } },
  }
}

function configure() {
  vi.stubEnv('CINEMA_YOUTUBE_API_KEY', 'test-key')
  vi.stubEnv('CINEMA_YOUTUBE_CHANNEL_ID', channel)
  vi.stubEnv(
    'CINEMA_YOUTUBE_VIDEOS',
    JSON.stringify({
      'morenas-game': {
        film: `https://youtu.be/${filmId}`,
        trailer: `https://www.youtube.com/watch?v=${trailerId}`,
        transcript: 'niveau-zero-en',
      },
    }),
  )
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.useRealTimers()
  vi.resetModules()
})

describe('cinema YouTube synchronization', () => {
  it('uses the verified public releases without an API key', async () => {
    vi.stubEnv('CINEMA_YOUTUBE_CHANNEL_ID', '')
    vi.stubEnv('CINEMA_YOUTUBE_API_KEY', '')
    const { cinemaReleases } = await import('./releases.server')
    const releases = await cinemaReleases()
    expect(releases['hisoka-vs-chrollo'].film?.id).toBe('uzu1ua9Agmo')
    expect(releases['hisoka-vs-chrollo'].trailer?.id).toBe('8cs1ahyOcVA')
    expect(releases['morenas-game'].film?.id).toBe('Hfsel45hJK4')
    expect(releases['melodys-concert'].film?.id).toBe('EvmSwB4jImA')
    expect(releases['silent-majority']).toBeUndefined()
  })

  it('shares one request, verifies ownership and extracts localized timestamps', async () => {
    configure()
    const unowned = apiItem(trailerId)
    unowned.snippet.channelId = 'UC' + 'y'.repeat(22)
    const fetch = vi.fn(async () => Response.json({ items: [apiItem(filmId), unowned] }))
    vi.stubGlobal('fetch', fetch)

    const { cinemaReleases } = await import('./releases.server')
    const [releases, sameReleases] = await Promise.all([cinemaReleases(), cinemaReleases()])
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(releases).toBe(sameReleases)
    expect(releases['morenas-game'].trailer).toBeUndefined()
    expect(releases['morenas-game'].film?.id).toBe(filmId)
    expect(releases['morenas-game'].film?.chapters.fr[2]).toEqual({
      start: 120,
      end: 1574,
      name: 'La dernière carte',
    })
  })

  it('keeps a recent snapshot on API failures and clears removed or private videos on refresh', async () => {
    configure()
    vi.useFakeTimers({ toFake: ['Date'] })
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ items: [apiItem(filmId)] }))
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(
        Response.json({
          items: [{ ...apiItem(filmId), status: { privacyStatus: 'private' } }],
        }),
      )
    vi.stubGlobal('fetch', fetch)

    const { cinemaReleases } = await import('./releases.server')
    const start = Date.now()
    const initial = await cinemaReleases()
    vi.setSystemTime(start + 60 * 60 * 1000)
    expect(await cinemaReleases()).toBe(initial)
    vi.setSystemTime(Date.now() + 5 * 60 * 1000)
    expect((await cinemaReleases())['morenas-game'].film).toBeUndefined()
  })
})
