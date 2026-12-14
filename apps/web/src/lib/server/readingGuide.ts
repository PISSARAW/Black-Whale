import { guideLanguages } from '$lib/reading/guideLanguages'
import names from '../../../../../data/reading/voyage-names.json'
import { voyageIndex } from './voyage'
import { readDataFile } from './data-files'
import { readFirstAppearanceChapter, type CatalogCharacterRecord } from './character-profile'
import { readIdentityRevealChapter } from './character-visibility'
import { effectiveLimit } from './effectiveLimit'
import { voyageNotes } from './voyageNotes'

// An undated identity correction can change the public name itself.
export function directoryChapter(person: CatalogCharacterRecord) {
  return (
    readIdentityRevealChapter(person) ??
    (person.identity ? null : readFirstAppearanceChapter(person))
  )
}

interface GuideCopy {
  code: string
  label: string
  title: string
  description: string
  questionsLabel: string
  chapter: string
  namesLabel: string
  limit: string
  apply: string
  clear: string
  empty: string
  text: string
  reference: string
  url: string
  questions: Record<number, string>
  notes?: Record<number, string>
}

const files = import.meta.glob<GuideCopy>('../../../../../data/reading/international/*.json', {
  import: 'default',
  eager: true,
})

export const editions = guideLanguages.map((language) => {
  const copy = files['../../../../../data/reading/international/' + language.code + '.json']
  if (!copy || copy.code !== language.code)
    throw new Error('Missing Black Whale edition ' + language.code)
  return { ...language, copy }
})
export type Edition = (typeof editions)[number]

const spellings = new Map(Object.entries(names))
export function nameVariants(id: string) {
  const person = spellings.get(id)
  if (!person) return []
  const { other, ...scripts } = person
  return [...new Set([...Object.values(scripts), ...other])]
}

export function translatedQueries(chapter: number) {
  return editions.flatMap(({ copy }) =>
    copy.notes && copy.questions[chapter] ? [copy.questions[chapter]] : [],
  )
}

function directoryEntry(person: { id: string; name: string }, code: string) {
  const entry = spellings.get(person.id)
  if (!entry) return []
  const local =
    code === 'ar' || code === 'ja' || code === 'ko' || code === 'zh' || code === 'ru'
      ? entry[code]
      : entry.latin
  const variants = [...new Set([local, person.name, entry.ja, ...entry.other])]
  return [{ id: person.id, variants }]
}

export async function readingGuide(edition: Edition, limit?: number) {
  const { code, copy } = edition
  const [archive, people] = await Promise.all([
    voyageIndex({ locale: code === 'fr' ? 'fr' : 'en', limit }),
    readDataFile<CatalogCharacterRecord[]>('characters/characters.json'),
  ])
  const cap = effectiveLimit(limit, Math.max(...voyageNotes.keys()))
  const visible = new Set(
    people
      .filter((p) => cap === undefined || (directoryChapter(p) ?? Infinity) <= cap)
      .map((p) => p.id),
  )
  // Only serialize the reader's projection, including the list of people and question headings.
  const chapters = archive.chapters.map(({ number, summary }) => {
    const note = code === 'en' || code === 'fr' ? summary : copy.notes?.[number]
    if (!note?.trim()) throw new Error('Missing ' + code + ' highlight for chapter ' + number)
    return { number, note, question: copy.questions[number] }
  })
  return {
    edition,
    limit,
    chapters,
    people: archive.characters
      .filter((p) => visible.has(p.id))
      .flatMap((person) => directoryEntry(person, code)),
  }
}
export type Guide = Awaited<ReturnType<typeof readingGuide>>
