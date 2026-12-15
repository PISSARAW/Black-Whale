import { videos as ptVideos } from '$lib/server/portugueseAtlas/catalog'
import { videos as esVideos } from '$lib/server/spanishAtlas/catalog'
import { videos, videoXml } from '$lib/server/arabicAtlas/media'
import { publishedPages } from '$lib/cinema/discovery.server'
import { LOCALES, type Locale } from '$lib/i18n/config'
import { videoMetadata, type watchPages } from '$lib/cinema/watch'
import { durationSeconds } from '$lib/cinema/youtube'
import { SITE_NAME } from '$lib/seo/config'
import { escapeXml } from '$lib/seo/xml'
import type { RequestHandler } from './$types'

function videoEntry(
  { film, video, path }: ReturnType<typeof watchPages>[number],
  locale: Locale,
): string {
  const { url, name, description, thumbnail, embedUrl, contentUrl, publishedAt, duration } =
    videoMetadata({ film, video, path, locale })
  const media = embedUrl ?? contentUrl!
  const mediaTag = embedUrl ? 'player_loc' : 'content_loc'
  const seconds = durationSeconds(duration)
  return `  <url>
    <loc>${escapeXml(url)}</loc>
    <video:video>
      <video:thumbnail_loc>${escapeXml(thumbnail)}</video:thumbnail_loc>
      <video:title>${escapeXml(name)}</video:title>
      <video:description>${escapeXml(description)}</video:description>
      <video:${mediaTag}>${escapeXml(media)}</video:${mediaTag}>${
        seconds > 0 && seconds <= 28800 ? `\n      <video:duration>${seconds}</video:duration>` : ''
      }${
        publishedAt
          ? `\n      <video:publication_date>${escapeXml(publishedAt)}</video:publication_date>`
          : ''
      }
      <video:requires_subscription>no</video:requires_subscription>
      <video:uploader>${escapeXml(SITE_NAME)}</video:uploader>
    </video:video>
  </url>`
}

export const GET: RequestHandler = async () => {
  const entries = (await publishedPages()).flatMap((page) =>
    LOCALES.map((locale) => videoEntry(page, locale)),
  )
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${[...videos, ...esVideos, ...ptVideos].map(videoXml).join('\n')}\n${entries.join('\n')}
</urlset>
`,
    {
      headers: {
        'content-type': 'application/xml; charset=utf-8',
        'cache-control': 'public, max-age=900',
      },
    },
  )
}
