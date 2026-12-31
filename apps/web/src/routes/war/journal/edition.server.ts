import { loadIllustrator } from '../../timeline/timelineArt.server'
import { readDataFile, type CatalogCharacter } from '$lib/server/data-files'
import { eventRevealChapter } from '@black-whale/archive/server/eventReveals'
import { knowledge } from '$lib/server/warKnowledge'
import { warCases } from '$lib/server/warCases'
import { catalogue } from '$lib/earth/catalogue.server'
import { corridors } from '$lib/earth/journey/corridors'
import { track } from '$lib/earth/journey/sail'
import type { WindowFilters } from '$lib/server/warPeople'
import content from '$lib/server/public-content.json'

type Source = {
  id: string
  chapter: number
  sequence: number
  title: string
  summary: string
  occurredAt?: { day?: number }
}
type Place = { id: string; name: string; nameFr?: string; deck: number | null }
type Chapter = {
  number: number
  title: string
  date?: string
  timeline?: {
    eventId?: string
    event: string
    locationId?: string
    charactersInvolved?: string[]
  }[]
}
type Art = NonNullable<ReturnType<Awaited<ReturnType<typeof loadIllustrator>>>>
const names: Record<string, string> = {
  'VIP Casino': 'Casino VIP',
  'Cha-R Family Office': 'Bureau des Cha-R',
  'Kakin Royal Army': 'Armée royale de Kakin',
  'Phantom Troupe': 'Brigade fantôme',
  'Heil-Ly Family': 'Famille Heil-Ly',
  'Cha-R Family': 'Famille Cha-R',
  'Xi-Yu Family': 'Famille Xi-Yu',
  'Kakin Royal Family': 'Famille royale de Kakin',
  'Hunter Association': 'Association des Hunters',
  'Justice Bureau': 'Bureau de la justice',
  'The Zodiacs': 'Les Zodiaques',
  'Heil-Ly Secret Hideout': 'Planque des Heil-Ly',
  'Supreme Court': 'Cour suprême',
  'Banquet Hall': 'Salle du banquet',
  'VVIP Corridor': 'Couloir VVIP',
  'Central Police Station': 'Commissariat central',
  'Central Hospital': 'Hôpital central',
}
const french: Record<string, string> = content.fr
function translated(text: string) {
  return (
    names[text] ??
    french[text] ??
    text.replace(/^Room (\d+).*/, 'Chambre $1').replace(/^Tier (\d+)$/, 'Pont $1')
  )
}
async function resources(fr: boolean) {
  const [illustrate, characters, factions, places] = await Promise.all([
    loadIllustrator(),
    readDataFile<CatalogCharacter[]>('characters/characters.json'),
    readDataFile<{ id: string; name: string }[]>('factions/factions.json'),
    readDataFile<Place[]>('locations/locations.json'),
  ])
  const translate = (s: string) => (fr ? translated(s) : s)
  const groups = new Map(factions.map((f) => [f.id, { id: f.id, name: translate(f.name) }]))
  const people = new Map(characters.map((p) => [p.id, groups.get(p.factionId ?? '')]))
  const locations = new Map(
    places.map((p) => [
      p.id,
      { id: p.id, deck: p.deck, name: fr && p.nameFr ? p.nameFr : translate(p.name) },
    ]),
  )
  return { illustrate, translate, people, locations, fr }
}
type Resources = Awaited<ReturnType<typeof resources>>
function settings(art: Art, ctx: Resources) {
  const ids = new Set([art.location, ...(art.groups ?? []).map((g) => g.location)])
  return [...ids].flatMap((id) => {
    if (!id) return []
    const place = ctx.locations.get(id)
    return place ? [place] : []
  })
}
function locate(e: Source, art: Art, ctx: Resources) {
  const places = settings(art, ctx)
  if (places.length) return places
  const room = extraRooms.get(e.id)
  const place = room && ctx.locations.get(room)
  return place ? [place] : []
}
const extraRooms = new Map([
  ['ch-411-kurapika-opens-the-second-nen-class', 'tier-1-royal-residential-sector-room-1014'],
  ['ch-412-kurapika-postpones-the-second-nen-class', 'tier-1-royal-residential-sector-room-1014'],
  ['ch-412-oito-reveals-that-the-baby-is-not-woble', 'tier-1-royal-residential-sector-room-1014'],
  ['ch-410-three-soldiers-vanish-in-room-3101', 'tier-3-residential-room-3101'],
  ['ch-407-morena-begins-her-negotiation-game-with-borksen', 'tier-2-heilly-secret-hideout'],
  ['ch-408-morena-reveals-her-goal-and-origins', 'tier-2-heilly-secret-hideout'],
  ['ch-409-borksen-fulfills-a-condition-of-contagion', 'tier-2-heilly-secret-hideout'],
  ['ch-410-borksen-accepts-morena-s-offer', 'tier-2-heilly-secret-hideout'],
])
function dispatch(e: Source, ctx: Resources) {
  const art = ctx.illustrate(e)!
  const people = art.participants.map((p) => ({ ...p, group: ctx.people.get(p.id) }))
  return {
    id: e.id,
    chapterOnly: false,
    number: e.chapter,
    sequence: e.sequence,
    day: e.occurredAt?.day,
    issue: eventRevealChapter(e.id, e.chapter),
    title: ctx.translate(e.title),
    recap: ctx.translate(e.summary),
    places: locate(e, art, ctx),
    people,
    photo: art.room ?? art.groups?.find((g) => g.room)?.room,
    joint: !art.groups,
    category: art.category,
    scale: art.scale,
  }
}
// The only archive event attributed to 393 is not revealed until 405.
// Use its separate, already public chapter scene for the original edition.
function chapterReport(catalog: Chapter[], ctx: Resources) {
  const ch = catalog.find((c) => c.number === 393)
  const shot = ch?.timeline?.find((s) => s.eventId === 'day10-nobunaga-kills-luini')
  if (!shot?.eventId || !shot.locationId) return []
  const place = ctx.locations.get(shot.locationId)
  const names: Record<string, string> = {
    'nobunaga-hazama': 'Nobunaga',
    luini: 'Luini',
    'phinks-magcub': 'Phinks',
    'feitan-portor': 'Feitan',
  }
  const people = (shot.charactersInvolved ?? []).flatMap((id) =>
    names[id] ? [{ id, name: names[id], group: ctx.people.get(id) }] : [],
  )
  return [
    {
      id: shot.eventId,
      chapterOnly: true,
      number: 393,
      issue: 393,
      sequence: 3,
      day: undefined,
      title: ctx.fr ? 'Nobunaga affronte Luini chez les Cha-R' : shot.event,
      recap: ctx.fr
        ? 'Sur le pont 5, Nobunaga tue Luini sous les yeux de Phinks et Feitan. Sur le pont 3, Hinrigh et Wang surveillent la chambre 3101.'
        : 'On Tier 5, Nobunaga kills Luini in front of Phinks and Feitan. On Tier 3, Hinrigh and Wang watch Room 3101.',
      places: place ? [place] : [],
      people,
      photo: '/photos/rooms/tier-5-cha-r-family-office-main-office.webp',
      joint: true,
      category: 'combat' as const,
      scale: 'major' as const,
    },
  ]
}
// Render just the coastline and the two proposed tracks. Keep the rest of the atlas server-side.
function chart(chapter: number, fr: boolean) {
  if (chapter < 359) return
  const atlas = catalogue(chapter, fr)
  const routes = corridors(atlas)
  if (!routes.length) return
  const land = atlas.patches.filter((p) => p.band === 'land' || p.band === 'isle')
  return { land: land.map((p) => p.ring), routes: routes.map(track) }
}
export async function publish(filters: WindowFilters) {
  const { chapter, locale, since } = filters
  const fr = locale === 'fr'
  const [events, catalog, ctx, archive] = await Promise.all([
    readDataFile<Source[]>('events/events.json'),
    readDataFile<Chapter[]>('chapters/chapters.json'),
    resources(fr),
    knowledge({ ...filters, query: '', actor: '' }),
  ])
  const issues = catalog
    .filter((c) => c.number >= Math.max(since, 340) && c.number <= chapter)
    .map((c) => ({ number: c.number, title: ctx.translate(c.title), date: c.date }))
  const reports = events
    .filter((e) => {
      const n = eventRevealChapter(e.id, e.chapter)
      return n >= since && n <= chapter
    })
    .map((e) => dispatch(e, ctx))
    .concat(since <= 393 && chapter >= 393 ? chapterReport(catalog, ctx) : [])
    .sort((a, b) => b.issue - a.issue || b.number - a.number || b.sequence - a.sequence)
  const accounts = [...archive.facts.flatMap((f) => f.edges), ...archive.reader]
  return { reports, issues, accounts, files: warCases(chapter, locale), chart: chart(chapter, fr) }
}
