import { readableFilms } from '$lib/cinema/catalog'
import { cinemaCopy } from '$lib/cinema/copy'
import { publishedPages } from '$lib/cinema/discovery.server'
import { durationSeconds } from '$lib/cinema/youtube'
import { videoMetadata } from '$lib/cinema/watch'
import { localizePath, parsePathname } from '$lib/i18n/config'
import { absoluteUrl } from '$lib/seo/config'
import { escapeXml } from '$lib/seo/xml'
import { cinemaLimit } from '$lib/server/effectiveLimit'
import type { RequestHandler } from './$types'

export const GET: RequestHandler = async ({ url, cookies }) => {
  const { locale } = parsePathname(url.pathname)
  const copy = cinemaCopy[locale]
  const items = (await publishedPages(readableFilms(await cinemaLimit(cookies))))
    .map(({ film, video, path }) => {
      const metadata = videoMetadata({ film, video, path, locale })
      const { name, description, publishedAt } = metadata
      const link = escapeXml(metadata.url)
      // The full film is a new release even if visitors used the same page for its trailer.
      const guid = `${link}#${video.kind === 'youtube' ? video.video.id : 'trailer'}`
      return {
        timestamp: publishedAt ? Date.parse(publishedAt) : 0,
        xml: `    <item>
      <title>${escapeXml(name)}</title>
      <description>${escapeXml(description)}</description>
      <link>${link}</link>
      <category>${escapeXml(film.copy[locale].genre)}</category>
      ${mediaTags(metadata)}
      <guid isPermaLink="false">${guid}</guid>${
        publishedAt ? `\n      <pubDate>${new Date(publishedAt).toUTCString()}</pubDate>` : ''
      }
    </item>`,
      }
    })
    .sort((left, right) => right.timestamp - left.timestamp)
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(copy.heading)}</title>
    <description>${escapeXml(copy.intro)}</description>
    <link>${absoluteUrl(localizePath('/cinema', locale))}</link>
    <language>${locale}</language>
    <atom:link href="${absoluteUrl(localizePath('/cinema.rss', locale))}" rel="self" type="application/rss+xml" />
${items.map(({ xml }) => xml).join('\n')}
  </channel>
</rss>
`,
    {
      headers: {
        'content-type': 'application/rss+xml; charset=utf-8',
        'cache-control': 'public, max-age=0, s-maxage=900, must-revalidate',
        vary: 'Cookie',
      },
    },
  )
}

function mediaTags(metadata: ReturnType<typeof videoMetadata>) {
  if (!metadata.thumbnail || !metadata.duration) return ''
  const source = metadata.contentUrl
    ? ` url="${escapeXml(metadata.contentUrl)}" type="video/mp4"`
    : ''
  const player = metadata.embedUrl ?? metadata.url
  return `<media:content medium="video" duration="${durationSeconds(metadata.duration)}"${source}>
        <media:title>${escapeXml(metadata.name)}</media:title>
        <media:thumbnail url="${escapeXml(metadata.thumbnail)}" />
        <media:player url="${escapeXml(player)}" />
      </media:content>`
}
