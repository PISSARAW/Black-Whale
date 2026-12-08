import { FILMS, filmPath, type Film } from '$lib/cinema/catalog'
import { LOCALES, localizePath, type Locale } from '$lib/i18n/config'
import { cinemaReleases, localTrailerDate } from '$lib/cinema/releases.server'
import { videoMetadata, watchVideo, type WatchVideo } from '$lib/cinema/watch'
import { durationSeconds } from '$lib/cinema/youtube'
import { absoluteUrl } from '$lib/seo/config'
import { escapeXml } from '$lib/seo/xml'
import type { RequestHandler } from './$types'

function videoEntry(film: Film, video: WatchVideo, locale: Locale): string {
  const { name, description, thumbnail, embedUrl, contentUrl, publishedAt, duration } =
    videoMetadata({ film, video, locale })
  const media = embedUrl ?? contentUrl!
  const mediaTag = embedUrl ? 'player_loc' : 'content_loc'
  const seconds = durationSeconds(duration)
  return `  <url>
    <loc>${escapeXml(absoluteUrl(localizePath(filmPath(film), locale)))}</loc>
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
    </video:video>
  </url>`
}

export const GET: RequestHandler = async () => {
  const releases = await cinemaReleases()
  const date = localTrailerDate()
  const entries = FILMS.flatMap((film) => {
    const video = watchVideo(releases[film.slug] ?? {}, film, date)
    return video ? LOCALES.map((locale) => videoEntry(film, video, locale)) : []
  })
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${entries.join('\n')}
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
