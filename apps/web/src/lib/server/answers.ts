import type { Locale } from '$lib/i18n/config'
import { foldSearch } from '$lib/search/text'
import { worldAnswers } from './worldAnswers'
import { worldInformation } from './worldInformation'
import { worldScenes } from './worldScenes'
import { movements, positionLabel, shipSpaces } from './warPeople'
import { warView } from './warWindow'
import { readDataFile } from './data-files'
import { publicText } from '$lib/i18n/publicText'
import translations from './public-content.json'
import type { Question } from './question'
import { loadSearchCatalog } from './siteSearchCatalog'
import { characterSubject, visibleSearchDocuments } from './siteSearchRanking'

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
async function subject(scope: Scope, terms: string[]) {
  const { documents } = await loadSearchCatalog()
  return characterSubject(visibleSearchDocuments(documents, scope.chapter), terms)
}

function positionPrefix(locale: Locale) {
  return locale === 'fr' ? 'Dernière étape documentée' : 'Last recorded stop'
}

async function position(scope: Scope, terms: string[]): Promise<Citation[]> {
  const person = await subject(scope, terms)
  if (!person) return []
  const id = person.id.slice('character:'.length)
  const spaces = await shipSpaces()
  const data = await movements({ ...scope, query: person.titleEn }, spaces)
  const hit = data.hits.find((row) => row.id === id)
  const prefix = positionPrefix(scope.locale)
  const scenes = await worldScenes(scope, [id])
  const scene = scenes
    .flat()
    .filter(
      (point) =>
        point.position.status === 'CONFIRMED' &&
        point.position.method === 'explicit' &&
        point.position.eventIds.includes(point.eventId) &&
        point.position.locationId,
    )
    .sort((a, b) => b.chapter - a.chapter || b.sequence - a.sequence)[0]
  if (
    scene?.position.locationId &&
    (!hit ||
      scene.chapter > Math.floor(hit.chapter) ||
      (scene.chapter === hit.chapter && scene.position.locationId !== hit.space && !hit.door))
  ) {
    const place = positionLabel(scene.position.locationId, spaces, scope.locale)
    return [
      {
        chapter: scene.chapter,
        href: '/events/' + encodeURIComponent(scene.eventId),
        text: prefix + ' · ' + person.titleEn + ' — ' + place,
      },
    ]
  }
  return hit ? [movementCitation(hit, scope, prefix)] : []
}

function movementCitation(
  hit: Awaited<ReturnType<typeof movements>>['hits'][number],
  scope: Scope,
  prefix: string,
): Citation {
  const fr = scope.locale === 'fr'
  const door = hit.door ? (fr ? ' devant la chambre ' : ' outside room ') + hit.door : ''
  const qualifier = hit.probable ? ' (probable)' : ''
  const params = new URLSearchParams({
    view: 'positions',
    q: hit.name,
    chapter: String(scope.chapter),
  })
  return {
    chapter: hit.chapter,
    href: '/war?' + params,
    text: prefix + ' · ' + hit.name + ' — ' + hit.place + door + qualifier,
  }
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
  const person = characterSubject(visible, q.terms)
  if (!person) return []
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
