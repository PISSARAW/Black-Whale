import { describe, it, expect, vi } from 'vitest'
import { load } from '../../routes/cinema/guides/[guide]/+page.server'
import { cinemaPaths } from './discovery.server'
import { cinemaGuides, guidePath } from './guides'

vi.mock('$env/dynamic/private', () => ({ env: {} }))
function visit(guide: string, chapter?: string) {
  return load({
    params: { guide },
    cookies: { get: () => chapter },
    setHeaders: vi.fn(),
  } as unknown as Parameters<typeof load>[0])
}

describe('Cinema viewing guides', () => {
  it('lists adaptations in chapter order without repeating a secondary trailer', async () => {
    const { videos } = await visit('succession-war')
    const starts = videos.map(({ film }) => film.chapters?.[0])
    expect(starts).toEqual([351, 369, 383, 395, 395, 407])
    expect(new Set(videos.map((item) => item.film.slug)).size).toBe(videos.length)
  })
  it('keeps standalone trailers and never substitutes the full YouTube release', async () => {
    const { videos } = await visit('trailers')
    expect(videos.every(({ video }) => video.kind === 'trailer' || !video.full)).toBe(true)
    expect(videos.find((item) => item.film.slug === 'morenas-game')).toMatchObject({
      path: '/cinema/morenas-game/trailer',
      video: { kind: 'trailer' },
    })
    expect(videos.find((item) => item.film.slug === 'silent-majority')?.path).toBe(
      '/cinema/silent-majority',
    )
  })
  it('publishes the guides and respects the reader cap before returning video metadata', async () => {
    const paths = await cinemaPaths()
    for (const { slug } of cinemaGuides) {
      expect(paths).toContain(guidePath(slug))
      const page = await visit(slug, '359')
      const allowed =
        slug === 'trailers'
          ? ['hisoka-vs-chrollo', 'lukso', 'lukso-promise']
          : ['hisoka-vs-chrollo']
      expect(page.videos.map((item) => item.film.slug)).toEqual(allowed)
      expect(JSON.stringify(page)).not.toContain('morenas-game')
      expect((await visit(slug, '350')).videos).toHaveLength(slug === 'trailers' ? 2 : 0)
    }
    await expect(visit('unknown')).rejects.toMatchObject({ status: 404 })
  })
})
