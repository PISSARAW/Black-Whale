import cast from '../../../../../../data/characters/characters.json?raw'
import chapters from '../../../../../../data/chapters/chapters.json?raw'
import events from '../../../../../../data/events/events.json?raw'
import { readableEvent } from '../../../../../web/src/lib/server/eventReveals'
import { foldSearch, searchWords } from '../../../../../web/src/lib/search/text'

type Person = {
  id: string
  canonicalName: string
  firstAppearanceChapterId?: string
  identityRevealedInChapterId?: string
}
type Scene = {
  id: string
  chapter: number
  title: string
  summary: string
  sources?: { chapterId: string }[]
}

const people: Person[] = JSON.parse(cast)
const scenes: Scene[] = JSON.parse(events)
const voyage = (JSON.parse(chapters) as { number: number }[])
  .map((c) => c.number)
  .filter((n) => n >= 359 && Number.isInteger(n))
export const latest = Math.max(...voyage)
export function horizon(limit?: string) {
  if (limit === undefined || limit === '') return latest
  if (!/^\d+$/.test(limit)) return 0
  return Math.max(0, ...voyage.filter((n) => n <= Number(limit)))
}

function visible(p: Person, chapter: number) {
  const first = Number(p.firstAppearanceChapterId?.replace(/^ch-/, ''))
  const identity = Number(p.identityRevealedInChapterId?.replace(/^ch-/, '') ?? 0)
  return first <= chapter && identity <= chapter
}

function mentioned(person: Person, text: string) {
  const name = foldSearch(person.canonicalName)
  const names = [name, name.split(' ')[0], foldSearch(person.id.replace(/^prince-/, ''))]
  return names.some((n) => n.length >= 3 && text.includes(' ' + n + ' '))
}

function available(scene: Scene, chapter: number) {
  return (
    scene.chapter >= 359 &&
    scene.chapter <= chapter &&
    readableEvent(scene.id, chapter) &&
    scene.sources?.some((s) => s.chapterId === 'ch-' + scene.chapter)
  )
}

function rank(scene: Scene, words: string[]) {
  const title = new Set(searchWords(scene.title))
  const summary = new Set(searchWords(scene.summary))
  return words.reduce((score, w) => score + (title.has(w) ? 3 : Number(summary.has(w))), 0)
}

export function searchArchive(text: string, chapter: number) {
  if (!voyage.includes(chapter)) throw new Error('Invalid reading horizon')
  const normalized = ' ' + foldSearch(text) + ' '
  const actors = people
    .filter((p) => visible(p, chapter) && mentioned(p, normalized))
    .map((p) => ({ id: p.id, name: p.canonicalName }))
    .slice(0, 12)
  const words = searchWords(text).filter((w) => w.length >= 3)
  const facts = scenes
    .filter((s) => available(s, chapter))
    .map((scene) => ({ scene, weight: rank(scene, words) }))
    .filter((row) => row.weight > 0)
    .sort((a, b) => b.weight - a.weight || b.scene.chapter - a.scene.chapter)
    .slice(0, 10)
    .map(({ scene: { id, chapter, title, summary } }) => ({ id, chapter, title, summary }))
  return { chapter, actors, facts }
}

export type Archive = ReturnType<typeof searchArchive>

// Never silently attach an old interpretation to a rewritten event.
export function checkArchive(archive: Archive, cap: number) {
  if (!voyage.includes(archive.chapter) || archive.chapter > cap) return false
  return (
    archive.actors.every((a) =>
      people.some(
        (p) => p.id === a.id && p.canonicalName === a.name && visible(p, archive.chapter),
      ),
    ) &&
    archive.facts.every((f) =>
      scenes.some(
        (s) =>
          s.id === f.id &&
          available(s, archive.chapter) &&
          s.chapter === f.chapter &&
          s.title === f.title &&
          s.summary === f.summary,
      ),
    )
  )
}
