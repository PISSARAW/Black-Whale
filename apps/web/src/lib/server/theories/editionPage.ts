import editionStyles from './editionDocument.css?inline'
import { translationFor } from './translations'
import { error, type Cookies } from '@sveltejs/kit'
import { absoluteUrl, DEFAULT_IMAGE, SITE_NAME } from '../../seo/config'
import { escapeXml as esc } from '../../seo/xml'
import { questionSchema, type CitableAnswer } from '../../seo/theoryAnswers'
import { editionContext, editionAnswers } from './editionAnswers'
import { theoryLanguages } from '../../seo/theoryLanguages'
import { theoryLimit } from './readingLimit'
import { editionRows, type Edition } from './editions'

type Row = ReturnType<typeof editionRows>[number]
type Copy = Edition
type Context = { copy: Copy; link: (path: string) => string; tag: string }

function citation(source: Row['sources'][number]) {
  return {
    '@type': 'CreativeWork',
    url: source.url,
    name: source.originalTitle,
    author: { '@type': 'Person', name: source.author },
    datePublished: source.published,
    publisher: { '@type': 'Organization', name: source.platform },
    description: source.credit?.en,
  }
}

function work(row: Row, { link, tag }: Context) {
  return {
    '@type': 'CreativeWork',
    url: link(row.detail),
    name: row.title,
    inLanguage: tag,
    about: 'Hunter × Hunter',
    citation: row.sources.map(citation),
  }
}

function article(row: Row, { link, copy, tag }: Context, profile: boolean) {
  const source = row.sources[0]
  const translate = translationFor(tag)
  const references = row.sources
    .map(
      (
        s,
      ) => `<li><bdi>${esc(s.author)}</bdi> · ${esc(s.platform)} · <time>${esc(s.published)}</time>
 <br><a href="${esc(s.url)}"><bdi>${esc(s.originalTitle || copy.original)}</bdi> ↗</a>
 ${s.credit ? `<p lang="${translate ? tag : 'en'}" dir="${tag === 'ar' ? 'rtl' : 'ltr'}">${esc(translate ? translate(s.credit.en) : s.credit.en)}</p>` : ''}</li>`,
    )
    .join('')
  return `<article id="${esc(row.id)}"><h2><a href="${esc(link(profile ? row.detail : row.profile))}"><bdi>${esc(profile ? row.title : source.author)}</bdi></a></h2>
 <small>${copy.chapter} ${row.chapter}</small>
 ${profile ? '' : `<p lang="${translate ? tag : 'en'}" dir="${tag === 'ar' ? 'rtl' : 'ltr'}">${esc(translate ? translate(row.summary) : row.summary)}</p>`}
 <h3>${copy.original}</h3><ul>${references}</ul></article>`
}

function answerBlock(item: CitableAnswer) {
  const sources = item.citations.map((url, i) => `<a href="${esc(url)}">[${i + 1}]</a>`).join(' ')
  return `<section id="${item.id}"><h2><a href="${esc(item.url)}">${esc(item.question)}</a></h2>
 <p>${esc(item.answer)}</p><small dir="ltr">${sources}</small></section>`
}

function pageLabels(rows: Row[], profile: boolean, copy: Copy) {
  const first = rows[0]
  const author = first.sources[0]
  const heading = profile ? author.author : first.title
  const title = [
    heading,
    profile ? author.platform : author.author,
    copy.label,
    'Hunter × Hunter',
    SITE_NAME,
  ].join(' · ')
  const description = [
    copy.label,
    author.author,
    author.platform,
    first.title,
    profile ? rows.length + ' ' + copy.label : author.published,
  ].join(' · ')
  return { heading, title, description }
}

export async function editionDocument(url: URL, cookies: Cookies) {
  const code = url.pathname.split('/')[1]
  const path = url.pathname.slice(code.length + 1)
  const { chapter, latest } = await theoryLimit(url, cookies)
  const suffix = chapter < latest ? '?chapter=' + chapter : ''
  const context = editionContext(code, suffix)
  const { copy, tag, link } = context
  const rows = editionRows(path, chapter, copy)
  if (!rows.length) error(404)
  const answers = editionAnswers(rows, path, context)
  const canonical = absoluteUrl(url.pathname)
  const first = rows[0]
  const profile = path === first.profile
  const author = first.sources[0]
  const { heading, title, description } = pageLabels(rows, profile, copy)
  const schema = {
    '@context': 'https://schema.org',
    '@type': profile ? 'ProfilePage' : 'WebPage',
    name: title,
    description,
    url: canonical,
    inLanguage: tag,
    mainEntity: profile
      ? { '@type': 'Person', name: author.author, url: canonical }
      : work(first, context),
    hasPart: [
      ...(profile ? rows.map((row) => work(row, context)) : []),
      ...questionSchema(answers),
    ],
  }
  const pages = theoryLanguages(path)
  const alternates = [...pages, { tag: 'x-default', path }]
    .map((p) => `<link rel="alternate" hreflang="${p.tag}" href="${esc(absoluteUrl(p.path))}">`)
    .join('\n')
  const head = `<meta name="description" content="${esc(description)}">
<link rel="alternate" type="text/markdown" href="${esc(link(path + '/source.md'))}">
<link rel="alternate" type="application/ld+json" href="${esc(link('/theories/graph.jsonld'))}">
<link rel="alternate" type="application/json" href="${esc(link('/theories/answers.json'))}">
<link rel="canonical" href="${esc(canonical)}">
${alternates}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}"><meta property="og:image" content="${esc(DEFAULT_IMAGE)}">
<meta property="og:type" content="${profile ? 'profile' : 'article'}">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
`
  const headers = {
    'content-language': tag,
    'cache-control': 'private, no-store',
    vary: 'Cookie',
    ...(suffix ? { 'x-robots-tag': 'noindex' } : {}),
  }
  return {
    code,
    tag,
    title,
    head,
    heading,
    headers,
    chapter,
    suffix,
    rows,
    copy,
    pages,
    path,
    context,
    answers,
    profile,
  }
}

export async function editionPage(url: URL, cookies: Cookies) {
  const doc = await editionDocument(url, cookies)
  const { tag, code, copy, suffix } = doc
  const { rows, profile, context, answers, path, pages } = doc
  const { link } = context
  const navigation = pages
    .map(
      (p) =>
        `<a hreflang="${p.tag}" href="${esc(p.path + suffix)}">${p.code === 'en' ? 'English' : p.code === 'fr' ? 'Français' : p.tag}</a>`,
    )
    .join('')
  const publications = rows.map((row) => article(row, context, profile)).join('\n')
  const citations = answers.map(answerBlock).join('\n')
  const languages = `<nav dir="ltr">${navigation}</nav>`
  const more = `<p>${copy.full} · <a href="${esc(path + suffix)}">English</a> · <a href="/fr${esc(path + suffix)}">Français</a> · <a href="${esc(link(path + '/source.md'))}">Markdown</a></p>`
  const body = `<!doctype html>
<html lang="${tag}" dir="${code === 'ar' ? 'rtl' : 'ltr'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>${doc.head}
<style>${editionStyles}</style></head>
<body><main class="edition-document">
<header><a href="/${code}/black-whale${suffix}">${SITE_NAME}</a> · Hunter × Hunter · ${copy.label}</header>
<h1>${esc(doc.heading)}</h1><p>${copy.note}</p>
${publications}${citations}${more}${languages}</main></body></html>`
  return new Response(body, {
    headers: { ...doc.headers, 'content-type': 'text/html; charset=utf-8' },
  })
}
