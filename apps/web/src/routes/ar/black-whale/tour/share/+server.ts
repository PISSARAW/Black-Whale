import type { RequestHandler } from './$types'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { arabicTourPath } from '$lib/reading/arabicTour'
import { absoluteUrl, SITE_NAME } from '$lib/seo/config'
import { escapeXml as esc } from '$lib/seo/xml'
import {
  formats,
  shareGroups,
  sharePath,
  shareTitle,
  type Resource,
} from '$lib/server/arabicAtlas/share'
import base from '../../../../black-whale/guide.css?raw'
import tour from '../tour.css?raw'
import css from './share.css?raw'

const description =
  'اختر دليلًا أو مكانًا من سفينة بلاك ويل وانسخ رابطًا لوصف فيديو أو نقاش أو مقالة عن هنتر × هنتر.'
function item(resource: Resource) {
  const blocks = formats(resource)
    .map(
      ([label, value]) => `<div class="snippet"><label><bdi>${label}</bdi>
 <textarea readonly rows="${label === 'الرابط' ? 2 : 3}" dir="auto">${esc(value)}</textarea></label>
 <button type="button" hidden>نسخ</button></div>`,
    )
    .join('')
  return `<details id="${resource.id}"><summary>${esc(resource.title)}</summary>
 <a href="${resource.path}">معاينة الصفحة</a>${blocks}</details>`
}
function page(cap?: number) {
  const groups = shareGroups(cap)
  const url = absoluteUrl(sharePath)
  const links = groups.map((g) => `<a href="#${g.id}">${g.name}</a>`).join('')
  const body = groups
    .map((g) => `<section id="${g.id}"><h2>${g.name}</h2>${g.items.map(item).join('')}</section>`)
    .join('')
  return `<!doctype html><html lang="ar" dir="rtl"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>${shareTitle} | ${SITE_NAME}</title><link rel="canonical" href="${url}">
 <meta name="description" content="${description}"><meta property="og:url" content="${url}">
 <meta property="og:title" content="${shareTitle}"><meta property="og:description" content="${description}">
 <meta property="og:image" content="${absoluteUrl('/og-default.png')}">
 <style>${base}\n${tour}\n${css}</style><script src="/arabic-share.js" defer></script></head>
 <body><header class="brand"><a href="/" dir="ltr">${SITE_NAME}</a><a href="${arabicTourPath}">دليل الجولة</a></header>
 <main><h1>${shareTitle}</h1><p class="intro">${description}</p>
 <p>هذه إعادة بناء من صنع المعجبين. عند مناقشة حدث في القصة، اذكر الفصل الأصلي من مانغا يوشيهيرو توغاشي. قد تختلف الأماكن المعروضة حسب <a href="/ar/black-whale">حدّ القراءة</a> لدى كل قارئ.</p>
 <nav aria-label="اختر القسم">${links}</nav>${body}
 <output role="status" aria-live="polite"></output></main></body></html>`
}
export const GET: RequestHandler = ({ cookies }) => {
  const cap = readSpoilerLimit(cookies)
  return new Response(page(cap), {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'content-language': 'ar',
      vary: 'Cookie',
      'cache-control': cap === undefined ? 'public, max-age=3600' : 'private, no-store',
      ...(cap === undefined ? {} : { 'x-robots-tag': 'noindex' }),
      'content-security-policy':
        "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
    },
  })
}
