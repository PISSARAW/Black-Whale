import { it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { tiers } from '$lib/server/arabicAtlas/catalog'
import { galleryPath, caption, videos, mediaDocuments } from '$lib/server/arabicAtlas/media'
import { visibleSearchDocuments } from '$lib/server/siteSearchRanking'
import { absoluteUrl } from '$lib/seo/config'
import { SPOILER_COOKIE } from '$lib/server/spoiler'
import { fullDiscoveryDocument } from '$lib/server/discovery-documents'
import { GET as sitemap } from '../../../../sitemap.xml/+server'
import { GET as videoMap } from '../../../../sitemap-video.xml/+server'
import { GET as guide } from '../+server'
import { GET as watch } from './[video]/+server'
import { GET } from './+server'

const stops = tiers.flatMap((t) => t.stops)
function request(cap?: number, video = '', time = 0) {
  return {
    cookies: { get: (key: string) => (key === SPOILER_COOKIE ? cap?.toString() : undefined) },
    params: { video },
    url: new URL(absoluteUrl(galleryPath + '/' + video + '?t=' + time)),
  } as never
}
function schema(html: string) {
  return JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)![1])
}
it('connects each of the 24 gallery images to its canonical room and 3D entrance', async () => {
  const html = await (await GET(request())).text()
  const xml = await (await sitemap({} as never)).text()
  expect(await guide().text()).toContain('href="' + galleryPath + '"')
  expect(xml).toContain('<loc>' + absoluteUrl(galleryPath) + '</loc>')
  expect(schema(html)['@type']).toBe('ImageGallery')
  expect(schema(html).image).toHaveLength(24)
  expect(html).not.toContain('undefined')
  for (const [i, s] of stops.entries()) {
    expect(html).toContain('alt="' + caption(s) + '"')
    expect(html).toContain('href="' + s.walk.replace('&', '&amp;') + '"')
    expect(schema(html).image[i]).toMatchObject({
      contentUrl: absoluteUrl(s.image),
      caption: caption(s),
      url: absoluteUrl(s.path),
    })
    expect(
      xml.includes(
        '<loc>' +
          absoluteUrl(s.path) +
          '</loc><image:image><image:loc>' +
          absoluteUrl(s.image) +
          '</image:loc>',
      ),
    ).toBe(true)
  }
})
it.each(videos)(
  'publishes the Arabic $slug watch page and matching video sitemap entry',
  async (v) => {
    const html = await (await watch(request(undefined, v.slug))).text()
    const xml = await (await videoMap({} as never)).text()
    const record = xml.split('<loc>' + absoluteUrl(v.path) + '</loc>')[1].split('</url>')[0]
    expect(schema(html)).toMatchObject({
      '@type': 'VideoObject',
      thumbnailUrl: v.poster,
      uploadDate: v.release.publishedAt,
      embedUrl: v.embed,
      duration: v.release.duration,
    })
    expect(html).toContain('src="' + v.embed + '"')
    expect(html).toContain('space=' + stops.find((s) => s.slug === v.destination)!.id)
    expect(existsSync('static' + new URL(v.poster).pathname)).toBe(true)
    for (const value of [v.poster, v.title, v.embed, v.seconds, v.description])
      expect(record).toContain('>' + value + '<')
    expect(fullDiscoveryDocument('en').includes(absoluteUrl(v.path))).toBe(true)
  },
)
it('uses only chapter markers present in the published video', async () => {
  const html = await (await watch(request(undefined, 'the-crossing', 401))).text()
  expect(schema(html).hasPart.map((c: { startOffset: number }) => c.startOffset)).toEqual([
    0, 401, 802,
  ])
  expect(html).toContain('?start=401"')
  expect(html).not.toContain('undefined')
  expect(await (await watch(request(undefined, 'the-crossing', 400))).text()).not.toContain(
    '?start=',
  )
  expect((await watch(request(undefined, 'missing'))).status).toBe(404)
})
it.each([0, 358, 359, 363, 383, 384, 394, 419])(
  'filters gallery and direct video URLs at %s',
  async (cap) => {
    const response = await GET(request(cap))
    const html = await response.text()
    expect(response.status).toBe(cap < 359 ? 404 : 200)
    expect(response.headers.get('cache-control')).toBe('private, no-store')
    expect(response.headers.get('x-robots-tag')).toBe('noindex')
    for (const s of stops) expect(html.includes(s.image)).toBe(s.visibleFrom <= cap)
    for (const v of videos) {
      expect(html).not.toContain(v.path)
      expect((await watch(request(cap, v.slug))).status).toBe(404)
    }
    expect(visibleSearchDocuments(mediaDocuments(), cap).map((d) => d.href)).toEqual(
      cap >= 359 ? [galleryPath] : [],
    )
  },
)
