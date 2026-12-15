import { videos as ptVideos } from '$lib/server/portugueseAtlas/catalog'
import { videos as esVideos } from '$lib/server/spanishAtlas/catalog'
import { videos as arabicVideos } from '$lib/server/arabicAtlas/media'
import { citationSheet } from './citations'
import { describe, it, expect, vi } from 'vitest'
import { render } from 'svelte/server'
import { page } from '$app/stores'
import type { Writable } from 'svelte/store'
import { GET as feed } from '../../routes/cinema.rss/+server'
import { GET as sitemap } from '../../routes/sitemap-video.xml/+server'
import { cinemaPaths, publishedPages } from './discovery.server'
import { videoMetadata, collectionSchema } from './watch'
import { readableFilms } from './catalog'
import { escapeXml } from '$lib/seo/xml'
import VideoSeo from './VideoSeo.svelte'

vi.mock('$env/dynamic/private', () => ({ env: { CINEMA_TRAILERS_PUBLISHED_AT: '2026-12-01' } }))
vi.mock('$app/stores', async () => ({ page: (await import('svelte/store')).writable() }))
vi.mock('$lib/server/effectiveLimit', () => ({
  cinemaLimit: (cookies: { limit?: number }) => cookies.limit,
}))

async function rss(url: URL, limit?: number) {
  return (await feed({ url, cookies: { limit } } as unknown as Parameters<typeof feed>[0])).text()
}

describe('Cinema discovery', () => {
  it.each(['en', 'fr'] as const)(
    'matches every %s watch page to its XML records',
    async (locale) => {
      const videos = await publishedPages()
      const paths = await cinemaPaths()
      const xml = await (await sitemap({} as never)).text()
      const language = locale === 'fr' ? '/fr' : ''
      const channel = await rss(new URL('https://exploreblackwhale.com' + language + '/cinema.rss'))
      expect(videos).toHaveLength(27)
      expect(channel.match(/<item>/g)).toHaveLength(videos.length)
      expect(xml.match(/<video:video>/g)).toHaveLength(
        2 * videos.length + arabicVideos.length + esVideos.length + ptVideos.length,
      )
      for (const entry of videos) {
        const metadata = videoMetadata({ ...entry, locale })
        const url = new URL(metadata.url)
        expect(paths).toContain(entry.path)
        ;(page as unknown as Writable<unknown>).set({ url, data: {} })
        const head = render(VideoSeo, {
          props: { ...entry, sheet: citationSheet({ ...entry, locale }) },
        }).head
        const schema = JSON.parse(head.split('application/ld+json">')[1].split('</script>')[0])
        expect(schema).toMatchObject({
          '@id': url.href + '#video',
          url: url.href,
          mainEntityOfPage: { inLanguage: locale },
          publisher: { name: 'Explore Black Whale' },
        })
        expect(head).toContain(
          'property="og:video" content="' + (metadata.embedUrl ?? metadata.contentUrl) + '"',
        )
        expect(head).toContain('href="' + language + '/cinema.rss"')
        if (entry.video.kind === 'youtube')
          expect(schema.sameAs).toBe('https://www.youtube.com/watch?v=' + entry.video.video.id)
        const record = xml.split('<loc>' + url.href + '</loc>')[1].split('</url>')[0]
        const item = channel.split('<link>' + url.href + '</link>')[1].split('</item>')[0]
        const thumb = escapeXml(schema.thumbnailUrl[0])
        expect(record).toContain('<video:thumbnail_loc>' + thumb + '</video:thumbnail_loc>')
        expect(item).toContain('<media:thumbnail url="' + thumb + '"')
        expect(item).toContain('<media:title>' + escapeXml(schema.name) + '</media:title>')
        const duration = record.match(/<video:duration>(\d+)</)?.[1]
        expect(item).toContain('duration="' + duration + '"')
        expect(head).toContain('property="video:duration" content="' + duration + '"')
      }
    },
  )
  it('keeps hidden projects out of feed and structured catalogue', async () => {
    const channel = await rss(new URL('https://exploreblackwhale.com/fr/cinema.rss'), 396)
    const list = collectionSchema(readableFilms(396), ['hisoka-vs-chrollo'], 'fr')
    for (const result of [channel, JSON.stringify(list)]) {
      expect(result).not.toContain('meteor-city')
      expect(result).toContain('/fr/cinema/hisoka-vs-chrollo/trailer')
    }
  })
})
