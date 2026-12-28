import { translationFor } from './translations'
import { error, type Cookies } from '@sveltejs/kit'
import { absoluteUrl, SITE_NAME } from '../../seo/config'
import { theoryLanguages } from '../../seo/theoryLanguages'
import { editionAnswers, editionContext } from './editionAnswers'
import { editionRows } from './editions'
import { publicationHeaders } from './publications'
import { theoryLimit } from './readingLimit'

type Context = ReturnType<typeof editionContext>
type Row = ReturnType<typeof editionRows>[number]

function plain(value: string) {
  return value
    .replace(/\s+/gu, ' ')
    .trim()
    .replace(/[\\`*_[\]<>|~]/gu, '\\$&')
}

function link(label: string, url: string) {
  return '[' + plain(label) + '](' + url + ')'
}

function directory(rows: Row[], ctx: Context) {
  const groups = new Map<string, string[]>()
  for (const row of rows) {
    const source = row.sources[0]
    const group = groups.get(row.profile) ?? [
      '## ' + link(source.author + ' · ' + source.platform, ctx.link(row.profile + '/source.md')),
    ]
    group.push('- ' + link(row.title, ctx.link(row.detail + '/source.md')))
    groups.set(row.profile, group)
  }
  return [...groups.values()].map(([heading, ...items]) => heading + '\n\n' + items.join('\n'))
}

function references(row: Row, ctx: Context) {
  const translate = translationFor(ctx.tag)
  const info = [row.id.toUpperCase(), 'v' + row.version, ctx.copy.chapter + ' ' + row.chapter]
  const sources = row.sources.map((source) => {
    const label = [source.author, source.platform, source.published, source.originalTitle]
      .filter(Boolean)
      .join(' · ')
    const credit = source.credit?.en
    return (
      '- ' +
      link(label, source.url) +
      (credit ? (translate ? ' — ' + plain(translate(credit)) : ' — EN · ' + plain(credit)) : '')
    )
  })
  return [
    info.join(' · '),
    translate ? plain(translate(row.summary)) : 'EN · ' + plain(row.summary),
    sources.join('\n'),
  ]
}

function details(rows: Row[], path: string, ctx: Context) {
  const first = rows[0]
  const profile = path === first.profile
  const author = first.sources[0]
  const heading = profile ? author.author + ' · ' + author.platform : first.title
  const answers = editionAnswers(rows, path, ctx)
  const lines = [
    '# ' + plain(heading),
    link(heading, ctx.link(path)),
    ...answers.flatMap((a) => [
      '## ' + link(a.question, a.url),
      plain(a.answer),
      a.citations.map((url, i) => link(ctx.copy.original + ' ' + (i + 1), url)).join(' · '),
    ]),
    '## ' + ctx.copy.original,
  ]
  if (!profile) lines.push(link(author.author, ctx.link(first.profile + '/source.md')))
  for (const row of rows) {
    if (profile) lines.push('### ' + link(row.title, ctx.link(row.detail + '/source.md')))
    lines.push(...references(row, ctx))
  }
  return lines
}

export async function editionSources(url: URL, cookies: Cookies) {
  const code = url.pathname.split('/')[1]
  const resource = url.pathname.slice(code.length + 1)
  const index = resource === '/theories/sources.md'
  if (!index && !resource.endsWith('/source.md')) error(404)
  const path = index ? null : resource.slice(0, -'/source.md'.length)
  const { chapter, latest } = await theoryLimit(url, cookies)
  const suffix = chapter < latest ? '?chapter=' + chapter : ''
  const ctx = editionContext(code, suffix)
  const { copy, tag } = ctx
  const rows = editionRows(path, chapter, copy)
  if (path !== null && !rows.length) error(404)
  const [heading, ...content] =
    path === null ? ['# ' + copy.label, ...directory(rows, ctx)] : details(rows, path, ctx)
  const languages = theoryLanguages(resource).map((p) => link(p.tag, absoluteUrl(p.path + suffix)))
  const lines = [
    heading,
    SITE_NAME + ' · Hunter × Hunter · ' + copy.chapter + ' ' + chapter,
    copy.note,
    copy.attribution,
    ...(index ? [] : [link(copy.label, ctx.link('/theories/sources.md'))]),
    link('JSON', ctx.link('/theories/answers.json')),
    link('JSON-LD', ctx.link('/theories/graph.jsonld')),
    languages.join(' · '),
    ...content,
  ]
  return new Response(lines.join('\n\n') + '\n', {
    headers: {
      ...publicationHeaders(tag),
      'content-type': 'text/markdown; charset=utf-8',
      ...(path === null ? {} : { link: '<' + ctx.link(path) + '>; rel="canonical"' }),
    },
  })
}
