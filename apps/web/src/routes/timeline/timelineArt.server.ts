import { readDataFile, type CatalogCharacter } from '$lib/server/data-files'
import { isApproximatePortrait, passengerPhoto } from '$lib/photos'
import { interiorPhoto } from './interior.server'
import { treatment } from './treatment.server'

interface Scene {
  event: string
  worldEventId?: string
  charactersInvolved?: string[]
  locationId?: string
  location?: string
}
interface Source {
  id: string
  chapter: number
  title: string
  summary: string
}

function participant(person: CatalogCharacter, source: Source) {
  const first = Number(person.firstAppearanceChapterId?.replace('ch-', ''))
  const reveal = Number(person.identityRevealedInChapterId?.replace('ch-', '') ?? first)
  if (!(first <= source.chapter && reveal <= source.chapter)) return
  const name = person.canonicalName.split(' ')[0]
  // Only print the short name already disclosed in the visible scene.
  const words = new Set((source.title + ' ' + source.summary).split(/[^\p{L}-]+/u))
  if (!name || !words.has(name)) return
  return { name, id: person.id }
}

function sceneFor(scenes: Scene[], source: Source) {
  return (
    scenes.find((s) => s.worldEventId === source.id) ??
    scenes.find((s) => !s.worldEventId && s.event === source.title)
  )
}

// Establishing shots for identified settings without a dedicated room link.
// They illustrate places, never assert character co-presence.
const settings = new Map([
  ['ch-382-halkenburg-commits-to-the-succession-contest', 'tier-1-king-living-quarters-living'],
  [
    'ch-415-oito-is-confined-to-room-1014-s-bedroom',
    'tier-1-royal-residential-sector-room-1014-bedroom',
  ],
  [
    'ch-380-the-cha-r-show-the-troupe-their-surveillance',
    'tier-5-cha-r-family-office-monitor-room',
  ],
  ['ch-404-halkenburg-s-body-dies', 'tier-3-central-hospital-clinic'],
  ['ch-359-ship-departs', 'kakin-departure-festival'],
  ['ch-359-woody-is-found-dead', 'tier-1-royal-residential-sector-room-1014-bathroom'],
  ['ch-366-chrollo-orders-the-hunt-for-hisoka', 'tier-5-area-37564'],
  ['ch-368-momoze-is-assassinated', 'tier-1-royal-residential-sector-room-1012-bedroom'],
  ['ch-374-fugetsu-s-magical-worm-opens', 'magical-worm-tunnel'],
  ['ch-383-melody-covers-the-twins-escape', 'tier-1-banquet-hall'],
  ['ch-383-without-you-rejoins-fugetsu-aboard-the-black-whale', 'magical-worm-tunnel'],
  ['ch-387-tserriednich-understands-parallel-future', 'tier-1-royal-residential-sector-room-1004'],
  ['ch-405-the-real-hisoka-appears-at-the-tier-1-casino', 'tier-1-vip-casino'],
  ['ch-412-oito-reveals-that-the-baby-is-not-woble', 'tier-1-royal-residential-sector-room-1014'],
  [
    'ch-416-benjamin-breaches-room-1004-and-shoots-tserriednich',
    'tier-1-royal-residential-sector-room-1004',
  ],
  [
    'ch-418-tserriednich-watches-benjamin-execute-his-predicted-double',
    'tier-1-royal-residential-sector-room-1004',
  ],
  [
    'ch-419-tserriednich-kills-the-first-four-soldiers-in-the-vvip-corridor',
    'tier-1-vvip-corridor',
  ],
])

export function illustrate(source: Source, scenes: Scene[], people: Map<string, CatalogCharacter>) {
  const scene = sceneFor(scenes, source)
  const participants = [...new Set(scene?.charactersInvolved)].flatMap((id) => {
    const person = people.get(id)
    const photo = person && participant(person, source)
    return photo ? [photo] : []
  })
  const cast = participants
    .flatMap(({ id, name }) => {
      const src = !isApproximatePortrait(id) && passengerPhoto(id)
      return src ? [{ name, src }] : []
    })
    .slice(0, 3)
  const location = settings.get(source.id) ?? scene?.locationId
  return {
    ...treatment(source.id),
    cast,
    participants,
    location: scene?.locationId,
    room: interiorPhoto(location, scene?.location, source.id),
  }
}

export async function loadIllustrator() {
  const [chapters, characters] = await Promise.all([
    readDataFile<{ number: number; timeline?: Scene[] }[]>('chapters/chapters.json'),
    readDataFile<CatalogCharacter[]>('characters/characters.json'),
  ])
  const byChapter = new Map(chapters.map((c) => [c.number, c.timeline]))
  const people = new Map(characters.map((c) => [c.id, c]))
  return (source?: Source) =>
    source ? illustrate(source, byChapter.get(source.chapter) ?? [], people) : null
}
