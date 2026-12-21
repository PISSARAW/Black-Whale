import { arabicTourLink } from '$lib/reading/arabicTour'
import { mapEditions } from '$lib/server/mapEditions'
import { guideAlternates } from '$lib/reading/guideLanguages'
import { editions, type Guide } from '$lib/server/readingGuide'
import { absoluteUrl, SITE_NAME } from '$lib/seo/config'
import { escapeXml as esc } from '$lib/seo/xml'
import styles from './guide.css?raw'

const repo = 'https://github.com/PISSARAW/Black-Whale'
const license = 'https://creativecommons.org/licenses/by/4.0/'
const credit = 'Hunter × Hunter © Yoshihiro Togashi / Shueisha'

function metadata({ edition, chapters }: Guide) {
  const { copy, tag, path } = edition
  const url = absoluteUrl(path)
  const title = esc(copy.title + ' · ' + SITE_NAME)
  const alternates = guideAlternates
    .map((item) => `<link rel="alternate" hreflang="${item.tag}" href="${absoluteUrl(item.path)}">`)
    .join('\n')
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: copy.title,
    description: copy.description,
    inLanguage: tag,
    url,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: chapters.length,
      itemListElement: chapters.map(({ number, note }, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: url + '#ch-' + number,
        name: copy.chapter + ' ' + number + ' · ' + note,
      })),
    },
  }
  return `<title>${title}</title><meta name="description" content="${esc(copy.description)}">
 <link rel="canonical" href="${url}">${alternates}
 <link rel="alternate" type="text/plain" href="${url}.txt">
 <meta property="og:title" content="${title}"><meta property="og:url" content="${url}">
 <meta property="og:description" content="${esc(copy.description)}">
 <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`
}

function navigation({ edition, limit, chapters }: Guide) {
  const { copy, path, code } = edition
  const map = mapEditions.find((item) => item.code === code)!
  const menu = editions
    .map(
      (item) =>
        `<a lang="${item.tag}" hreflang="${item.tag}" dir="auto" href="${item.path}" ${item.code === code ? 'aria-current="page"' : ''}>${esc(item.copy.label)}</a>`,
    )
    .join('')
  return `<header><div class="brand"><a href="${code === 'fr' ? '/fr' : '/'}">${SITE_NAME}</a><a href="${path}.txt">${esc(copy.text)}</a></div>
 <nav>${menu}</nav></header>
 <main><p class="kicker" dir="ltr">Hunter × Hunter / Black Whale 01</p>
 <h1>${esc(copy.title)}</h1><p class="intro">${esc(copy.description)}</p>
 <p><a href="${map.path}">${esc(map.copy.title)} · ${esc(map.copy.graph)}</a></p>
 ${code === 'pt-br' ? '<p><a href="/pt-br/black-whale/tour">Visita virtual ao Black Whale em 3D</a></p>' : code === 'es' ? '<p><a href="/es/black-whale/tour">Visita virtual al Black Whale en 3D</a></p>' : code === 'ar' ? arabicTourLink : ''}
 <form action="/spoiler-limit" method="post">
 <input type="hidden" name="redirectTo" value="${path}">
 <label>${esc(copy.limit)} <input type="number" dir="ltr" name="chapter" min="0" required value="${limit ?? chapters.at(-1)?.number ?? ''}"></label>
 <button>${esc(copy.apply)}</button>
 ${limit === undefined ? '' : `<button name="intent" value="clear" formnovalidate>${esc(copy.clear)}</button>`}</form>`
}

function chapterList({ chapters, edition: { copy } }: Guide) {
  if (!chapters.length) return `<p>${esc(copy.empty)}</p>`
  const questions = chapters
    .map(({ number, question }) =>
      question ? `<li><a href="#ch-${number}"><bdi>${number}</bdi> ${esc(question)}</a></li>` : '',
    )
    .join('')
  const notes = chapters
    .map(
      ({ number, note }) =>
        `<li id="ch-${number}"><div><a href="#ch-${number}">${esc(copy.chapter)} <bdi>${number}</bdi></a>
  <span dir="ltr"><a href="/chapters/${number}" hreflang="en">EN</a> · <a href="/fr/chapters/${number}" hreflang="fr">FR</a></span></div>
  <p>${esc(note)}</p></li>`,
    )
    .join('')
  return `${questions ? `<section><h2>${esc(copy.questionsLabel)}</h2><ul>${questions}</ul></section>` : ''}
 <ol>${notes}</ol>`
}

function directory({ people, edition: { copy, code } }: Guide) {
  if (!people.length) return ''
  const entries = people
    .map(
      ({ id, variants }) =>
        `<li><a href="${code === 'fr' ? '/fr' : ''}/characters/${encodeURIComponent(id)}">${variants.map((v) => '<bdi>' + esc(v) + '</bdi>').join(' · ')}</a></li>`,
    )
    .join('')
  return `<details><summary>${esc(copy.namesLabel)} · ${people.length} (${code === 'fr' ? 'FR' : 'EN'})</summary><ul>${entries}</ul></details>`
}

export function guideHtml(guide: Guide) {
  const { tag, copy } = guide.edition
  return `<!doctype html><html lang="${tag}" dir="${tag === 'ar' ? 'rtl' : 'ltr'}">
 <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 ${metadata(guide)}<style>${styles}</style></head>
 <body>${navigation(guide)}${tag === 'ar' ? '<p><a href="/ar/guides">أدلة هنتر بالعربية</a></p>' : ''}${directory(guide)}${chapterList(guide)}</main>
 <footer><a href="${esc(copy.url)}" rel="noreferrer">${esc(copy.reference)}</a>
 <p dir="ltr">${credit} · <a href="${repo}">Ginks</a> · <a href="${license}" rel="license">CC BY 4.0</a></p></footer></body></html>`
}

export function guideText({ edition: { copy, path }, chapters, people }: Guide) {
  const entries = chapters.map(({ number, note, question }) =>
    [
      '## ' + copy.chapter + ' ' + number,
      question,
      note,
      absoluteUrl(path) + '#ch-' + number,
      'EN · ' + absoluteUrl('/chapters/' + number),
      'FR · ' + absoluteUrl('/fr/chapters/' + number),
    ]
      .filter(Boolean)
      .join('\n'),
  )
  const names = people.map(({ variants }) => '- ' + variants.join(' · ')).join('\n')
  return (
    [
      '# ' + copy.title,
      copy.description,
      absoluteUrl(path),
      absoluteUrl(path + '/map.txt'),
      ...entries,
      chapters.length ? '' : copy.empty,
      names ? '## ' + copy.namesLabel + '\n' + names : '',
      copy.reference + ' · ' + copy.url,
      credit,
      'Ginks · ' + repo + ' · ' + license,
    ]
      .filter(Boolean)
      .join('\n\n') + '\n'
  )
}
