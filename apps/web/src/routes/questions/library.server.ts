import type { Locale } from '$lib/i18n/config'
import { questionTopic, readableFrom, topics } from '$lib/server/voyageQuestions'
import { voyageNotes } from '$lib/server/voyageNotes'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { foldSearch } from '@black-whale/archive/search/text'
import events from '../../../../../data/events/events.json'
import chapters from '../../../../../data/chapters/chapters.json'

type Entry = (typeof topics)[number]['questions'][number]
const sections = [
  ['voyage', 'La traversée', 'The voyage', 'departure suite-1014 reading'],
  [
    'royals',
    'Princes de Kakin',
    'Kakin princes',
    'kakin camilla halkenburg twins momoze royal-army royal-family special-orders fourth-prince',
  ],
  [
    'nen',
    'Nen et pouvoirs',
    'Nen and abilities',
    'kurapika guardian-beasts nen-lessons silent-majority theta',
  ],
  ['underworld', 'Mafias et Brigade', 'Mafia and Troupe', 'mafia spiders hisoka heil-ly morena'],
  ['maps', 'Cartes et visites', 'Maps and tours', 'map'],
  ['play', 'Jeux et cinéma', 'Games and films', 'experiences cinema'],
]

const art: Record<string, string[]> = {
  departure: ['kakin-departure-stage'],
  'suite-1014': ['woble-wide'],
  reading: ['banquet-inaugural-hall'],
  kakin: ['banquet-royal-dais'],
  camilla: ['camilla-untouchables-circle', 'camilla-ten'],
  halkenburg: ['halkenburg-living-cleared', 'halkenburg-ren'],
  twins: ['kacho-living-homework'],
  momoze: ['momoze-living-table'],
  'royal-army': ['benjamin-living-guards', 'benjamin-ten'],
  'royal-family': ['nasubi-living-mantel'],
  'special-orders': ['court-bench', 'benjamin-ten'],
  'fourth-prince': ['tserriednich-clock-panelling', 'tserriednich-thumb'],
  kurapika: ['woble-living-display', 'kurapika-chain'],
  'guardian-beasts': ['luzurus-living-sofa'],
  'nen-lessons': ['woble-reverse', 'kurapika-en'],
  'silent-majority': ['woble-threshold'],
  theta: ['room-1004-log-training-wide', 'theta-en'],
  mafia: ['cha-r-post', 'hinrigh-thumb'],
  spiders: ['central-dining-hall-troupe', 'chrollo-ten'],
  hisoka: ['casino-gaming-floor', 'hisoka-guard'],
  'heil-ly': ['room-3101', 'hinrigh-thumb'],
  morena: ['heilly-table', 'morena-thumb'],
  map: ['first-class'],
  experiences: ['standard-three', 'gon-rock'],
  cinema: ['banquet-performance-stage'],
}

const names =
  'Kurapika|Oito|Bill|Woble|Sayird|Woody|Biscuit|Balsamilco|Benjamin|Camilla|Zhang Lei|Tserriednich|Tubeppa|Tyson|Luzurus|Salé-Salé|Halkenburg|Kacho|Fugetsu|Momoze|Marayam|Longhi|Beyond|Nasubi|Chrollo|Hinrigh|Hisoka|Morena|Borksen|Theta|Hanzo|Melody|Senritsu|Furykov|Musse|Mizaistom|Lynch|Zakuro|Bonolenov|Luini|Phinks|Nobunaga|Rihan|Loberry|Myuhan|Salkov|Vincent|Shikaku|Barrigen|Wang|Basho|Steiner'.split(
    '|',
  )
const clans = [
  ['Kakin', /kakin|royal|prince|reine|queen/],
  ['Xi-Yu', /xi yu/],
  ['Cha-R', /cha r\b/],
  ['Heil-Ly', /heil ly|hei ly|morena/],
  ['Brigade fantôme', /brigade|troupe|spiders/],
  ['Hunters', /\bhunters?\b/],
  ['Gardes de Woble', /woble|kurapika|oito/],
] as const
const rooms = [
  ['Casino', /casino/],
  ['Banquet', /banquet/],
  ['Cinéma', /cine(ma|plex)/],
  ['Entrepôt', /entrepot|warehouse/],
  ['Réfectoire', /refectoire|dining hall/],
  ['Tribunal', /tribunal|courtroom/],
] as const
const english: Record<string, string> = {
  'Brigade fantôme': 'Phantom Troupe',
  'Gardes de Woble': 'Woble’s guards',
  Cinéma: 'Cinema',
  Entrepôt: 'Warehouse',
  Réfectoire: 'Dining hall',
  Tribunal: 'Court',
}
const roster = names.map((name) => ({ name, key: ' ' + foldSearch(name) + ' ' }))
function pickTags(labels: typeof clans | typeof rooms, text: string, locale: Locale) {
  return labels
    .filter(([, re]) => re.test(text))
    .map(([label]) => (locale === 'en' ? (english[label] ?? label) : label))
}
function tags(entry: Entry, response: string, locale: Locale) {
  const sources =
    entry.sources?.map(
      (s) =>
        chapters.find((c) => c.number === s.chapter)?.timeline.find((t) => t.event === s.scene)
          ?.location,
    ) ?? []
  const text =
    ' ' +
    foldSearch(
      [
        entry.question.fr,
        entry.question.en,
        entry.query.fr,
        entry.query.en,
        response,
        ...sources,
      ].join(' '),
    ) +
    ' '
  const places = pickTags(rooms, text, locale)
  for (const [number] of text.matchAll(/\b(?:10\d\d|3101)\b/g))
    places.push((locale === 'fr' ? 'Chambre ' : 'Room ') + number)
  for (const [, tier] of text.matchAll(/\b(?:tier|niveau|pont|deck) ([1-5])\b/g))
    places.push((locale === 'fr' ? 'Pont ' : 'Deck ') + tier)
  return {
    person: roster.filter((p) => text.includes(p.key)).map((p) => p.name),
    faction: pickTags(clans, text, locale),
    place: [...new Set(places)],
  }
}
function topicArt(slug: string, cap: number) {
  if (slug === 'morena' && cap < 407) return ['cha-r-cctv-monitor-room', 'morena-thumb']
  if (slug === 'hisoka' && cap < 405) return ['standard-three', 'hisoka-guard']
  return art[slug] ?? ['first-class']
}
function portal(slug: string, locale: Locale) {
  const [id, fr, en] = sections.find((s) => s[3].split(' ').includes(slug)) ?? sections[0]
  return { id, title: locale === 'fr' ? fr : en }
}
function classify(slug: string, entry: Entry) {
  if (entry.resource) return 'guide'
  if (
    ['guardian-beasts#q4', 'guardian-beasts#q9', 'momoze#q4', 'hisoka#q4'].includes(
      slug + '#' + entry.id,
    )
  )
    return 'hypothesis'
  return 'canon'
}

export function library(locale: Locale, limit?: number) {
  const folders = topics
    .flatMap((topic) => {
      const visible = questionTopic(topic.slug, locale, limit)
      if (!visible) return []
      const { path, title } = visible
      const rows = visible.cards.map((card) => {
        const entry = topic.questions.find((q) => q.id === card.id)!
        return {
          id: card.id,
          href: path + '#' + card.id,
          question: card.question,
          alias: entry.query[locale],
          chapters: card.chapters,
          gate: readableFrom(entry),
          kind: classify(topic.slug, entry),
          ...tags(entry, card.answer, locale),
        }
      })
      return [
        {
          slug: topic.slug,
          path,
          title,
          group: portal(topic.slug, locale),
          art: topicArt(topic.slug, limit ?? Infinity),
          first: Math.min(...rows.map((r) => r.gate)),
          rows,
        },
      ]
    })
    .sort((a, b) => a.first - b.first || a.title.localeCompare(b.title, locale))
  const groups = sections.flatMap(([id]) => {
    const members = folders.filter((f) => f.group.id === id)
    if (!members.length) return []
    const featured = members.find(
      (f) =>
        f.slug ===
        (
          {
            voyage: 'departure',
            play: 'experiences',
            royals: 'royal-army',
            nen: 'kurapika',
            underworld: 'hisoka',
          } as Record<string, string>
        )[id],
    )
    return [
      {
        ...members[0].group,
        art: (featured ?? members[0]).art,
        count: members.reduce((n, f) => n + f.rows.length, 0),
      },
    ]
  })
  return { folders, groups, cap: limit ?? null }
}

export function references(slug: string, locale: Locale, limit?: number) {
  const source = topics.find((t) => t.slug === slug)!
  const cards = source.questions.filter((q) => readableFrom(q) <= (limit ?? Infinity))
  return Object.fromEntries(
    cards.map((entry) => {
      const refs =
        entry.sources?.map((ref) => {
          const scene = events.find(
            (e) =>
              e.chapter === ref.chapter &&
              (e.title === ref.scene || e.legacyTitles?.some((title) => title === ref.scene)),
          )
          const anchor =
            slug === 'departure' && entry.id === 'q1' ? 'ch-359-ship-departs' : scene?.id
          const id = anchor && readableEvent(anchor, limit) ? anchor : null
          return {
            number: ref.chapter,
            note: voyageNotes.get(ref.chapter)?.[locale] ?? '',
            event: id,
          }
        }) ?? []
      return [entry.id, refs]
    }),
  )
}
export type Library = ReturnType<typeof library>
export type Folder = Library['folders'][number]
export type Question = Folder['rows'][number]
export type Sources = ReturnType<typeof references>
