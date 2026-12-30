import { atlasHeader, atlasStyles, heading, startLink } from '$lib/server/tourAtlas/frame'
import { sharePath } from '$lib/server/arabicAtlas/share'
import { caption, photo, galleryPath } from '$lib/server/arabicAtlas/media'
import { faqPath } from '$lib/server/arabicAtlas/questions'
import { tiers, type Tier, type Stop } from '$lib/server/arabicAtlas/catalog'
import { arabicTourPath } from '$lib/reading/arabicTour'
import { absoluteUrl, SITE_NAME } from '$lib/seo/config'
import { escapeXml as esc } from '$lib/seo/xml'

export function tierMenu(limit = Infinity) {
  const links = tiers
    .filter((t) => t.visibleFrom <= limit)
    .map((t) => `<a href="${t.path}">${t.name}</a>`)
  return links.length ? `<nav class="pills" aria-label="أدلة الطوابق">${links.join('')}</nav>` : ''
}

function available(tier: Tier, limit: number) {
  return tier.stops.filter((s) => s.visibleFrom <= limit)
}

function card(stop: Stop) {
  return `<a href="${stop.path}"><img width="640" height="360" src="${stop.image}" alt="${esc(caption(stop))}" loading="lazy"><span><strong>${esc(stop.name)}</strong>${esc(stop.description)}</span></a>`
}
function visit(stop: Stop) {
  return startLink(stop.walk, `ادخل ${stop.name} بالجولة ثلاثية الأبعاد`)
}
function room(stop: Stop) {
  const chapter =
    stop.chapter >= 359
      ? `<a href="/ar/black-whale#ch-${stop.chapter}">دليل الفصل ${stop.chapter}</a> · `
      : ''
  return `<article class="room-view"><div><h2>ما الذي يمكنك ملاحظته؟</h2><p>${esc(stop.look)}</p>
 ${visit(stop)}</div><img src="${stop.image}" width="640" height="360" alt="${esc(caption(stop))}"></article>
 <section class="evidence"><h2>ما مصدر هذا التصميم؟</h2><p>${esc(stop.evidence)}</p>
 <p>${chapter}<a href="/tour/sources#rooms" hreflang="en">سجلّ مصادر الغرف بالإنجليزية</a></p></section>`
}

function schema(tier: Tier, stop: Stop | undefined, visible: Stop[]) {
  const page = stop ?? tier
  const trail = [{ name: 'جولة الحوت الأسود', path: arabicTourPath }, tier, ...(stop ? [stop] : [])]
  const mainEntity = stop
    ? {
        '@type': 'VirtualLocation',
        name: stop.name,
        url: absoluteUrl(stop.walk),
        description: stop.description,
        image: photo(stop),
      }
    : {
        '@type': 'ItemList',
        numberOfItems: visible.length,
        itemListElement: visible.map((s, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: s.name,
          url: absoluteUrl(s.path),
        })),
      }
  return {
    '@context': 'https://schema.org',
    '@type': stop ? 'WebPage' : 'CollectionPage',
    inLanguage: 'ar',
    url: absoluteUrl(page.path),
    name: page.name,
    description: page.description,
    isPartOf: { '@type': 'WebPage', url: absoluteUrl(stop ? tier.path : arabicTourPath) },
    primaryImageOfPage: photo(stop ?? visible[0]),
    mainEntity,
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: trail.map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: s.name,
        item: absoluteUrl(s.path),
      })),
    },
  }
}

function relatedLinks(tier: Tier, stop?: Stop) {
  return `<p><a href="${sharePath}#${stop?.slug ?? 'tier-' + tier.number}">انسخ رابط هذا المكان لمشاركته</a></p>
 <p><a href="${galleryPath}#${stop?.slug ?? 'tier-' + tier.number}">صور ${esc((stop ?? tier).name)}</a></p>
 <p><a href="${faqPath}#${stop ? stop.slug + '-description' : 'tier-' + tier.number}">أسئلة وأجوبة عن ${esc((stop ?? tier).name)}</a></p>
`
}

function render(tier: Tier, stop: Stop | undefined, limit: number) {
  const visible = available(tier, limit)
  const page = stop ?? tier
  const url = absoluteUrl(page.path)
  const name = stop ? stop.name + ' في ' + tier.name : tier.name + ' من سفينة الحوت الأسود'
  const title = esc(name) + ' | ' + (stop ? 'الحوت الأسود · ' : '') + 'هنتر × هنتر'
  const cover = stop ?? visible[0]
  const image = absoluteUrl(cover.image)
  const others = visible.filter((s) => s !== stop)
  const trail = stop ? `<a href="${tier.path}">${tier.name}</a>` : ''
  const cards = others.length
    ? `<h2>${stop ? 'أماكن أخرى في هذا الطابق' : 'اختر مكانًا لاستكشافه'}</h2><div class="stops">${others.map(card).join('')}</div>`
    : ''
  return `<!doctype html><html lang="ar" dir="rtl"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>${title}</title><link rel="canonical" href="${url}"><meta name="description" content="${esc(page.description)}">
 <meta property="og:title" content="${title}"><meta property="og:type" content="website">
 <meta property="og:description" content="${esc(page.description)}"><meta property="og:url" content="${url}">
 <meta property="og:image" content="${image}"><meta property="og:image:alt" content="${esc(caption(cover))}"><meta property="og:site_name" content="${SITE_NAME}">
 <meta name="twitter:card" content="summary_large_image">
 <script type="application/ld+json">${JSON.stringify(schema(tier, stop, visible)).replaceAll('<', '\\u003c')}</script>
 ${atlasStyles}</head>
 ${atlasHeader({ path: page.path, limit })}
 <nav class="crumbs" aria-label="مسار التصفح"><a href="${arabicTourPath}">جولة الحوت الأسود</a>${trail}</nav>
 ${heading(name, page.description, 'Black Whale 01 / 0' + tier.number)}
 ${stop ? room(stop) : visit(visible[0])}${cards}
<div class="tour-links">${relatedLinks(tier, stop)}</div>
 <h2>استكشف طوابق السفينة</h2>${tierMenu(limit)}
 <p>هذه جولة غير رسمية من صنع المعجبين. لضبط حدّ القراءة افتح <a href="/ar/black-whale">دليل الفصول</a>.</p>
 </main><footer class="archive-inner" dir="ltr">Hunter × Hunter © Yoshihiro Togashi / Shueisha · ${SITE_NAME}</footer></body></html>`
}

export function atlasResponse(path: string, cap?: number) {
  const limit = cap ?? Infinity
  const headers = new Headers({
    'content-type': 'text/html; charset=utf-8',
    'content-language': 'ar',
    vary: 'Cookie',
    'cache-control': cap === undefined ? 'public, max-age=3600' : 'private, no-store',
    'content-security-policy':
      "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
  })
  if (cap !== undefined) headers.set('x-robots-tag', 'noindex')
  for (const tier of tiers) {
    if (tier.visibleFrom > limit) continue
    const stop = available(tier, limit).find((s) => s.path === path)
    if (tier.path === path || stop) return new Response(render(tier, stop, limit), { headers })
  }
  headers.set('x-robots-tag', 'noindex')
  return new Response(
    `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>غير متاح</title>${atlasStyles}</head><body class="archive-reader"><main class="archive-inner atlas">${heading('غير متاح', 'هذا المكان غير متاح ضمن نطاق القراءة الحالي.')}<a href="${arabicTourPath}">العودة إلى الجولة</a></main></body></html>`,
    { status: 404, headers },
  )
}
