import type { PageData } from '../$types'
import { storylines, type Storyline } from '$lib/reading/storylines'
import { foldSearch } from '@black-whale/archive/search/text'
import { SvelteURLSearchParams } from 'svelte/reactivity'
import type { Range } from '$lib/war/knowledge/types'
export type Panel = Extract<PageData['panel'], { view: 'recap' }>
type Report = Panel['edition']['reports'][number]
export type Entry = ReturnType<typeof journalEntries>[number]
export const sections = {
  summary: ['À la une', 'Front page'],
  board: ['À bord', 'On board'],
  threads: ['Intrigues', 'Storylines'],
  timeline: ['Chronologie', 'Timeline'],
  crossings: ['Croisements', 'Intersections'],
  archive: ['Archives', 'Archives'],
  mine: ['Mon journal', 'My news'],
  saved: ['Favoris', 'Bookmarks'],
} as const
export type Section = keyof typeof sections
const topics = {
  royal: ['Guerre de succession', 'Succession War'],
  loss: ['Disparitions', 'Losses'],
  combat: ['Affrontements', 'Clashes'],
  travel: ['Traversée', 'Voyage'],
  pact: ['Alliances', 'Alliances'],
  nen: ['Nen', 'Nen'],
  story: ['À bord', 'On board'],
  pursuit: ['La traque d’Hisoka', 'Hunt for Hisoka'],
  departure: ['Avant la traversée', 'Before departure'],
  future: ['Le Diable de Laplace', 'Laplace’s Devil'],
}
function subject(row: Report): keyof typeof topics {
  if (row.number >= 419 && row.people.some((p) => p.id === 'prince-tserriednich')) return 'future'
  if (row.people.some((p) => p.id === 'hisoka' || p.id === 'chrollo-lucilfer')) return 'pursuit'
  if (row.number < 358) return 'departure'
  return row.category
}
function photo(row: Report, story?: Storyline) {
  if (story === 'morena-borksen') return '/photos/timeline/heilly-table.webp'
  if (row.photo) return row.photo
  if (row.number < 358) return '/earth/globe-preview.webp'
  if (story === 'nen-classes') return '/photos/timeline/woble-wide.webp'
  return '/voyage/black-whale-at-sea.jpg'
}
function feature(row: Report, fr: boolean) {
  switch (row.id) {
    case 'ch-420-tserriednich-encounters-hisoka-in-the-vip-casino':
      return fr
        ? 'Au casino, le quatrième prince tombe sur Hisoka'
        : 'The fourth prince runs into Hisoka at the casino'
    case 'ch-420-tserriednich-descends-the-emergency-stair-and-reaches-the-exterior-deck':
      return fr ? 'Les passerelles ont disparu' : 'The bridges have vanished'
    case 'ch-420-tserriednich-discovers-the-casino-patrols-killed-without-gunfire':
      return fr ? 'Les patrouilles n’ont pas tiré' : 'The patrols never fired'
    case 'ch-420-hisoka-kills-the-patrols-while-tserriednich-escapes-the-predicted-death':
      return fr
        ? 'Le prince échappe à la mort qu’il vient de voir'
        : 'The prince evades the death he just witnessed'
    default:
      return row.title
  }
}
function summary(row: Report, fr: boolean) {
  if (row.number !== 420) return row.recap
  const lines = [
    [
      'Les soldats gisent entre les machines. Leurs blessures évoquent une lame. Rien n’indique qu’ils aient eu le temps de faire feu.',
      'The soldiers lie among the machines. Their wounds suggest a blade. There is no sign they had time to fire.',
    ],
    [
      'Un seul joueur est resté devant les machines de pachinko. Tserriednich s’apprête à tirer quand Hisoka surgit derrière lui. Le prince active le Diable de Laplace.',
      'One player is still at the pachinko machines. As Tserriednich prepares to fire, Hisoka slips behind him. The prince activates Laplace’s Devil.',
    ],
    [
      'Dans sa vision, Hisoka le tue. Tserriednich modifie ses gestes et survit.',
      'In his vision, Hisoka kills him. Tserriednich changes his movements and survives.',
    ],
    [
      'Au bout de l’escalier de secours, les soldats occupent le pont extérieur. Le prince songe à faire demi-tour.',
      'At the foot of the emergency stairs, soldiers fill the open deck. The prince considers turning back.',
    ],
  ]
  return lines[row.sequence - 1]?.[fr ? 0 : 1] ?? row.recap
}
function place(row: Report, fr: boolean) {
  const pos = row.places[0]
  if (!pos) return ''
  if (!pos.deck || pos.name.match(/^(Niveau|Pont|Tier) \d/i)) return pos.name
  return (fr ? 'Pont ' : 'Tier ') + pos.deck + ' · ' + pos.name
}
function standard(row: Report, fr: boolean, thread: string) {
  const main = row.people[0]
  return {
    heading: feature(row, fr),
    summary: summary(row, fr),
    topic: thread,
    first: row.number,
    person: main?.name ?? '',
    actor: main?.id,
    role: main?.group?.name ?? '',
    place: place(row, fr),
    reference: feature(row, fr),
    brief: '',
  }
}
function channel(story: Storyline | undefined, topic: keyof typeof topics, fr: boolean) {
  return story ? storylines[story][fr ? 'fr' : 'en'] : topics[topic][fr ? 0 : 1]
}
function links(row: Report) {
  if (row.chapterOnly)
    return {
      href: '/chapters/' + row.number + '?chapter=' + row.number,
      ship: '/ship?tier=tier-5&location=tier-5-cha-r-family-office&positions=0',
    }
  return { href: '/events/' + row.id, ship: '/ship?eventId=' + row.id }
}
export function journalEntries(panel: Panel, fr: boolean) {
  const annotations = new Map(
    panel.stories.flatMap((s) =>
      s.chapters.map((c) => [c.href, { ...c, story: s.id, storyTitle: s.title }] as const),
    ),
  )
  return panel.edition.reports.map((row) => {
    const { href, ship } = links(row)
    const step = annotations.get(href)
    const story = step?.story
    const topic = subject(row)
    const thread = channel(story, topic, fr)
    const journal = step?.journal ?? standard(row, fr, thread)
    return {
      ...row,
      href,
      ship,
      journal,
      story,
      thread,
      key: 'story:' + (story ?? topic),
      storyTitle: step?.storyTitle ?? thread,
      image: photo(row, story),
      recap: step?.recap ?? row.recap,
      where: journal.place || place(row, fr),
    }
  })
}
export type Tag = { id: string; name: string }
export function tags(e: Entry, fr: boolean) {
  const actors = e.people.flatMap((p) => [
    { id: 'actor:' + p.id, name: p.name },
    ...(p.group ? [{ id: 'group:' + p.group.id, name: p.group.name }] : []),
  ])
  if (e.journal.actor && !actors.some((a) => a.id === 'actor:' + e.journal.actor))
    actors.push({ id: 'actor:' + e.journal.actor, name: e.journal.person })
  const rooms = e.places.flatMap((p) => [
    { id: 'room:' + p.id, name: p.name },
    ...(p.deck ? [{ id: 'deck:' + p.deck, name: (fr ? 'Pont ' : 'Tier ') + p.deck }] : []),
  ])
  return [
    ...new Map([{ id: e.key, name: e.thread }, ...actors, ...rooms].map((t) => [t.id, t])).values(),
  ]
}
export function indexOfTags(rows: Entry[], fr: boolean) {
  return new Map(rows.flatMap((e) => tags(e, fr)).map((t) => [t.id, t]))
}
export function matches(entries: Entry[], query: string, fr: boolean) {
  const words = foldSearch(query)
    .replace(/\b(chapitre|chapter|ch|chap)\b/g, '')
    .trim()
    .split(/\s+/)
  return entries.filter((e) => {
    const j = e.journal
    const text = foldSearch(
      [
        e.number,
        e.issue,
        e.title,
        e.recap,
        e.storyTitle,
        j.heading,
        j.topic,
        j.person,
        e.where,
        j.summary,
        ...tags(e, fr).map((t) => t.name),
      ].join(' '),
    )
    return words.every((w) => text.includes(w))
  })
}
export function issueLead(rows: Entry[], chapter: number) {
  function rank(e: Entry) {
    if (e.story === 'nen-classes' && e.number === 412) return 7
    if (e.number !== e.issue) return -1
    return { landmark: 5, major: 4, regular: 2, minor: 1 }[e.scale] + Number(!!e.story)
  }
  return rows
    .filter((e) => e.issue === chapter)
    .sort((a, b) => rank(b) - rank(a) || a.sequence - b.sequence)[0]
}
export function journalUrl(
  range: Range,
  section: Section,
  { item, query }: { item?: Entry; query?: string } = {},
) {
  const params = new SvelteURLSearchParams({
    since: String(range.since),
    chapter: String(range.chapter),
  })
  if (section !== 'summary') params.set('section', section)
  if (item) params.set('entry', item.id)
  if (query) params.set('q', query)
  return '/war?' + params
}
export function editionUrl(range: Range, chapter: number) {
  return journalUrl({ ...range, chapter, since: Math.min(range.since, chapter) }, 'summary')
}
