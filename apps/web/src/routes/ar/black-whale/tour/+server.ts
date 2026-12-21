import { sharePath, shareTitle } from '$lib/server/arabicAtlas/share'
import { dialectLinks, shipNames } from '$lib/server/arabicAtlas/variants'
import { alternateLinks, citeLinks, overview } from '$lib/server/arabicAtlas/citations'
import { galleryPath, galleryTitle } from '$lib/server/arabicAtlas/media'
import { faqPath } from '$lib/server/arabicAtlas/questions'
import { tierMenu } from './atlas'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { Cookies } from '@sveltejs/kit'
import {
  arabicTourPath,
  arabicTourTitle as title,
  arabicTourDescription as description,
} from '$lib/reading/arabicTour'
import { absoluteUrl, SITE_NAME } from '$lib/seo/config'
import { TOUR_MODE_PATHS } from '$lib/tour/modePaths'
import { escapeXml } from '$lib/seo/xml'
import base from '../../../black-whale/guide.css?raw'
import styles from './tour.css?raw'

const freeWalk = '/ar' + TOUR_MODE_PATHS.free
const url = absoluteUrl(arabicTourPath)
const stops = [
  ['tier-1-queens-corridor-port', 'ممرّ الملكات'],
  ['tier-2-vip-quarters', 'أجنحة كبار الشخصيات'],
  ['tier-3-central-hospital-clinic', 'عيادة المستشفى المركزي'],
  ['tier-4-general-area-center-north', 'المنطقة العامة وسط الطابق'],
  ['tier-5-warehouse', 'المستودع'],
].map(([id, label], index) => ({
  name: `الطابق ${index + 1} · ${label}`,
  href: freeWalk + '&space=' + id,
  image: '/photos/rooms/' + id + '.webp',
}))

const schema = (limit: number) => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: title,
  description,
  url,
  inLanguage: 'ar',
  about: {
    '@type': 'WebApplication',
    '@id': absoluteUrl(freeWalk) + '#tour',
    name: SITE_NAME,
    alternateName: ['Black Whale 01 3D Tour', ...shipNames.map((name) => 'جولة ' + name)],
    description: overview,
    url: absoluteUrl(freeWalk),
    inLanguage: 'ar',
    applicationCategory: 'EntertainmentApplication',
  },
  isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: absoluteUrl('/') },
  mainEntity: {
    '@type': 'ItemList',
    itemListElement:
      limit < 359
        ? []
        : stops.map(({ name, href, image }, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name,
            url: absoluteUrl(href),
            image: absoluteUrl(image),
          })),
  },
})
const cards = stops
  .map(
    ({ name, href, image }) =>
      `<a href="${escapeXml(href)}"><img width="640" height="360" src="${image}" alt="${name}"><span>${name}</span></a>`,
  )
  .join('')
const html = (limit: number) => `<!doctype html><html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · ${SITE_NAME}</title><link rel="canonical" href="${url}">
${alternateLinks}
<meta name="description" content="${description}">
<meta property="og:title" content="${title}"><meta property="og:type" content="website">
<meta property="og:description" content="${description}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${absoluteUrl(stops[0].image)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(schema(limit)).replaceAll('<', '\\u003c')}</script>
<style>${base}\n${styles}</style></head><body>
<header class="brand"><a href="/" dir="ltr">${SITE_NAME}</a><a href="/ar/black-whale/map">خريطة السفينة</a></header>
<main><p class="kicker" dir="ltr">Hunter × Hunter / Black Whale 01</p>
<h1>جولة افتراضية داخل سفينة الحوت الأسود</h1>
<p class="intro">${overview}</p>
<a class="start" href="${freeWalk}">ابدأ الجولة الحرة ثلاثية الأبعاد</a>
<p>الجولة بالعربية. يمكنك أيضًا <a href="${TOUR_MODE_PATHS.free}" hreflang="en">الدخول بالإنجليزية</a> أو <a href="/fr${TOUR_MODE_PATHS.free}" hreflang="fr">الدخول بالفرنسية</a>.</p>
${limit >= 359 ? `<p><a href="${galleryPath}">${galleryTitle}</a></p>` : ''}
<p><a href="${faqPath}">أسئلة وأجوبة عن الزيارة والطوابق</a></p>
${tierMenu(limit)}
${
  limit < 359
    ? ''
    : `<h2>من أين تريد أن تبدأ؟</h2>
<p>اختر صورة للدخول مباشرة إلى المكان. جرّب الانتقال من ممرّ الملكات إلى المستودع لتقارن بين المساحات المخصّصة للعائلة الملكية وتلك المخصّصة للبضائع.</p>
<div class="stops">${cards}</div>`
}
<h2>كيف أتجوّل داخل السفينة؟</h2>
<p><strong>على الجوال</strong> حرّك عصا التحكّم أسفل اليسار للمشي واسحب بإصبعك لتغيير اتجاه النظر. استخدم زرّ الباب للدخول.</p>
<p><strong>على الكمبيوتر</strong> انقر داخل المشهد وتحرك بالأسهم أو بمفاتيح <bdi>W A S D</bdi>. حرّك الفأرة للنظر حولك واضغط على <bdi>E</bdi> عند الدرج لتغيير الطابق. افتح الخريطة بمفتاح <bdi>M</bdi> وابحث عن غرفة باستخدام <bdi>Ctrl + K</bdi> أو <bdi>⌘ + K</bdi>.</p>
<h2>هل تطابق سفينة بلاك ويل ما رسمه توغاشي؟</h2>
<p>هذه نسخة ثلاثية الأبعاد غير رسمية من صنع المعجبين لسفينة القارة المظلمة في أرك حرب الخلافة. تستند إلى مخططات المانغا ولوحاتها، وبعض التفاصيل اجتهاد لتوصيل الأماكن ببعضها. اضغط على <bdi>L</bdi> لعرض الأدلة أو راجع <a href="/tour/sources" hreflang="en">مصادر إعادة البناء</a>.</p>
<h2>هل تحتوي الجولة على حرق للأحداث؟</h2>
<p>قد تكشف الجولة تفاصيل من فصول لاحقة. لتجنّب الحرق، اضبط حدّ القراءة في <a href="/ar/black-whale">دليل الرحلة بالعربية</a> حتى الفصل الذي وصلت إليه.</p>
${dialectLinks()}
<p><a href="${sharePath}#tour">${shareTitle}</a></p>
<p><a href="/ar/guides">أدلة هنتر بالعربية</a></p>${citeLinks}</main><footer dir="ltr">Hunter × Hunter © Yoshihiro Togashi / Shueisha · Explore Black Whale</footer></body></html>`

export function GET(event?: { cookies: Cookies }) {
  const cap = event ? readSpoilerLimit(event.cookies) : undefined
  return new Response(html(cap ?? Infinity), {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'content-language': 'ar',
      vary: 'Cookie',
      ...(cap === undefined ? {} : { 'x-robots-tag': 'noindex' }),
      'cache-control': cap === undefined ? 'public, max-age=3600' : 'private, no-store',
      'content-security-policy':
        "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
    },
  })
}
