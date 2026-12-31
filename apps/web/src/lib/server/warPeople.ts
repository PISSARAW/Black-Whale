import { readDataFile } from './data-files'
import { readIdentityRevealChapter, readCharacterCatalogue } from './character-visibility'
import { relations } from './warRelations'
import { royalApartments, royalHouseholds, royalNote } from './royalRegister'
import { foldSearch } from '@black-whale/archive/search/text'
import type { Locale } from '$lib/i18n/config'

type Stop = { location: string; fromChapterId: string; certainty?: string; outsideDoorOf?: string }
interface Person {
  id: string
  canonicalName: string
  firstAppearanceChapterId?: string
  identityRevealedInChapterId?: string
  aliases?: string[]
  guardianBeast?: { sourceChapterId: string }
  mapTrajectory?: Stop[]
  mangaAppearances?: { chapter: number; status: string }[]
}
interface Space {
  id: string
  name: string
  nameFr?: string
}
export interface WindowFilters {
  mapLimit?: number | null
  chapter: number
  since: number
  locale: Locale
  query: string
  room: string
  actor: string
}
function chapterNumber(id?: string) {
  return Number(id?.match(/^ch-(\d+(?:\.\d+)?)$/)?.[1] ?? Infinity)
}

export async function visiblePeople(chapter: number) {
  const people = await readCharacterCatalogue<Person>()
  return people.filter(
    (person) =>
      chapterNumber(person.firstAppearanceChapterId) <= chapter &&
      (readIdentityRevealChapter(person) ?? 0) <= chapter,
  )
}

function politicalStatus(person: Person, chapter: number) {
  const death = person.mangaAppearances?.find(
    (entry) => entry.status === 'death' && entry.chapter <= chapter,
  )
  if (death) return { state: 'death', chapter: death.chapter }
  if (person.id !== 'prince-halkenburg' || chapter < 406) return null
  return chapter >= 413 ? { state: 'rights', chapter: 413 } : { state: 'body', chapter: 406 }
}
export function justiceName(locale: Locale) {
  return locale === 'fr' ? 'Bureau de la justice' : 'Justice Bureau'
}
export async function council(chapter: number, locale: Locale = 'en') {
  const people = await visiblePeople(chapter)
  const princes = people.filter((person) => person.id.startsWith('prince-'))
  const known = new Map(princes.map((p) => [p.id, p.canonicalName]))
  known.set('justice-bureau', justiceName(locale))
  const apartment = await royalApartments(chapter)
  const queens = royalHouseholds(people)
  const visible = relations(locale).filter(
    (edge) => edge.chapter <= chapter && known.has(edge.from) && known.has(edge.to),
  )
  return princes
    .map((p) => {
      const beast = chapterNumber(p.guardianBeast?.sourceChapterId)
      const rank = parseInt(p.aliases?.[0] ?? '0', 10)
      return {
        id: p.id,
        name: p.canonicalName,
        rank,
        first: chapterNumber(p.firstAppearanceChapterId),
        room: apartment(rank),
        queen: queens.get(rank) ?? null,
        note: royalNote(p.id, chapter, locale),
        status: politicalStatus(p, chapter),
        beast: beast <= chapter ? beast : null,
        ties: visible
          .filter((e) => e.from === p.id || e.to === p.id)
          .map((e) => ({ ...e, other: known.get(e.from === p.id ? e.to : e.from) ?? e.from })),
      }
    })
    .sort((a, b) => a.rank - b.rank)
}

function zone(space: Space | undefined, locale: Locale) {
  if (!space) return locale === 'fr' ? 'Lieu non précisé' : 'Unspecified location'
  return locale === 'fr' ? (space.nameFr ?? space.name) : space.name
}
export function positionLabel(location: string, spaces: Map<string, Space>, locale: Locale) {
  const space = spaces.get(location)
  // Current room names can include later occupants. Only expose the physical code.
  const room = location.match(/room-(\d+)/)?.[1]
  if (room) return (locale === 'fr' ? 'Chambre ' : 'Room ') + room
  const deck = location.match(/^tier-(\d+)/)?.[1]
  if (space && !/prison-beyond|warehouse/.test(location)) return zone(space, locale)
  if (deck) return (locale === 'fr' ? 'Niveau ' : 'Tier ') + deck
  return zone(undefined, locale)
}
export async function shipSpaces() {
  const plan = await readDataFile<{ spaces: Space[] }>('ship/blueprint.json')
  return new Map(plan.spaces.map((s) => [s.id, s]))
}
export async function movements(filters: WindowFilters, plan?: Map<string, Space>) {
  const people = await visiblePeople(filters.chapter)
  const spaces = plan ?? (await shipSpaces())
  const rows = people.flatMap((person) =>
    (person.mapTrajectory ?? []).flatMap((stop, order) => {
      const chapter = chapterNumber(stop.fromChapterId)
      if (chapter < filters.since || chapter > filters.chapter) return []
      const name = person.canonicalName
      const place = positionLabel(stop.location, spaces, filters.locale)
      const door = stop.outsideDoorOf?.match(/room-(\d+)/)?.[1]
      return [
        {
          id: person.id,
          name,
          chapter,
          place,
          door,
          order,
          location: stop.location,
          lastKnown: stop.certainty === 'LAST_KNOWN',
          probable: stop.certainty === 'PROBABLE',
          space: spaces.has(stop.location) ? stop.location : null,
        },
      ]
    }),
  )
  const rooms = [...new Set(rows.map((r) => r.place))].sort((a, b) =>
    a.localeCompare(b, filters.locale, { numeric: true }),
  )
  const room = rooms.includes(filters.room) ? filters.room : ''
  const query = foldSearch(filters.query).split(' ').filter(Boolean)
  const hits = rows.filter(
    (r) =>
      (!room || room === r.place) &&
      query.every((term) => foldSearch([r.name, r.place, r.door].join(' ')).includes(term)),
  )
  return { room, rooms, hits: hits.sort((a, b) => b.chapter - a.chapter) }
}
