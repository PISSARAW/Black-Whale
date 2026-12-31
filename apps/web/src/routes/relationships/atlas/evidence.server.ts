import { questionTopic, topics, readableFrom } from '$lib/server/voyageQuestions'
import { readDataFile } from '$lib/server/data-files'
import { foldSearch } from '@black-whale/archive/search/text'
import type { Context } from './index.server'
import type { Edge, RecordNode } from './graph'
type Source = { number: number; timeline?: { event: string }[] }
type Relic = {
  id: string
  canonicalName: string
  aliases: string[]
  firstVisibleChapter: number
  sightings: { fromChapter: number; locationSlug: string; certainty: string; note: string }[]
}
type Question = NonNullable<ReturnType<typeof questionTopic>>['cards'][number]

// Never infer ignorance from a missing fact. Match an explicit subject in a
// reader-only statement, and skip names shared by several characters.
export function unawareActor(c: Context, text: string) {
  const subjects = [
    ...text.matchAll(
      /(?:^|[.!?]\s+)([^.!?,]{2,62}?) (?:l[’']ignore|ne (?:le )?sait pas|ne (?:le )?savait pas|does not know|did not know|is unaware)\b/giu,
    ),
  ].map((m) => foldSearch(m[1]))
  if (!subjects.length) return
  const hits = [...c.nodes.values()].filter(
    (n) => n.kind === 'person' && subjects.includes(foldSearch(n.name)),
  )
  if (hits.length === 1) return hits[0]
}
function append(c: Context, node: RecordNode, rows: Edge[]) {
  if (!rows.length) return
  c.nodes.set(node.id, node)
  c.edges.push(...rows)
}
// Only use questions whose last supporting chapter is already available.
function questions(c: Context, catalog: Source[]) {
  const scenes = new Map(catalog.map((ch) => [ch.number, ch.timeline]))
  for (const topic of topics) {
    const cards = questionTopic(topic.slug, c.locale, c.data.chapter)?.cards ?? []
    for (const card of cards) {
      const entry = topic.questions.find((q) => q.id === card.id)
      if (!entry?.sources) continue
      const id = 'q:' + topic.slug + '-' + card.id
      const href = '/questions/' + topic.slug + '#' + card.id
      const rows = entry.sources.flatMap((s) => {
        const i = scenes.get(s.chapter)?.findIndex((row) => row.event === s.scene) ?? -1
        const b = 'e:' + s.chapter + '-' + (i + 1)
        if (!c.nodes.has(b)) return []
        return [answerLink(card, { a: id, b, chapter: s.chapter }, href)]
      })
      append(
        c,
        {
          id,
          kind: 'question',
          name: card.question,
          chapter: readableFrom(entry),
          aliases: [entry.query[c.locale]],
          href,
          answer: card.answer,
        },
        rows,
      )
    }
  }
}
function answerLink(card: Question, ids: Pick<Edge, 'a' | 'b' | 'chapter'>, href: string): Edge {
  return { ...ids, href, status: 'index', label: card.question }
}
function sightings(c: Context, object: Relic, id: string) {
  const rows: Edge[] = []
  for (const s of object.sightings) {
    if (s.fromChapter > c.data.chapter) continue
    const location = 'l:' + s.locationSlug
    if (/^tier-[1-5]$/.test(s.locationSlug) && !c.nodes.has(location)) {
      const n = s.locationSlug.at(-1)
      c.nodes.set(location, {
        id: location,
        kind: 'place',
        name: (c.fr ? 'Pont ' : 'Tier ') + n,
        href: '/ship?chapter=' + c.data.chapter + '&tier=' + s.locationSlug,
      })
    }
    if (!c.nodes.has(location)) continue
    rows.push({
      a: id,
      b: location,
      chapter: s.fromChapter,
      label: c.fr ? s.note : 'Recorded location',
      status: s.certainty === 'CONFIRMED' ? 'observed' : 'inferred',
    })
  }
  return rows
}
function objects(c: Context, items: Relic[]) {
  const scenes = [...c.nodes.values()].filter((n) => n.kind === 'scene')
  for (const object of items) {
    if (object.firstVisibleChapter > c.data.chapter) continue
    const id = 'o:' + object.id
    const name = c.fr ? object.canonicalName : object.id.replaceAll('-', ' ')
    const aliases = [object.canonicalName, ...object.aliases]
    const rows = sightings(c, object, id)
    for (const scene of scenes) {
      if ((scene.chapter ?? 0) < object.firstVisibleChapter) continue
      if (!aliases.some((a) => foldSearch(scene.name).includes(foldSearch(a)))) continue
      rows.push({
        a: id,
        b: scene.id,
        label: c.fr ? 'Cité dans la scène' : 'Mentioned in the scene',
        chapter: scene.chapter,
        href: scene.href,
        status: 'observed',
      })
    }
    append(c, { id, name, kind: 'object', aliases, chapter: object.firstVisibleChapter }, rows)
  }
}
export async function enrich(c: Context) {
  const [chapters, relics] = await Promise.all([
    readDataFile<Source[]>('chapters/chapters.json'),
    readDataFile<Relic[]>('objects/objects.json'),
  ])
  questions(c, chapters)
  objects(c, relics)
}
