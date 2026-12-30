import { atlasHeader, atlasStyles, heading, startLink } from '$lib/server/tourAtlas/frame'
import {
  galleryPath,
  galleryTitle,
  galleryDescription,
  caption,
  photo,
  videos,
  type Video,
} from '$lib/server/arabicAtlas/media'
import { tiers, type Stop } from '$lib/server/arabicAtlas/catalog'
import { arabicTourPath } from '$lib/reading/arabicTour'
import { chapterTime, youtubeWatch, youtubeEmbed, YOUTUBE_EMBED_ORIGIN } from '$lib/cinema/youtube'
import { absoluteUrl } from '$lib/seo/config'
import { escapeXml as esc } from '$lib/seo/xml'

type Page = {
  path: string
  title: string
  description: string
  image: string
  alt: string
  schema: object
  body: string
  start?: number
}
function cards(stops: Stop[]) {
  return stops
    .map(
      (
        s,
      ) => `<figure id="${s.slug}"><a href="${s.path}"><img width="640" height="360" loading="lazy" src="${s.image}" alt="${esc(caption(s))}"></a>
 <figcaption><a href="${s.path}">${esc(s.name)}</a><a href="${esc(s.walk)}">ادخل الجولة</a></figcaption></figure>`,
    )
    .join('')
}
function films() {
  return videos
    .map(
      (v) =>
        `<a href="${v.path}"><img src="/cinema-media/${v.slug}.jpg" alt="" width="1280" height="720"><span><bdi>${chapterTime(v.seconds)}</bdi> · ${v.title}</span></a>`,
    )
    .join('')
}
function gallery(cap?: number): Page | undefined {
  const groups = tiers
    .map((t) => ({ ...t, stops: t.stops.filter((s) => cap === undefined || s.visibleFrom <= cap) }))
    .filter((t) => t.stops.length)
  const stops = groups.flatMap((t) => t.stops)
  if (!stops.length) return
  const links = groups.map((t) => `<a href="#tier-${t.number}">${t.name}</a>`).join('')
  const body = groups
    .map(
      (t) =>
        `<section id="tier-${t.number}"><h2><a href="${t.path}">${t.name}</a></h2><div class="stops">${cards(t.stops)}</div></section>`,
    )
    .join('')
  return {
    path: galleryPath,
    title: galleryTitle,
    description: galleryDescription,
    image: absoluteUrl(stops[0].image),
    alt: caption(stops[0]),
    schema: {
      '@type': 'ImageGallery',
      image: stops.map(photo),
      ...(cap === undefined ? { relatedLink: videos.map((v) => absoluteUrl(v.path)) } : {}),
    },
    body: `<nav class="pills" aria-label="صور الطوابق">${links}</nav>
 ${cap === undefined ? `<h2>شاهد السفينة من الخارج والداخل</h2><div class="stops films">${films()}</div>` : '<p>تُعرض الصور بحسب حدّ القراءة. أُخفيت مقاطع الفيديو لتجنّب الحرق.</p>'}${body}`,
  }
}
function watch(v: Video, start: number): Page {
  const stop = tiers.flatMap((t) => t.stops).find((s) => s.slug === v.destination)!
  const chapters = v.release.chapters.en.map((c, i) => ({
    ...c,
    name: v.markers[i],
    url: absoluteUrl(v.path + '?t=' + c.start),
  }))
  const menu = chapters
    .map(
      (c) => `<a href="${v.path}?t=${c.start}"><bdi>${chapterTime(c.start)}</bdi> · ${c.name}</a>`,
    )
    .join('')
  const selected = chapters.find((c) => c.start === start)?.start ?? 0
  return {
    ...v,
    start: selected,
    image: v.poster,
    alt: v.title,
    schema: {
      '@type': 'VideoObject',
      thumbnailUrl: v.poster,
      embedUrl: v.embed,
      uploadDate: v.release.publishedAt,
      duration: v.release.duration,
      sameAs: youtubeWatch(v.release.id),
      ...(chapters.length
        ? {
            hasPart: chapters.map((c) => ({
              '@type': 'Clip',
              name: c.name,
              startOffset: c.start,
              endOffset: c.end,
              url: c.url,
            })),
          }
        : {}),
    },
    body: `<iframe title="${esc(v.title)}" src="${youtubeEmbed(v.release.id, selected)}" allow="encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
 ${menu ? `<nav class="pills clips" aria-label="مشاهد الفيديو">${menu}</nav>` : ''}
 <p><a href="${youtubeWatch(v.release.id)}">شاهد على يوتيوب</a> · <a href="${galleryPath}">كل الصور والفيديوهات</a></p>
 ${startLink(stop.walk, 'استكشف ' + stop.name + ' في الجولة ثلاثية الأبعاد')}`,
  }
}
function render(p: Page) {
  const url = absoluteUrl(p.path)
  const schema = {
    '@context': 'https://schema.org',
    url,
    name: p.title,
    description: p.description,
    ...p.schema,
  }
  const gallery = p.path === galleryPath
  return `<!doctype html><html lang="ar" dir="rtl"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>${esc(p.title)} | هنتر × هنتر</title><link rel="canonical" href="${url}"><meta name="description" content="${esc(p.description)}">
 <meta property="og:type" content="${gallery ? 'website' : 'video.other'}"><meta property="og:url" content="${url}">
 <meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.description)}">
 <meta property="og:image" content="${esc(p.image)}"><meta property="og:image:alt" content="${esc(p.alt)}">
 <meta name="twitter:card" content="summary_large_image">
 <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
 ${atlasStyles}</head>
 ${atlasHeader({ path: p.path, start: p.start })}
 ${heading(p.title, p.description)}${p.body}</main></body></html>`
}
export function mediaResponse(cap?: number, slug?: string, start = 0) {
  const headers = new Headers({
    'content-type': 'text/html; charset=utf-8',
    'content-language': 'ar',
    vary: 'Cookie',
    'content-security-policy': `default-src 'none'; img-src 'self'; frame-src ${YOUTUBE_EMBED_ORIGIN}; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'`,
  })
  const video = cap === undefined ? videos.find((v) => v.slug === slug) : undefined
  const page = slug === undefined ? gallery(cap) : video && watch(video, start)
  const hidden = cap !== undefined || !page
  headers.set('cache-control', hidden ? 'private, no-store' : 'public, max-age=3600')
  if (hidden) headers.set('x-robots-tag', 'noindex')
  if (!page)
    return new Response(
      `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>غير متاح</title>${atlasStyles}</head><body class="archive-reader"><main class="archive-inner atlas">${heading('غير متاح', 'المحتوى غير متاح ضمن نطاق القراءة الحالي.')}<a href="${arabicTourPath}">دليل الجولة</a></main></body></html>`,
      { status: 404, headers },
    )
  return new Response(render(page), { headers })
}
