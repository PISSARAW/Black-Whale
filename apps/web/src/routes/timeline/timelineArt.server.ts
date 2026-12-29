import { readDataFile, type CatalogCharacter } from '$lib/server/data-files'
import { isApproximatePortrait, passengerPhoto } from '$lib/photos'
import { interiorView } from './interior.server'
import { stopAction } from './journeyLabels.server'
import { treatment } from './treatment.server'

import { sceneLinks, mentioned, type Source, type ChapterScene as Scene } from './sceneLinks.server'

function participant(person: CatalogCharacter, source: Source) {
  const first = Number(person.firstAppearanceChapterId?.replace('ch-', ''))
  const reveal = Number(person.identityRevealedInChapterId?.replace('ch-', '') ?? first)
  if (!(first <= source.chapter && reveal <= source.chapter)) return
  const name = person.id === 'prince-zhanglei' ? 'Zhang Lei' : person.canonicalName.split(' ')[0]
  // Only print the short name already disclosed in the visible scene.
  const words = new Set((source.title + ' ' + source.summary).split(/[^\p{L}-]+/u))
  if (!name || !name.split(' ').every((word) => words.has(word))) return
  return { name, id: person.id }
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

// Photo captions for wider views that cannot be inferred from a map link.
const captions = new Map([
  ['ch-359-ship-departs', 'Off the coast of Kakin'],
  ['ch-368-momoze-is-assassinated', 'Room 1012 (Momoze)'],
  ['ch-383-melody-covers-the-twins-escape', 'Banquet Hall'],
])

function offstage(source: Source, people: Map<string, CatalogCharacter>, visible: Set<string>) {
  return mentioned.get(source.id)?.flatMap((id) => {
    const person = people.get(id)
    const name = person && !visible.has(id) && participant(person, source)?.name
    return name ? [name] : []
  })
}

export function illustrate(source: Source, scenes: Scene[], people: Map<string, CatalogCharacter>) {
  const links = sceneLinks(source, scenes)
  const scene = links.length === 1 ? links[0] : undefined
  const ids = links.flatMap((s) => s.charactersInvolved ?? [])
  const participants = [...new Set(ids)].flatMap((id) => {
    const person = people.get(id)
    const photo = person && participant(person, source)
    return photo ? [photo] : []
  })
  const cast = participants.flatMap(({ id, name }) => {
    const src = !isApproximatePortrait(id) && passengerPhoto(id)
    return src ? [{ name, src }] : []
  })

  const visible = new Set(participants.map((p) => p.id))
  const groups = links
    .map((s) => ({
      ids: s.charactersInvolved?.filter((id) => visible.has(id)) ?? [],
      location: s.locationId,
      action: stopAction(s),
      ...interiorView(s.locationId, s.location, source.id),
    }))
    .filter((g) => g.ids.length > 0)
  const location = settings.get(source.id) ?? scene?.locationId
  return {
    ...treatment(source.id),
    caption: captions.get(source.id),
    cast,
    participants,
    groups: links.length > 1 ? groups : undefined,
    mentions: offstage(source, people, visible),
    location: scene?.locationId,
    ...interiorView(location, scene?.location, source.id),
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
