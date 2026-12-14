import { readableFilms, filmPath } from '$lib/cinema/catalog'
import { cinemaCopy } from '$lib/cinema/copy'
import { cinemaReleases, localTrailerDate } from '$lib/cinema/releases.server'
import { videoMetadata, watchVideo } from '$lib/cinema/watch'
import { localizePath, parsePathname } from '$lib/i18n/config'
import { absoluteUrl } from '$lib/seo/config'
import { escapeXml } from '$lib/seo/xml'
import { cinemaLimit } from '$lib/server/effectiveLimit'
import type { RequestHandler } from './$types'

export const GET: RequestHandler = async ({ url, cookies }) => {
  const { locale } = parsePathname(url.pathname)
  const copy = cinemaCopy[locale]
  const releases = await cinemaReleases()
  const date = localTrailerDate()
  const items = readableFilms(await cinemaLimit(cookies))
    .flatMap((film) => {
      const video = watchVideo(releases[film.slug] ?? {}, film, date)
      if (!video) return []
      const { name, description, publishedAt } = videoMetadata({ film, video, locale })
      const link = escapeXml(absoluteUrl(localizePath(filmPath(film), locale)))
      // The full film is a new release even if visitors used the same page for its trailer.
      const guid = `${link}#${video.kind === 'youtube' ? video.video.id : 'trailer'}`
      return [
        {
          timestamp: publishedAt ? Date.parse(publishedAt) : 0,
          xml: `    <item>
      <title>${escapeXml(name)}</title>
      <description>${escapeXml(description)}</description>
      <link>${link}</link>
      <guid isPermaLink="false">${guid}</guid>${
        publishedAt ? `\n      <pubDate>${new Date(publishedAt).toUTCString()}</pubDate>` : ''
      }
    </item>`,
        },
      ]
    })
    .sort((left, right) => right.timestamp - left.timestamp)
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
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
