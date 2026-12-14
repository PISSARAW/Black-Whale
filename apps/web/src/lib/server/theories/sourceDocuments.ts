import { error, type RequestHandler } from '@sveltejs/kit'
import { markdownLink } from '../../seo/discovery'
import { accountsFor } from '../community/identity'
import { creatorSlug } from '../community/profiles'
import { theories } from './catalog'
import { theoryReferences } from './connections'
import { mysteryLinks } from './mysteries'
import { theoryPath } from './paths'
import { publicationContext, publicationHeaders, publications } from './publications'
import { registryAt, type Revision } from './registry'

type Context = Awaited<ReturnType<typeof publicationContext>>
type Source = Revision['sources'][number]

function text(value: string) {
  return value
    .replace(/\s+/gu, ' ')
    .trim()
    .replace(/[\\`*_[\]<>|~]/gu, '\\$&')
}

function document(ctx: Pick<Context, 'locale' | 'chapter'>, page: string, lines: string[]) {
  const fr = ctx.locale === 'fr'
  const intro = [
    '# ' + lines[0],
    'Explore Black Whale · Hunter × Hunter · ' +
      (fr ? 'Lecture jusqu’au chapitre ' : 'Reading through chapter ') +
      ctx.chapter,
    fr
      ? 'Ces hypothèses de fans sont distinctes des faits du manga. Les dates correspondent aux publications citées et ne prouvent pas qui a proposé une idée en premier.'
      : 'These fan theories are separate from manga facts. Dates refer to the cited publications and do not establish who first proposed an idea.',
    markdownLink(fr ? 'Page à citer' : 'Page to cite', page),
  ]
  return new Response([...intro, ...lines.slice(1)].join('\n\n') + '\n', {
    headers: {
      ...publicationHeaders(ctx.locale),
      'content-type': 'text/markdown; charset=utf-8',
      link: '<' + page + '>; rel="canonical"',
    },
  })
}

function sourceLine(source: Source, locale: Context['locale']) {
  const label = [source.author, source.platform, source.published, source.originalTitle]
    .filter(Boolean)
    .join(' · ')
  const credit = source.credit?.[locale]
  return (
    '- ' +
    markdownLink(label.replace(/\s+/gu, ' '), source.url) +
    (credit ? ' — ' + text(credit) : '')
  )
}

export const sourceIndex: RequestHandler = async ({ url, cookies }) => {
  const data = await publications(url, cookies)
  const fr = data.locale === 'fr'
  const groups = new Map<string, string[]>()
  for (const item of data.items) {
    const group = groups.get(item.creator) ?? []
    group.push('- ' + markdownLink(item.title, item.markdown))
    groups.set(item.creator, group)
  }
  return document(data, data.url, [
    fr ? 'Théories de fans par créateur' : 'Fan theories by creator',
    ...data.creators.flatMap((p) => [
      '## ' + markdownLink(p.name + ' · ' + p.platform, p.markdown),
      groups.get(p.slug)!.join('\n'),
    ]),
  ])
}

export const creatorSource: RequestHandler = async ({ url, cookies, params }) => {
  const ctx = await publicationContext(url, cookies)
  const { chapter, locale, link } = ctx
  const rows = registryAt(theories, chapter).filter(
    (row) => creatorSlug(row.current.sources[0]) === params.slug,
  )
  if (!rows.length) error(404, 'Creator unavailable')
  const { author, platform } = rows[0].current.sources[0]
  const fr = locale === 'fr'
  const accounts = new Map(
    rows
      .flatMap(({ current }) => accountsFor(current.sources[0]))
      .filter((a) => a.origin === 'channel' || a.origin === 'declared')
      .map((a) => [a.url, a]),
  )
  const lines = [text(author) + ' · ' + platform]
  if (accounts.size)
    lines.push(
      fr ? '## Comptes référencés' : '## Listed accounts',
      [...accounts.values()]
        .map((a) => '- ' + markdownLink(a.alias ?? a.network, a.url))
        .join('\n'),
    )
  lines.push(fr ? '## Théories présentées ou relayées' : '## Theories presented or discussed')
  for (const { id, current } of rows) {
    const path = theoryPath(id)
    lines.push(
      '### ' + markdownLink(current.title[locale], link(path)),
      text(current.summary[locale]),
      sourceLine(current.sources[0], locale),
      markdownLink(fr ? 'Fiche Markdown' : 'Markdown document', link(path + '/source.md')),
    )
  }
  return document(ctx, link('/theories/creators/' + params.slug), lines)
}

export const theorySource: RequestHandler = async ({ url, cookies, params }) => {
  const ctx = await publicationContext(url, cookies)
  const { locale, chapter, link } = ctx
  const path = '/theories/' + params.slug
  const theory = theories.find((t) => theoryPath(t.id) === path)
  const row = theory && registryAt([theory], chapter)[0]
  if (!row) error(404, 'Theory unavailable')
  const { id, current, previous } = row
  const source = current.sources[0]
  const profile = '/theories/creators/' + creatorSlug(source)
  const fr = locale === 'fr'
  const lines = [
    text(current.title[locale]),
    id.toUpperCase() +
      ' · Version ' +
      (previous.length + 1) +
      ' · ' +
      (fr ? 'Visible dès le chapitre ' : 'Visible from chapter ') +
      current.chapter,
    markdownLink(source.author, link(profile)) +
      ' · ' +
      markdownLink(fr ? 'Fiche du créateur' : 'Creator document', link(profile + '/source.md')),
    text(current.summary[locale]),
    fr ? '## Publications citées' : '## Cited publications',
    current.sources.map((s) => sourceLine(s, locale)).join('\n'),
    fr ? '## Hypothèses et critères de vérification' : '## Claims and ways to test them',
  ]
  for (const h of current.hypotheses)
    lines.push('### ' + text(h.claim[locale]), text(h.test[locale]))
  const refs = await theoryReferences(id, chapter)
  const related = [
    ...Object.values(refs ?? {})
      .flat()
      .map((r) => markdownLink(r.label, link(r.path))),
    ...mysteryLinks(chapter, id).map((m) => markdownLink(m.question[locale], link(m.path))),
  ]
  if (related.length)
    lines.push(
      fr ? '## Archives et questions liées' : '## Related records and questions',
      related.map((l) => '- ' + l).join('\n'),
    )
  return document(ctx, link(path), lines)
}
