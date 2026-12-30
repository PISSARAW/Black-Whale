import type { GuideCreators } from './creators.server'
import {
  archiveFooter,
  archiveHeader,
  documentStyles,
  languageLink,
  marks,
  tourLink,
} from '$lib/archive/document.server'
import ship from '../about/ship.svg?raw'
import { mapEditions } from '$lib/server/mapEditions'
import { guideAlternates } from '$lib/reading/guideLanguages'
import { editions, type Guide } from '$lib/server/readingGuide'
import { absoluteUrl, SITE_NAME } from '$lib/seo/config'
import { escapeXml as esc } from '$lib/seo/xml'
import styles from './guide.css?inline'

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

function navigation({ edition: { copy, path, code } }: Guide) {
  return archiveHeader({
    code,
    label: copy.label,
    tools: `<a href="${path}.txt">${esc(copy.text)} ↓</a>`,
    languages: editions
      .map((item) => languageLink({ ...item, label: item.copy.label }, code))
      .join(''),
  })
}

function cover({ edition: { copy, code }, chapters }: Guide) {
  const map = mapEditions.find((item) => item.code === code)!
  const first = chapters[0]?.number
  const last = chapters.at(-1)?.number
  const start = first
    ? `<a class="ar-primary document-link" href="#ch-${first}">${esc(copy.chapter)} <bdi>${first}${last === first ? '' : ' – ' + last}</bdi> ↓</a>`
    : ''
  return `<section class="document-hero">
    <div><small dir="ltr" class="ar-tag">Hunter × Hunter / Black Whale 01</small>
    <h1>${esc(copy.title)}</h1><p>${esc(copy.description)}</p>${start}
    <a class="document-link" href="${map.path}">${marks.map} <span>${esc(map.copy.title)} · ${esc(map.copy.graph)}</span></a>
    ${tourLink(code)}</div>
    <div class="blueprint">${ship}</div>
  </section>`
}

function controls({ edition: { copy, path }, limit, chapters }: Guide) {
  return `<form action="/spoiler-limit" method="post">
 <input type="hidden" name="redirectTo" value="${path}">
 <label for="reading-limit">${marks.shield} ${esc(copy.limit)}</label>
 <div><input id="reading-limit" type="number" dir="ltr" name="chapter" min="0" required value="${limit ?? chapters.at(-1)?.number ?? ''}">
 <button class="ar-primary">${esc(copy.apply)}</button>
 ${limit === undefined ? '' : `<button name="intent" value="clear" formnovalidate>${esc(copy.clear)}</button>`}</div></form>`
}

function chapterList({ chapters, edition: { copy } }: Guide, creators: GuideCreators) {
  if (!chapters.length) return `<p class="empty">${esc(copy.empty)}</p>`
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
  <p>${esc(note)}</p>${creators.get('/chapters/' + number) ?? ''}</li>`,
    )
    .join('')
  return `<div class="reading">${questions ? `<section><h2>${esc(copy.questionsLabel)}</h2><ul>${questions}</ul></section>` : ''}
 <ol>${notes}</ol></div>`
}

function directory({ people, edition: { copy, code } }: Guide, creators: GuideCreators) {
  if (!people.length) return ''
  const entries = people
    .map(
      ({ id, variants }) =>
        `<li><a href="${code === 'fr' ? '/fr' : ''}/characters/${encodeURIComponent(id)}">${variants.map((v) => '<bdi>' + esc(v) + '</bdi>').join(' · ')}</a>${creators.get('/characters/' + encodeURIComponent(id)) ?? ''}</li>`,
    )
    .join('')
  return `<details class="directory"><summary>${esc(copy.namesLabel)} · ${people.length} (${code === 'fr' ? 'FR' : 'EN'})</summary><ul>${entries}</ul></details>`
}

export function guideHtml(guide: Guide, creators: GuideCreators = new Map()) {
  const { tag, copy } = guide.edition
  return `<!doctype html><html lang="${tag}" dir="${tag === 'ar' ? 'rtl' : 'ltr'}">
 <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 ${metadata(guide)}${documentStyles(styles)}</head>
 <body class="archive-reader" data-archive-view="voyage">${navigation(guide)}
 <div class="archive-inner"><main>${cover(guide)}
 <div class="reading-controls">${controls(guide)}${directory(guide, creators)}</div>
 ${chapterList(guide, creators)}</main>
 ${archiveFooter(`<a href="${esc(copy.url)}" rel="noreferrer">${esc(copy.reference)}</a>`)}</div></body></html>`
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
