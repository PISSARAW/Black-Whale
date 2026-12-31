import type { Locale } from '$lib/i18n/config'
import { publicText } from '$lib/i18n/publicText'
import { loadAbilityVisibility } from './ability-visibility'
import { readFirstAppearanceChapter } from './character-profile'
import { readIdentityRevealChapter } from './character-visibility'
import { readDataFile, type CatalogCharacter } from './data-files'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import content from './public-content.json'
import { voyageNotes, voyagePath } from './voyageNotes'
import french from '../../../../../data/reading/voyage-scenes.fr.json'

interface Character extends CatalogCharacter {
  mangaAppearances?: { chapter: number; status: string }[]
}

interface Scene {
  event: string
  charactersInvolved: string[]
  location?: string
}
interface Chapter {
  number: number
  title: string
  timeline: Scene[]
}
interface EventRecord {
  occursOnBlackWhale?: boolean
  id: string
  chapter: number
  title: string
  sequence: number
}
interface Reader {
  locale: Locale
  limit?: number
}

const translations: Record<string, string> = french
const asPublished = new Map([
  [
    'Lynch strikes Bonolenov disguised as Hisoka and exposes the imposture',
    'Lynch strikes a man who looks like Hisoka.',
  ],
  [
    'Bonolenov neutralizes Zakuro, kills Lynch and keeps using her appearance',
    'Zakuro is knocked out.',
  ],
  [
    'Bonolenov waits through a film in one unidentified cineplex auditorium',
    'The man who looks like Hisoka waits in a cinema.',
  ],
  [
    'Bonolenov, wearing Hisoka, meets the real one',
    'Disguised as Hisoka, Bonolenov spots the real Hisoka.',
  ],
])

function castAtChapter(people: CatalogCharacter[], number: number) {
  return new Map(
    people
      .filter((person) => {
        const first = readFirstAppearanceChapter(person)
        const reveal = readIdentityRevealChapter(person)
        if (first === null || first > number || (reveal ?? 0) > number) return false
        if (number === 368 && person.id === 'tuffdy') return false
        return !([392, 393].includes(number) && person.id === 'bonolenov-ndongo')
      })
      .map(({ id, canonicalName }) => [id, canonicalName]),
  )
}

export function sceneLabel(scene: Pick<Scene, 'event'>, locale: Locale) {
  if (locale === 'fr') return translations[scene.event] ?? scene.event
  return asPublished.get(scene.event) ?? scene.event.replace(/\bRinchi\b/g, 'Lynch')
}

function sceneRecord(scene: Scene, cast: Map<string, string>, locale: Locale) {
  const people = scene.charactersInvolved.flatMap((id) => {
    const name = cast.get(id)
    return name ? [{ id, name }] : []
  })
  const room = scene.location?.match(/\bRoom (\d{3,4})\b/i)?.[1]
  const tier = scene.location?.match(/\bTier ([1-5])\b/i)?.[1]
  return {
    text: sceneLabel(scene, locale),
    flashback: /flashback/i.test(scene.location ?? ''),
    room,
    tier,
    people,
  }
}

// A chapter credit is not evidence that the person shared a specific room or scene.
function otherCredits(people: Character[], number: number, excluded: Set<string>) {
  const credits: Record<
    'appears' | 'mentioned' | 'pictured' | 'flashback',
    { id: string; name: string }[]
  > = {
    appears: [],
    mentioned: [],
    pictured: [],
    flashback: [],
  }
  for (const person of people) {
    if (excluded.has(person.id)) continue
    const status = person.mangaAppearances?.find((entry) => entry.chapter === number)?.status
    const key = status === 'debut' ? 'appears' : status
    if (key && Object.hasOwn(credits, key)) {
      credits[key as keyof typeof credits].push({ id: person.id, name: person.canonicalName })
    }
  }
  return credits
}

export async function visibleRecords(reader: Reader, only?: number) {
  const [chapters, people] = await Promise.all([
    readDataFile<Chapter[]>('chapters/chapters.json'),
    readDataFile<Character[]>('characters/characters.json'),
  ])
  return chapters
    .filter((c) => only === undefined || c.number === only)
    .filter((c) => voyageNotes.has(c.number) && c.number <= (reader.limit ?? Infinity))
    .map((c) => {
      const note = voyageNotes.get(c.number)!
      const cast = castAtChapter(people, c.number)
      const scenes = c.timeline.map((scene) => sceneRecord(scene, cast, reader.locale))
      const included = new Set(scenes.flatMap((s) => s.people.map((p) => p.id)))
      const credits = otherCredits(
        people.filter((p) => cast.has(p.id)),
        c.number,
        included,
      )
      return {
        number: c.number,
        title: reader.locale === 'fr' ? note.titleFr : c.title,
        summary: note[reader.locale],
        scenes,
        credits,
      }
    })
}

export async function voyageIndex(reader: Reader, searchable = false) {
  const [records, related] = await Promise.all([
    visibleRecords(reader),
    searchable ? chapterLinks(reader) : undefined,
  ])
  const people = new Map<string, string>()
  const chapters = records.map(({ scenes, credits, ...chapter }) => {
    const ids = new Set<string>()
    for (const person of [
      ...scenes.flatMap((scene) => scene.people),
      ...Object.values(credits).flat(),
    ]) {
      people.set(person.id, person.name)
      ids.add(person.id)
    }
    const links = related?.(chapter.number)
    // Only the chapter guide needs full-text search. Keep the 12-language index lightweight.
    const keywords =
      links &&
      [
        ...scenes.map((s) => [s.text, s.room].join(' ')),
        ...links.abilities.map((a) => a.name),
        ...links.events.map((e) => e.title),
      ].join(' ')
    return { ...chapter, cast: [...ids], count: scenes.length, keywords }
  })
  return {
    chapters,
    characters: Array.from(people, ([id, name]) => ({ id, name })).sort((a, b) =>
      a.name.localeCompare(b.name, reader.locale),
    ),
  }
}

// Load once per request and apply the same visibility rules in search and on each page.
async function chapterLinks(reader: Reader) {
  const [abilities, visibility, events] = await Promise.all([
    readDataFile<{ id: string; name: string }[]>('abilities/abilities.json'),
    loadAbilityVisibility(),
    readDataFile<EventRecord[]>('events/events.json'),
  ])
  const visible = abilities.filter((a) => visibility.isVisible(a.id, reader.limit))
  return (number: number) => ({
    abilities: relatedNen(number, visible),
    events: relatedEvents(number, reader, events),
  })
}

function relatedNen(number: number, abilities: { id: string; name: string }[]) {
  const associated = voyageNotes.get(number)!.nen
  return abilities
    .filter((a) => associated.includes(a.id))
    .map(({ id, name }) => ({
      id,
      name: id === 'parallel-future' && number < 419 ? 'Parallel Future' : name,
    }))
}

function relatedEvents(number: number, reader: Reader, events: EventRecord[]) {
  return events
    .filter(
      (e) => e.chapter === number && ![396, 397].includes(number) && readableEvent(e.id, number),
    )
    .sort((a, b) => a.sequence - b.sequence)
    .map(({ id, title, occursOnBlackWhale }) => ({
      id,
      aboard: occursOnBlackWhale !== false,
      title: publicText(title, reader.locale, content[reader.locale]),
    }))
}

export async function voyageChapter(slug: string, reader: Reader) {
  const number = Number(slug)
  if (String(number) !== slug || !voyagePath(number) || number > (reader.limit ?? Infinity))
    return null
  const [records, related] = await Promise.all([
    visibleRecords(reader, number),
    chapterLinks(reader),
  ])
  if (!records.length) return null
  return {
    ...records[0],
    ...related(number),
    previous: voyageNotes.has(number - 1) ? number - 1 : null,
    next: voyageNotes.has(number + 1) && number < (reader.limit ?? Infinity) ? number + 1 : null,
  }
}
