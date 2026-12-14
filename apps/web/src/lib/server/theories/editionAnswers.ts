import { error } from '@sveltejs/kit'
import type { CitableAnswer } from '../../seo/theoryAnswers'
import { absoluteUrl } from '../../seo/config'
import { answerLanguages, shortEditions } from '../../seo/theoryLanguages'
import { questions } from './editionQuestions'
import { editions, editionRows, type Edition } from './editions'

type Row = ReturnType<typeof editionRows>[number]
type Context = { tag: string; copy: Edition; link: (path: string) => string }

export function editionContext(code: string, suffix: string): Context {
  const language = shortEditions.find((item) => item.code === code)
  const copy = editions.get(code)
  if (!language || !copy) error(404)
  return { tag: language.tag, copy, link: (path) => absoluteUrl('/' + code + path + suffix) }
}

export function editionAnswers(
  rows: Row[],
  path: string,
  { tag, link, copy }: Context,
): CitableAnswer[] {
  const wording = questions.get(tag)
  if (!wording) throw new Error('Missing answer translation for ' + tag)
  const first = rows[0]
  const source = first.sources[0]
  const { author, platform, published, originalTitle } = source
  const page = link(path)
  if (path === first.profile) {
    const examples = rows.slice(0, 3)
    const citations = [...new Set(rows.map((row) => row.sources[0].url))]
    return [
      {
        id: 'qa-topics',
        url: page + '#qa-topics',
        question: wording.topics(author),
        answer: [author, platform, ...examples.map((row) => row.title)].join(' — '),
        citations: [...new Set(examples.map((row) => row.sources[0].url))],
      },
      {
        id: 'qa-archive',
        url: page + '#qa-archive',
        question: wording.archive(author),
        answer: [
          author,
          copy.label + ' (' + rows.length + ')',
          wording.posts + ' (' + citations.length + ')',
        ].join(' · '),
        citations,
      },
    ]
  }
  const credit = source.credit?.en
  const warning = credit && /transcript unavailable/i.test(credit) ? wording.unavailable : undefined
  return [
    {
      id: 'qa-theory',
      url: page + '#qa-theory',
      question: first.title.split(' · ')[0] + ' — ' + wording.theory,
      answer: [copy.label, first.title, author, platform, published, warning]
        .filter(Boolean)
        .join(' — '),
      citations: first.sources.map((s) => s.url),
    },
    {
      id: 'qa-source',
      url: page + '#qa-source',
      question: author + ' — ' + wording.source,
      answer: [author, platform, published, originalTitle, warning].filter(Boolean).join(' · '),
      citations: [source.url],
    },
  ]
}

export function editionFeed(chapter: number, context: Context) {
  const { link, tag, copy } = context
  const groups = new Map<string, Row[]>()
  const items = editionRows(null, chapter, copy).map((row) => {
    const group = groups.get(row.profile) ?? []
    group.push(row)
    groups.set(row.profile, group)
    return {
      id: row.id,
      title: row.title,
      creator: row.profile.split('/').at(-1),
      url: link(row.detail),
      markdown: link(row.detail + '/source.md'),
      sources: row.sources.map((s) => ({
        url: s.url,
        author: s.author,
        platform: s.platform,
        published: s.published,
        originalTitle: s.originalTitle,
        credit: s.credit,
      })),
      answers: editionAnswers([row], row.detail, context),
    }
  })
  const creators = [...groups].map(([path, rows]) => ({
    slug: path.split('/').at(-1),
    name: rows[0].sources[0].author,
    url: link(path),
    markdown: link(path + '/source.md'),
    answers: editionAnswers(rows, path, context),
  }))
  return {
    kind: 'fan-theory-answers',
    locale: tag,
    chapter,
    markdown: link('/theories/sources.md'),
    graph: link('/theories/graph.jsonld'),
    alternates: answerLanguages(link('/theories/answers.json')),
    items,
    creators,
  }
}
