import { accountsFor } from './identity'
import { createHash } from 'node:crypto'
import { theoryPath } from '../theories/paths'
import { theories } from '../theories/catalog'
import { registryAt, type Revision } from '../theories/registry'
import { historyAt, type Archive } from '../theories/history'

type Source = Revision['sources'][number]

export function creatorSlug(source: Source) {
  const name = source.author.normalize('NFKC').trim()
  const label = name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  const key = createHash('sha256')
    .update(JSON.stringify([source.platform, name]))
    .digest('hex')
    .slice(0, 12)
  return (label || 'creator') + '-' + key
}

export function profileRoutes() {
  const slugs = new Set(theories.flatMap((t) => t.versions.map((v) => creatorSlug(v.sources[0]))))
  return [...slugs].map((slug) => '/theories/creators/' + slug)
}

// The two original catalogue entries predate the topic field.
export function creatorTopic(id: string, revision: Revision) {
  if (revision.topic) return revision.topic
  if (id === 'silent-majority-kurapika') return { en: 'Silent Majority', fr: 'Silent Majority' }
  if (id === 'beyond-no-royal-child')
    return { en: 'Beyond and the royal bloodlines', fr: 'Beyond et les lignées royales' }
  return revision.title
}

export function profilesAt(chapter: number, archive: Archive) {
  const cards = registryAt(theories, chapter).map((entry) => {
    const { assessment, history } = historyAt(archive, entry, chapter)
    const source = entry.current.sources[0]
    const slug = creatorSlug(source)
    const version = entry.previous.length + 1
    return {
      id: entry.id,
      path: theoryPath(entry.id),
      edition: entry.id + '/' + version,
      version,
      slug,
      source,
      topic: creatorTopic(entry.id, entry.current),
      focus: entry.current.hypotheses[0].test,
      title: entry.current.title,
      summary: entry.current.summary,
      score: assessment.score,
      verdict: assessment.verdict,
      changed: history[0].chapter,
      delta: history[0].delta,
    }
  })
  const groups = new Map<string, typeof cards>()
  for (const card of cards) {
    const group = groups.get(card.slug) ?? []
    group.push(card)
    groups.set(card.slug, group)
  }
  return [...groups]
    .map(([slug, items]) => {
      const { author, platform } = items[0].source
      const accounts = [
        ...new Map(
          items
            .flatMap((item) => accountsFor(item.source))
            .map((account) => [account.url, account]),
        ).values(),
      ]
      const topics = [...new Map(items.map((item) => [item.topic.en, item.topic])).values()]
      const confirmed = items.filter((c) => c.verdict === 'confirmed').length
      const refuted = items.filter((c) => c.verdict === 'refuted').length
      return {
        slug,
        author,
        platform,
        items,
        topics,
        accounts,
        aliases: [
          ...new Set(accounts.flatMap((account) => (account.alias ? [account.alias] : []))),
        ],
        publications: new Set(items.map((item) => item.source.url)).size,
        first: items[items.length - 1].source.published,
        last: items[0].source.published,
        confirmed,
        refuted,
        rankScore: accuracy(confirmed, refuted),
      }
    })
    .sort(
      (a, b) =>
        (b.rankScore ?? -1) - (a.rankScore ?? -1) ||
        b.confirmed - a.confirmed ||
        a.author.localeCompare(b.author),
    )
}

export type Profile = ReturnType<typeof profilesAt>[number]
export function accuracy(confirmed: number, refuted: number) {
  const settled = confirmed + refuted
  return settled >= 3 ? confirmed / settled : null
}
