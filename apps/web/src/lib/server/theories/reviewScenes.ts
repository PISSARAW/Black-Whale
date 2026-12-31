import { foldSearch, searchWords } from '@black-whale/archive/search/text'
import { readDataFile } from '../data-files'

type Timeline = {
  event: string
  worldEventId?: string
  charactersInvolved?: string[]
  locationId?: string
}
export type Chapter = {
  number: number
  timeline: Timeline[]
  keyEvents?: string[]
  description?: string
}
type Event = {
  id: string
  chapter: number
  title: string
  summary?: string
  sources?: { chapterId: string }[]
}
export type Scene = { key: string; title: string; actors: string[]; text: string; href: string }

export async function reviewData() {
  const [chapters, events] = await Promise.all([
    readDataFile<Chapter[]>('chapters/chapters.json'),
    readDataFile<Event[]>('events/events.json'),
  ])
  return { chapters, events }
}

export function scenesFor(row: Chapter, events: Event[]) {
  const chapter = row.number
  const sourced = events.filter(
    (e) => e.chapter === chapter && e.sources?.some((s) => s.chapterId === 'ch-' + chapter),
  )
  const path = '/chapters/' + chapter
  const scenes = timelineScenes(row, sourced, path)
  supplement(scenes, sourced, row)
  if (!scenes.size && row.description)
    scenes.set('description', {
      key: 'description',
      title: row.description,
      actors: [],
      text: row.description,
      href: path,
    })
  return [...scenes.values()]
}

function mergedActors(prior: Scene | undefined, line: Timeline) {
  return [...new Set([...(prior?.actors ?? []), ...(line.charactersInvolved ?? [])])]
}

function timelineScenes(row: Chapter, sourced: Event[], path: string) {
  const chapter = row.number
  const byId = new Map(sourced.map((e) => [e.id, e]))
  const scenes = new Map<string, Scene>()

  for (const [i, line] of row.timeline.entries()) {
    const fact = byId.get(line.worldEventId ?? '')
    const key = fact?.id ?? 'scene:' + chapter + '.' + (i + 1)
    const prior = scenes.get(key)
    scenes.set(key, {
      key,
      title: line.event,
      actors: mergedActors(prior, line),
      text: [prior?.text, line.event, line.locationId, fact?.title, fact?.summary].join(' '),
      href: fact ? '/events/' + encodeURIComponent(key) : path,
    })
  }
  return scenes
}

function supplement(scenes: Map<string, Scene>, sourced: Event[], row: Chapter) {
  const path = '/chapters/' + row.number
  const keyEvents = row.keyEvents ?? []
  for (const fact of sourced) {
    if (!scenes.has(fact.id))
      scenes.set(fact.id, {
        key: fact.id,
        title: fact.title,
        actors: [],
        text: fact.title + ' ' + (fact.summary ?? ''),
        href: '/events/' + encodeURIComponent(fact.id),
      })
  }
  for (const [i, title] of keyEvents.entries()) {
    if (title.trim())
      scenes.set('key:' + i, { key: 'key:' + i, title, actors: [], text: title, href: path })
  }
}

// Identity alone would flag every subplot of a recurring character.
const generic = new Set(
  'prince princes king queen guard guards room tier ship chapter black whale hunter hunters hui guo rou first second third fourth before after with from through into during this their that another only other does will then over when being more than they them each seen while about between uses return under some against still once again even every have both same without another sees open close reach reaches main area estimated change changes move movement lead activate before also'.split(
    ' ',
  ),
)
function words(text: string) {
  return new Set(
    searchWords(text)
      .filter((w) => w.length >= 4 && !generic.has(w))
      .map((w) => (w.length > 5 && !w.endsWith('ss') ? w.replace(/s$/, '') : w)),
  )
}
export function prepare(scene: Scene) {
  return { ...scene, words: words(scene.text) }
}
export function criteria(text: string, actors: string[]) {
  const names = new Set(actors.flatMap((a) => [...words(a)]))
  const all = words(text)
  const named = actors.filter((a) => [...words(a)].some((w) => all.has(w)))
  const terms = [...all].filter((word) => !names.has(word))
  return { terms, actors: named.length ? named : actors, named }
}

function mentionsSubject(
  target: ReturnType<typeof criteria>,
  scene: ReturnType<typeof prepare>,
  terms: string[],
) {
  const mentions = target.actors.flatMap((a) => [...words(a)].filter((w) => scene.words.has(w)))
  if (mentions.length)
    return { terms: [...new Set([...mentions, ...terms])], actors: [] as string[] }
  return null
}

function explicitOutcome(named: string[], text: string, terms: string[]) {
  if (named.length !== 1) return false
  const tokens = foldSearch(text).split(' ')
  const names = words(named[0])
  return tokens.some(
    (w, i) =>
      names.has(w) &&
      ((terms.includes('dies') && tokens[i + 1] === 'dies') ||
        (terms.includes('survive') && ['survive', 'survives'].includes(tokens[i + 1]))),
  )
}
export function matchScene(target: ReturnType<typeof criteria>, scene: ReturnType<typeof prepare>) {
  const actors = target.actors.filter((a) => scene.actors.includes(a))
  const terms = target.terms.filter((w) => scene.words.has(w))
  const specific = terms.filter(
    (t) =>
      ![
        'kill',
        'death',
        'dead',
        'die',
        'dies',
        'killed',
        'survive',
        'survival',
        'encounter',
        'alive',
        'attack',
        'body',
        'another',
      ].includes(t),
  )
  if (!specific.length && actors.length < 2) {
    if (explicitOutcome(target.named, scene.text, terms)) return { terms, actors }
    return null
  }
  if (actors.length && terms.length) return { terms, actors }
  if (terms.length >= 2) return { terms, actors }
  return specific.length ? mentionsSubject(target, scene, terms) : null
}
