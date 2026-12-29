import { describe, expect, it, vi } from 'vitest'
import { readDataFile } from '$lib/server/data-files'
import { loadIllustrator, illustrate } from './timelineArt.server'
import type { Source } from './sceneLinks.server'
import { repeatedViews, atStop, meetingScene, visibleScenes } from './scenePresence'
import { peopleIn, compareTracks, visibleTracks } from './tracks'
import { suggestions } from './peopleSuggestions'
import type { Chapter, Scene } from './navigation'

vi.mock('$app/paths', () => ({ base: '' }))

const photos = await loadIllustrator()
const events = await readDataFile<Source[]>('events/events.json')
function source(id: string) {
  const match = events.find((e) => e.id === id)
  if (!match) throw new Error(id)
  return match
}
function chapterFor(id: string) {
  const row = source(id)
  const art = photos(row)!
  const stops = art.groups?.map(({ ids, location, action, room }) => ({
    action,
    room,
    ids,
    place: location ? { slug: location, name: location } : null,
  }))
  const event = { id, art, stops } as unknown as Scene['event']
  return { number: row.chapter, events: [event] } as Chapter
}
const calls = 'ch-365-zhang-lei-and-tubeppa-approach-room-1014'
const order = 'ch-366-chrollo-orders-the-hunt-for-hisoka'
const trio = 'ch-417-benjamin-infects-tubeppa-and-tyson-with-tsk-17'
const party = 'prince-benjamin,prince-tubeppa,prince-tyson'
const chapters = [chapterFor(calls)]
const people = peopleIn(chapters)

describe('verified scenes from Ship', () => {
  it('distinguishes callers in separate rooms and the group meeting Zhang Lei', () => {
    const pair = visibleTracks('prince-benjamin,prince-tubeppa', people)
    const result = compareTracks(chapters, pair)
    expect(result.counts).toEqual([1, 1])
    expect(result.shared).toBe(0)
    expect(compareTracks(chapters, pair, 'all').lanes.size).toBe(0)
    expect(compareTracks(chapters, visibleTracks('kurapika,queen-oito', people)).shared).toBe(1)
    expect(atStop(chapters[0]!.events[0]!, 'prince-tubeppa')?.slug).toMatch(/1005$/)
  })

  it('keeps the soldiers in their actual posts even within one report', () => {
    const report = chapterFor('ch-413-benjamin-s-soldiers-take-their-pre-martial-law-posts')
    const tracks = visibleTracks('coventoba,yushohi,chiyamasi', peopleIn([report]))
    const event = report.events[0]!
    const result = compareTracks([report], tracks)
    expect(result.counts).toEqual([1, 1, 1])
    expect(result.together).toBe(0)
    expect(compareTracks([report], tracks, 'together').lanes.size).toBe(0)
    expect(result.pairs.filter((p) => p.count).map((p) => p.key)).toEqual(['chiyamasi,yushohi'])
    expect(atStop(event, 'coventoba')?.slug).toMatch(/room-1003$/)
    expect(atStop(event, 'chiyamasi')?.slug).toMatch(/corridor-outside-room-1009$/)
  })

  it('follows Tubeppa into the office without bringing along other suites', () => {
    const suites = chapterFor('ch-366-the-fourteen-suites-one-by-one')
    const filter = {
      key: 'character:prince-tubeppa',
      label: 'Tubeppa',
      ids: new Set([suites.events[0]!.id]),
    }
    const scene = visibleScenes([suites], [filter], [])[0]!.events[0]!
    expect(scene.place?.slug).toMatch(/room-1005$/)
    expect(scene.art?.room).toContain('tubeppa-living-workstation')
    expect(scene.stops?.[0]?.action).toBe('Butch reports to Tubeppa')
    expect(scene.art?.participants.map((p) => p.name).sort()).toEqual(['Butch', 'Tubeppa'])
  })

  it('uses the establishing view once when the same room repeats along a journey', () => {
    const scenes = [
      chapterFor(calls),
      chapterFor('ch-366-the-fourteen-suites-one-by-one'),
      chapterFor('ch-415-martial-law-reaches-camilla-and-rooms-1003-through-1006'),
    ]
    const filter = {
      key: 'character:prince-tubeppa',
      label: 'Tubeppa',
      ids: new Set(scenes.map((c) => c.events[0]!.id)),
    }
    const journey = visibleScenes(scenes, [filter], []).map((chapter) => ({
      chapter,
      event: chapter.events[0]!,
    }))
    expect(journey[0]!.event.art?.room).toContain('1005-living')
    expect([...repeatedViews(journey)]).toEqual([journey[2]!.event.id])
  })

  it('points the selected meeting back to the correct room in Ship', () => {
    const tracks = visibleTracks('prince-benjamin,prince-tubeppa,kurapika,queen-oito', people)
    const result = compareTracks(chapters, tracks, 'kurapika,queen-oito')
    const event = meetingScene(chapters[0]!.events[0]!, result.encounters.get(calls), tracks)
    expect(event.place?.slug).toMatch(/1003$/)
    expect(event.stops).toHaveLength(1)
    expect(event.art?.participants.map((p) => p.name)).not.toContain('Benjamin')
  })

  it('intersects the place and person in one scene, not just one summary', () => {
    const filter = (key: string) => ({ key, label: key, ids: new Set([calls]) })
    const room = filter('place:tier-1-royal-residential-sector-room-1005')
    const find = (name: string) => visibleScenes(chapters, [room, filter('character:' + name)], [])
    expect(find('prince-benjamin')).toHaveLength(0)
    expect(peopleIn(find('prince-tubeppa')).map((p) => p.name)).toEqual(['Tubeppa'])
  })

  it('recovers the surveillance and distinguishes the three-person meeting from a pair', () => {
    const held = chapterFor('ch-417-balsamilco-and-coventoba-are-held-under-surveillance')
    expect(peopleIn([held]).map((p) => p.id)).toContain('balsamilco-might')
    const joined = chapterFor(trio)
    const all = [...chapters, joined, held]
    const cast = peopleIn(all)
    const result = compareTracks(all, visibleTracks(party, cast), 'together')
    expect([...result.lanes.keys()]).toEqual([trio])
    expect(result.together).toBe(1)
    const ranked = suggestions(cast, all, { chapter: joined, event: joined.events[0]! })
    expect(ranked.scene.map((p) => p.id)).toEqual(party.split(','))
    expect(new Set([...ranked.scene, ...ranked.related, ...ranked.rest]).size).toBe(cast.length)
  })

  it('does not turn a mention, a missing passenger or a likeness into a meeting', () => {
    const event = photos(source(order))!
    expect(event.participants.map((p) => p.name)).toEqual(['Chrollo'])
    expect(event.mentions).toEqual(['Hisoka', 'Illumi'])
    const returned = photos(source('ch-383-without-you-rejoins-fugetsu-aboard-the-black-whale'))!
    expect(returned.participants.map((p) => p.name)).toEqual(['Fugetsu'])
    const law = photos(source('ch-415-martial-law-reaches-camilla-and-rooms-1003-through-1006'))!
    expect(law.mentions).toEqual(['Zhang Lei'])
    expect(law.participants.map((p) => p.id)).not.toContain('prince-zhanglei')
  })

  it('withholds mentions until the character identity is public', () => {
    const later = {
      id: 'hisoka',
      canonicalName: 'Hisoka',
      firstAppearanceChapterId: 'ch-340',
      identityRevealedInChapterId: 'ch-377',
    }
    expect(illustrate(source(order), [], new Map([['hisoka', later]])).mentions).toEqual([])
  })
})
