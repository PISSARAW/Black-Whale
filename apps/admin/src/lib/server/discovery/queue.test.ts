import { afterEach, describe, it, expect, vi } from 'vitest'
import { getPrisma } from '../db'
import { scan } from './queue'
import { actions, load } from '../../../routes/theory-inbox/+page.server'

vi.mock('../db', () => ({ getPrisma: vi.fn() }))
vi.mock('@black-whale/archive/server/log', () => ({ log: { info: vi.fn() } }))

function fixture() {
  const db = {
    theoryScan: {
      createMany: vi.fn().mockResolvedValue({ count: 1 }),
      update: vi.fn(),
      deleteMany: vi.fn(),
    },
    theoryCandidate: {
      createMany: vi.fn().mockResolvedValue({ count: 1 }),
      deleteMany: vi.fn(),
      updateMany: vi.fn(),
    },
  }
  vi.mocked(getPrisma).mockResolvedValue(db as unknown as Awaited<ReturnType<typeof getPrisma>>)
  return db
}
afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('Private theory inbox', () => {
  it('skips the network when another worker owns the slot', async () => {
    const db = fixture()
    db.theoryScan.createMany.mockResolvedValue({ count: 0 })
    vi.stubGlobal('fetch', vi.fn())
    expect(await scan({ THEORY_YOUTUBE_KEY: 'key' })).toBe(false)
    expect(fetch).not.toHaveBeenCalled()
  })
  it('isolates provider failures, excludes registered sources and preserves review decisions', async () => {
    const db = fixture()
    const items = ['YmuXNuEB_dM', '0123456789a'].map((videoId) => ({
      id: { videoId },
      snippet: { publishedAt: new Date().toISOString(), channelTitle: 'Creator' },
    }))
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url.includes('api.x.com')
          ? new Response('secret', { status: 429 })
          : Response.json({ items }),
      ),
    )
    await scan({ THEORY_YOUTUBE_KEY: 'key', THEORY_X_TOKEN: 'secret' })
    expect(db.theoryCandidate.createMany).toHaveBeenCalledWith({
      skipDuplicates: true,
      data: [expect.objectContaining({ key: 'YouTube:0123456789a' })],
    })
    expect(db.theoryScan.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { report: 'YouTube +1 · X (échec)' } }),
    )
  })
  it('requires authentication for reading and writing', async () => {
    const event = { locals: { authenticated: false } }
    await expect(load(event as Parameters<typeof load>[0])).rejects.toMatchObject({ status: 403 })
    await expect(
      actions.default(event as Parameters<typeof actions.default>[0]),
    ).rejects.toMatchObject({ status: 403 })
  })
  it('rejects publication and stale reviews', async () => {
    const db = fixture()
    db.theoryCandidate.updateMany.mockResolvedValue({ count: 0 })
    const submit = (state: string) =>
      actions.default({
        locals: { authenticated: true },
        request: {
          formData: async () => new URLSearchParams({ state, from: 'pending', key: 'X:1' }),
        },
      } as unknown as Parameters<typeof actions.default>[0])
    await expect(submit('published')).rejects.toMatchObject({ status: 400 })
    expect(db.theoryCandidate.updateMany).not.toHaveBeenCalled()
    await expect(submit('selected')).resolves.toMatchObject({ status: 409 })
  })
})
