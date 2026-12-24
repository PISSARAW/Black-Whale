import { discussionFor } from './xDiscussion'
import { accountsFor } from '../community/identity'
import { foldSearch } from '../../search/text'

type Copy = { en: string; fr: string }
type Source = {
  startSeconds?: number
  originalTitle?: string
  credit?: Copy
  author: string
  published: string
  url: string
} & (
  | { platform: 'YouTube' | 'Reddit' | 'X' | 'note' | 'Forums Mangas France' }
  | { platform: 'Discord'; publicationApproved: true }
)

export interface Revision {
  /** Other theories that must hold for this revision to be true. */
  requires?: string[]
  chapter: number
  coinReview?: { condition: Copy; check: Copy; limit: Copy; objection: Copy }
  topic?: Copy
  title: Copy
  summary: Copy
  sources: Source[]
  hypotheses: { id: string; claim: Copy; test: Copy; actors: string[] }[]
}

export interface Theory {
  id: string
  versions: Revision[]
}

const links = {
  note: /^https:\/\/note\.com\/[a-zA-Z0-9_-]+\/n\/n[a-f0-9]{12}$/,
  'Forums Mangas France': /^https:\/\/forums\.mangas-fr\.com\/topic\/\d+-[a-z0-9-]+\/$/,
  YouTube: /^https:\/\/(?:(?:www\.)?youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)[\w-]{11}$/,
  Reddit:
    /^https:\/\/(?:www\.)?reddit\.com\/r\/[\w]+\/comments\/[a-z0-9]+(?:\/[\p{L}\d_-]*){0,3}$/u,
  X: /^https:\/\/(?:x|twitter)\.com\/\w+\/status\/\d+$/,
  Discord: /^https:\/\/discord\.com\/channels\/\d+\/\d+\/\d+$/,
}

function validTimestamp({ platform, startSeconds }: Source) {
  return (
    startSeconds === undefined ||
    (platform === 'YouTube' && Number.isSafeInteger(startSeconds) && startSeconds >= 0)
  )
}

function validSource(source: Source) {
  const { platform, published, author, url } = source
  const date = new Date(published)
  return (
    validTimestamp(source) &&
    author.trim() &&
    (!source.credit || complete(source.credit)) &&
    links[platform]?.test(url) &&
    (platform !== 'Discord' || source.publicationApproved === true) &&
    Number.isFinite(date.valueOf()) &&
    date.toISOString() === published + 'T00:00:00.000Z'
  )
}

function unique(ids: string[]) {
  return (
    ids.every((id) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) && new Set(ids).size === ids.length
  )
}

function complete(copy: Copy) {
  return copy.en.trim() && copy.fr.trim()
}

function validRevision(row: Revision) {
  const { sources, hypotheses, chapter } = row
  if (!Number.isSafeInteger(chapter) || chapter < 359) return false
  if (!sources.length || !sources.every(validSource)) return false
  if (!complete(row.title) || !complete(row.summary)) return false
  if (!hypotheses.length || !unique(hypotheses.map((h) => h.id))) return false
  return hypotheses.every(
    (h) =>
      complete(h.claim) &&
      complete(h.test) &&
      h.actors.length > 0 &&
      h.actors.length <= 12 &&
      unique(h.actors),
  )
}

export function validateRegistry(rows: Theory[]) {
  if (!unique(rows.map((row) => row.id))) throw new Error('Invalid theory identifiers')
  for (const { id, versions } of rows) {
    if (!versions.length) throw new Error('Missing version for ' + id)
    for (const [i, version] of versions.entries()) {
      if (!validRevision(version)) throw new Error('Invalid revision for ' + id)
      const prior = versions[i - 1]
      if (
        prior &&
        (prior.chapter > version.chapter ||
          prior.sources[0].published > version.sources[0].published)
      )
        throw new Error('Unordered history for ' + id)
    }
  }
  return rows
}

function searchable(version: Revision, discussion: string[]) {
  return foldSearch(
    [
      ...discussion,
      ...Object.values(version.title),
      ...Object.values(version.topic ?? {}),
      ...Object.values(version.summary),
      ...version.sources.flatMap((s) => [
        s.platform,
        s.author,
        s.originalTitle,
        ...accountsFor(s).map((account) => account.alias),
      ]),
      ...version.hypotheses.flatMap((h) => [...h.actors, ...Object.values(h.claim)]),
    ].join(' '),
  )
}

export function registryAt(rows: Theory[], chapter: number, query = '') {
  if (!Number.isSafeInteger(chapter) || chapter < 359) return []
  const terms = foldSearch(query).split(' ')
  const exactId = /^bw-\d+$/i.test(query.trim()) ? query.trim().toLowerCase() : undefined
  return rows
    .flatMap(({ id, versions }) => {
      const visible = versions.filter((v) => v.chapter <= chapter)
      const current = visible.at(-1)
      if (!current || (exactId && exactId !== id)) return []
      const handles = discussionFor(id, chapter, current.sources[0].url).map((post) => post.handle)
      const text = foldSearch(id) + ' ' + searchable(current, handles)
      if (!terms.every((term) => text.includes(term))) return []
      return [{ id, current, previous: visible.slice(0, -1).reverse() }]
    })
    .sort((a, b) => b.current.sources[0].published.localeCompare(a.current.sources[0].published))
}
