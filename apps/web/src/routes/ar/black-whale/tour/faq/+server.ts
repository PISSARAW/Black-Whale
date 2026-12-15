import { alternateLinks, citeLinks } from '$lib/server/arabicAtlas/citations'
import type { RequestHandler } from './$types'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { faqPath, faqTitle, visibleSections, type Entry } from '$lib/server/arabicAtlas/questions'
import { arabicTourPath } from '$lib/reading/arabicTour'
import { absoluteUrl, SITE_NAME, DEFAULT_IMAGE } from '$lib/seo/config'
import { escapeXml as esc } from '$lib/seo/xml'
import base from '../../../../black-whale/guide.css?raw'
import styles from '../tour.css?raw'
import faq from './faq.css?raw'

const url = absoluteUrl(faqPath)
const description =
  'تعرّف على طريقة زيارة بلاك ويل من الجوال والكمبيوتر، وابحث عن الغرف والطوابق ومصادر تصميمها في مانغا هنتر × هنتر.'
function schema(entries: Entry[]) {
  const mainEntity = entries.map(({ id, question, answer, link, chapter }) => ({
    '@type': 'Question',
    url: url + '#' + id,
    name: question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: answer,
      inLanguage: 'ar',
      ...(chapter === null ? {} : { citation: absoluteUrl(link) }),
    },
  }))
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url,
    name: faqTitle,
    inLanguage: 'ar',
    mainEntity,
  }).replaceAll('<', '\\u003c')
}
function label(link: string) {
  if (link.startsWith('/ar/tour')) return 'ابدأ الجولة'
  if (link === '/ar/black-whale/map') return 'خريطة السفينة'
  if (link === '/ar/black-whale') return 'دليل الفصول'
  if (link === '/tour/sources') return 'المصادر بالإنجليزية'
  return link === arabicTourPath ? 'دليل الجولة' : 'دليل المكان'
}
function article({ id, question, answer, link }: Entry) {
  const more = link === faqPath ? '' : `<a href="${esc(link)}">${label(link)}</a>`
  return `<article id="${id}"><h3><a href="#${id}">${esc(question)}</a></h3><p>${esc(answer)}</p>${more}</article>`
}
function page(limit: number) {
  const groups = visibleSections(limit)
  const entries = groups.flatMap((s) => s.items)
  const menu = groups
    .map((s) => `<a href="#${s.id}">${s.title} <bdi>${s.items.length}</bdi></a>`)
    .join('')
  const body = groups
    .map(
      (s) =>
        `<section id="${s.id}"><h2>${s.title}</h2>${s.items.map(article).join('')}<a href="#index">العودة إلى الفهرس ↑</a></section>`,
    )
    .join('')
  return `<!doctype html><html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${faqTitle} | هنتر × هنتر</title><link rel="canonical" href="${url}">
${alternateLinks}
<meta name="description" content="${description}"><meta property="og:type" content="website">
<meta property="og:title" content="${faqTitle}"><meta property="og:url" content="${url}">
<meta property="og:description" content="${description}"><meta property="og:image" content="${DEFAULT_IMAGE}">
<script type="application/ld+json">${schema(entries)}</script><style>${base}\n${styles}\n${faq}</style></head>
<body><header class="brand"><a href="/" dir="ltr">${SITE_NAME}</a><a href="${arabicTourPath}">دليل الجولة</a></header>
<main><p class="kicker" dir="ltr">BLACK WHALE 01 / FAQ</p><h1>${faqTitle}</h1>
<p class="intro">${description}</p>
<p>عدد الأسئلة المتاحة الآن <bdi>${entries.length}</bdi> · <a href="/ar/black-whale">ضبط حدّ القراءة</a></p>
<nav id="index" aria-label="فهرس الأسئلة">${menu}</nav>${body}${citeLinks}</main></body></html>`
}
export const GET: RequestHandler = ({ cookies }) => {
  const cap = readSpoilerLimit(cookies)
  return new Response(page(cap ?? Infinity), {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'content-language': 'ar',
      vary: 'Cookie',
      'content-security-policy':
        "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
      'cache-control': cap === undefined ? 'public, max-age=3600' : 'private, no-store',
      ...(cap === undefined ? {} : { 'x-robots-tag': 'noindex' }),
    },
  })
}
