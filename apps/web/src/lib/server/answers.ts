import type { Locale } from '$lib/i18n/config'
import { foldSearch } from '$lib/search/text'
import { worldAnswers } from './worldAnswers'
import { worldInformation } from './worldInformation'
import { movements } from './warPeople'
import { warView } from './warWindow'
import { readDataFile } from './data-files'
import { publicText } from '$lib/i18n/publicText'
import translations from './public-content.json'
import type { Question } from './question'
import { loadSearchCatalog } from './siteSearchCatalog'
import { visibleSearchDocuments } from './siteSearchRanking'

interface Citation {
  chapter: number
  href: string
  text: string
  sources?: string[]
}
interface Scope {
  chapter: number
  since: number
  locale: Locale
  query: string
  actor: string
  room: string
}
interface Entry {
  id: string
  title: string
  summary?: string
  chapter: number
  sequence: number
  sources?: { chapterId: string }[]
}

function matches(value: string, terms: string[]) {
  const normalized = foldSearch(value).split(' ')
  return terms.every((t) => normalized.includes(t))
}
async function position(scope: Scope, terms: string[]): Promise<Citation[]> {
  if (!terms.length) return []
  const data = await movements(scope)
  const found = data.hits.filter((h) => matches(h.name, terms))
  const people = new Set(found.map((h) => h.id))
  if (people.size !== 1) return []
  const hit = found[0]
  if (!hit) return []
  const fr = scope.locale === 'fr'
  const prefix = fr ? 'Dernière étape documentée' : 'Last recorded stop'
  const door = hit.door ? (fr ? ' devant la chambre ' : ' outside room ') + hit.door : ''
  const qualifier = hit.probable ? ' (probable)' : ''
  const params = new URLSearchParams({
    view: 'positions',
    q: hit.name,
    chapter: String(scope.chapter),
  })
  return [
    {
      chapter: hit.chapter,
      href: '/war?' + params,
      text: prefix + ' · ' + hit.name + ' — ' + hit.place + door + qualifier,
    },
  ]
}
async function knowledge(scope: Scope, q: Question): Promise<Citation[]> {
  const { terms } = q
  if (!terms.length) return []
  const rows = await worldInformation('', scope.chapter)
  const fr = scope.locale === 'fr'
  return rows
    .filter((row) =>
      matches(
        q.aboutFact ? row.fact + ' ' + row.factFr : row.actorName + ' ' + row.actorNameFr,
        terms,
      ),
    )
    .map((row) => ({
      chapter: row.chapter,
      href: row.sourceId,
      text:
        (fr ? row.textFr : row.text) +
        (row.senderName ? (fr ? ' · Rapporté par ' : ' · Reported by ') + row.senderName : '') +
        (fr ? ' · Depuis le ch. ' : ' · Since ch. ') +
        row.sinceChapter,
    }))
}
async function politics(scope: Scope, question: Question): Promise<Citation[]> {
  const data = await warView('network', scope)
  if (data.view !== 'network' || !question.terms.length) return []
  return data.graph.edges
    .filter((edge) => matches(edge.from + ' ' + edge.to, question.terms))
    .map((edge) => ({
      chapter: edge.chapter,
      text: edge.from + ' → ' + edge.to + ' · ' + edge.label,
      href: edge.href ?? '/war?view=network&since=' + edge.chapter + '&chapter=' + edge.chapter,
    }))
}
async function events(scope: Scope, terms: string[]): Promise<Citation[]> {
  const records = await readDataFile<Entry[]>('events/events.json')
  const translate = (s: string) => publicText(s, scope.locale, translations[scope.locale])
  return records
    .filter((e) => e.chapter >= scope.since && e.chapter <= scope.chapter)
    .filter((e) => e.sources?.some((s) => s.chapterId === 'ch-' + e.chapter))
    .filter((e) => matches(e.title + ' ' + translate(e.title), terms))
    .sort((a, b) => a.chapter - b.chapter || a.sequence - b.sequence)
    .map((e) => ({
      chapter: e.chapter,
      text: translate(e.title),
      href: '/events/' + encodeURIComponent(e.id),
    }))
}
async function profile(scope: Scope, q: Question): Promise<Citation[]> {
  if (!q.terms.length) return []
  const { documents } = await loadSearchCatalog()
  const visible = visibleSearchDocuments(documents, scope.chapter)
  const people = visible.filter(
    (d) => d.kind === 'character' && matches(d.titleEn + ' ' + d.titleFr, q.terms),
  )
  if (people.length !== 1) return []
  const person = people[0]
  const fr = scope.locale === 'fr'
  if (q.kind === 'power') {
    const abilities = await readDataFile<{ id: string; ownerId?: string }[]>(
      'abilities/abilities.json',
    )
    const ids = new Set(
      abilities
        .filter((a) => a.ownerId === person.id.slice('character:'.length))
        .map((a) => 'ability:' + a.id),
    )
    return visible
      .filter((d) => ids.has(d.id) && d.chapter !== null)
      .map((d) => ({
        chapter: d.chapter!,
        href: d.href,
        text: person.title + ' · ' + (fr ? d.titleFr : d.titleEn),
      }))
  }
  if (person.chapter === null) return []
  return [
    {
      chapter: person.chapter,
      href: person.href,
      text:
        (fr ? person.titleFr : person.titleEn) +
        (fr
          ? ' · Identité répertoriée à partir de ce chapitre.'
          : ' · Identity indexed from this chapter.'),
    },
  ]
}

async function evidence(scope: Scope, q: Question): Promise<Citation[]> {
  if (q.world) return worldAnswers(scope, q.world)
  switch (q.kind) {
    case 'position':
      return position(scope, q.terms)
    case 'knowledge':
      return knowledge(scope, q)
    case 'allies':
      return politics(scope, q)
    case 'event':
      return events(scope, q.terms)
    case 'person':
    case 'power':
      return profile(scope, q)
    default:
      return []
  }
}

// A snapshot can cite earlier evidence. An explicit range constrains the sources too.
function sourceFloor(q: Question) {
  return q.world?.kind === 'state' && !q.range ? 0 : (q.since ?? 0)
}

export async function answer(q: Question, locale: Locale) {
  if (!q.kind) return null
  const { latestChapter } = await loadSearchCatalog()
  const chapter = Math.min(latestChapter, q.cap ?? latestChapter)
  const scope = {
    chapter,
    since: sourceFloor(q),
    query: q.terms.join(' '),
    actor: '',
    room: '',
    locale,
  }
  const blocked = q.requested !== undefined && q.requested > chapter
  const rows =
    blocked || scope.since > chapter
      ? []
      : (await evidence(scope, q)).filter(
          (row) => row.chapter >= scope.since && row.chapter <= chapter,
        )
  return {
    kind: q.kind,
    chapter,
    blocked,
    citations: q.world?.kind === 'state' ? rows : rows.slice(0, 5),
    total: rows.length,
  }
}
