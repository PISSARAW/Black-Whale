import { cards } from './cards'
import { error, type RequestHandler } from '@sveltejs/kit'
import { guides, root, type Guide } from '$lib/server/arabicGuides/catalog'
import { variants } from '$lib/server/arabicGuides/discovery'
import { absoluteUrl, SITE_NAME, DEFAULT_IMAGE } from '$lib/seo/config'
import { escapeXml as esc } from '$lib/seo/xml'
import { readSpoilerLimit } from '$lib/server/spoiler'
import styles from '../../black-whale/guide.css?raw'

const title = 'أدلة هنتر × هنتر بالعربية'
const intro =
  'اختر موضوعًا أو راجع فصلًا بعينه. تميّز الأدلة بين أحداث المانغا وفرضيات القرّاء وقواعد الألعاب.'
const urlOf = (guide: Guide) => root + '/' + guide.slug
const anchor = (path: string, label: string) => `<a href="${esc(path)}">${esc(label)}</a>`
const theories = new Map([
  [370, 'silent-majority-kurapika'],
  [410, 'beyond-no-royal-child'],
])

function source(slug: string, n?: number) {
  if (!n) return undefined
  if (slug === 'theories') return '/ar/theories/' + theories.get(n)
  if (slug !== 'chapters') return root + '/chapters#ch-' + n
  if (n >= 359) return '/ar/black-whale#ch-' + n
  return 'https://www.viz.com/shonenjump/chapters/hunter-x-hunter'
}

export function answers(g: Guide, limit: number) {
  return g.entries
    .map(([name, text, chapter], index) => {
      const id = g.slug === 'chapters' ? 'ch-' + chapter : 'entry-' + index
      const ref = source(g.slug, chapter)
      return {
        name,
        text,
        chapter,
        id,
        url: absoluteUrl(urlOf(g) + '#' + id),
        source: ref ? absoluteUrl(ref) : undefined,
      }
    })
    .filter((row) => row.chapter === undefined || row.chapter <= limit)
}

function entry(row: ReturnType<typeof answers>[number], slug: string) {
  const label = slug === 'theories' ? 'مصدر الفرضية' : 'مرجع الفصل'
  const ref = row.source ? anchor(row.source, label + ' ' + row.chapter) : ''
  const body = `<p>${esc(row.text)}</p>${ref}`
  const heading = esc(row.name)
  const content =
    slug === 'nen-academy'
      ? `<details><summary>${heading}</summary>${body}</details>`
      : `<h2>${heading}</h2>${body}`
  return `<li id="${row.id}">${content} ${anchor('#' + row.id, 'رابط مباشر')}</li>`
}

function article(g: Guide, limit: number) {
  const rows = answers(g, limit)
  const jump =
    g.slug === 'chapters'
      ? rows
          .filter((r) => Number(r.chapter) % 10 === 0)
          .map((r) => anchor('#' + r.id, r.name))
          .join(' · ')
      : ''
  return `<nav>${jump}</nav>
 ${rows.length ? '<ol>' + rows.map((row) => entry(row, g.slug)).join('') + '</ol>' : '<p>لا توجد تفاصيل ضمن حدّ قراءتك.</p>'}
 ${g.slug === 'greed-island' ? cardList() : ''}
 <h2>تابع الاستكشاف</h2><nav>${g.links.map(([url, label]) => anchor(url, label)).join(' · ')}</nav>
 <details><summary>صيغ أخرى للبحث</summary>${variants[g.slug].map(esc).join(' · ')}</details>`
}

function navigation(g?: Guide) {
  return guides
    .filter((item) => item !== g)
    .map(
      (item) =>
        `<li>${anchor(urlOf(item), item.title)}${g ? '' : '<p>' + esc(item.summary) + '</p>'}</li>`,
    )
    .join('')
}

function cardList() {
  return (
    '<h2>فهرس الخانات المئة</h2><p>الأسماء ترجمة اجتهادية. اختر رقم البطاقة لقراءة خصائصها بالفرنسية.</p><ul>' +
    cards
      .map((c) => `<li id="card-${c.id}">${anchor(c.url, c.id + ' · ' + c.name)}</li>`)
      .join('') +
    '</ul>'
  )
}

function metadata(g?: Guide) {
  if (!g) return { name: title, description: intro, url: absoluteUrl(root) }
  return { name: g.title, description: g.summary, url: absoluteUrl(urlOf(g)) }
}

function html(g: Guide | undefined, limit: number) {
  const { name, description, url } = metadata(g)
  const menu = navigation(g)
  const schema = {
    '@context': 'https://schema.org',
    '@type': g ? 'Article' : 'CollectionPage',
    name,
    headline: name,
    description,
    url,
    inLanguage: 'ar',
    isPartOf: g ? { '@id': absoluteUrl(root) } : undefined,
    hasPart: g
      ? answers(g, limit).map((r) => ({
          '@type': 'WebPageElement',
          name: r.name,
          url: r.url,
          text: r.text,
          citation: r.source,
        }))
      : guides.map((item) => ({
          '@type': 'Article',
          name: item.title,
          url: absoluteUrl(urlOf(item)),
        })),
  }
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>${esc(name)} · ${SITE_NAME}</title><meta name="description" content="${esc(description)}">
 <link rel="canonical" href="${url}"><link rel="alternate" type="application/json" href="${absoluteUrl(root + '/answers.json')}">
 <meta property="og:title" content="${esc(name)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${DEFAULT_IMAGE}">
 <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
 <style>${styles} ol{grid-template-columns:1fr} ol h2{line-height:1.55;margin:0 0 .5rem} ol a{color:var(--gold);margin-inline-end:1rem} li:target{outline:2px solid var(--gold)} li{scroll-margin:1rem} main{max-width:52rem;margin:auto}summary{cursor:pointer}</style></head>
 <body><header class="brand">${anchor('/', SITE_NAME)}${anchor(root, title)}</header>
 <main><h1>${esc(name)}</h1><p class="intro">${esc(description)}</p>
 <nav>${anchor('/ar/black-whale', 'ضبط حدّ القراءة')} · ${anchor('/ar/black-whale/tour', 'جولة في الحوت الأسود')}</nav>
 <p>${limit < 420 ? 'القراءة حتى الفصل ' + limit : 'تنبيه: تشمل الأدلة أحداثًا حتى الفصل 420.'}</p>
 ${g ? article(g, limit) + '<h2>أدلة أخرى</h2>' : ''}<ul>${menu}</ul>
 <footer>دليل غير رسمي من إعداد المعجبين · Hunter × Hunter © Yoshihiro Togashi / Shueisha
 ${anchor('/ar/llms.txt', 'فهرس المصادر')} · ${anchor(root + '/answers.json', 'JSON')}</footer></main></body></html>`
}

export function serve(json = false): RequestHandler {
  return ({ params, cookies }) => {
    const g = guides.find((item) => item.slug === params.topic)
    if (params.topic && !g) error(404)
    const cap = readSpoilerLimit(cookies)
    const limit = Math.min(420, cap ?? 420)
    const body = json
      ? JSON.stringify({
          language: 'ar',
          through: limit,
          guides: guides.map((item) => ({
            title: item.title,
            url: absoluteUrl(urlOf(item)),
            topic: item.slug,
            cards: item.slug === 'greed-island' ? cards : undefined,
            answers: answers(item, limit),
          })),
        })
      : html(g, limit)
    return new Response(body, {
      headers: {
        'content-type': (json ? 'application/json' : 'text/html') + '; charset=utf-8',
        'content-language': 'ar',
        'x-content-type-options': 'nosniff',
        'content-security-policy':
          "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
        'cache-control': cap === undefined ? 'public, max-age=3600' : 'private, no-store',
        vary: 'Cookie',
        ...(json || cap !== undefined ? { 'x-robots-tag': 'noindex' } : {}),
      },
    })
  }
}
