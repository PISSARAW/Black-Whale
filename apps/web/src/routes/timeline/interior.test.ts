import { frames } from './frames.server'
import { describe, expect, it, vi } from 'vitest'
import { interiorPhoto } from './interior.server'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { illustrate } from './timelineArt.server'

vi.mock('$app/paths', () => ({ base: '' }))

const suite = 'tier-1-royal-residential-sector-room-'
const king = 'tier-1-king-living-quarters'

describe('interior stills for the timeline and cinema reader', () => {
  it.each(Array.from({ length: 14 }, (_, i) => 1001 + i))(
    'shows the salon of suite %i',
    (number) => {
      const src = interiorPhoto(suite + number)
      expect(src).toBe(interiorPhoto(suite + number + '-living'))
      expect(src).toMatch(/^\/photos\/timeline\//)
      expect(existsSync(fileURLToPath(new URL('../../../static' + src, import.meta.url)))).toBe(
        true,
      )
    },
  )
  it.each([
    ['Salon', 'living'],
    ['Oito and Woble Bedroom', 'bedroom'],
    ['Bathroom', 'bathroom'],
    ['Dining Room', 'dining'],
    ['Entrance', 'entrance'],
  ])('respects %s without moving the map', (label, suffix) => {
    const locationId = suite + '1014'
    const source = { id: 'scene', title: 'Scene', summary: '', chapter: 360 }
    const scene = {
      worldEventId: 'scene',
      event: 'Scene',
      locationId,
      location: 'Tier 1 - Room 1014 - ' + label,
    }
    const art = illustrate(source, [scene], new Map())
    expect(art.location).toBe(locationId)
    expect(art.space).toBe(locationId + '-' + suffix)
    expect(art.room).toBe(interiorPhoto(locationId + '-' + suffix))
  })
  it('keeps three distinct views inside 1014 for the interrogation, attack and theft', () => {
    const ids = [
      'ch-360-kurapika-interrogates-the-detail',
      'ch-360-sayird-is-manipulated',
      'ch-361-kurapika-steals-sayird-s-ability',
    ]
    const shots = ids.map((id) => interiorPhoto(suite + '1014', 'Salon', id))
    expect(shots).toEqual(
      ['woble-living-display', 'woble-reverse', 'woble-statuettes'].map(
        (name) => '/photos/timeline/' + name + '.webp',
      ),
    )
    expect(interiorPhoto(king, '', ids[1])).toBe(interiorPhoto(king))
  })
  it('uses the interior of the king’s quarters for the royal audience', () => {
    const source = {
      id: 'ch-382-halkenburg-commits-to-the-succession-contest',
      title: 'Audience',
      summary: '',
      chapter: 382,
    }
    expect(illustrate(source, [], new Map()).room).toBe(interiorPhoto(king))
    expect(interiorPhoto(king)).toContain('nasubi-living-mantel.webp')
  })
  it('leaves explicit photographs, corridors and exterior scenes alone', () => {
    expect(interiorPhoto(suite + '1014-bathroom')).toContain('woble-bathroom.webp')
    expect(interiorPhoto('tier-1-main-corridor')).toContain('main-corridor.webp')
    expect(interiorPhoto(suite + '1014', 'Outside Room 1014')).toBeUndefined()
    expect(interiorPhoto('tier-3-residential-room-3101')).toContain('room-3101.webp')
  })
})

it('ships the selected establishing shots and every alternative angle', () => {
  for (const [main, alternatives] of frames.values()) {
    for (const name of [main, ...Object.values(alternatives ?? {})]) {
      const file = new URL('../../../static/photos/timeline/' + name + '.webp', import.meta.url)
      expect(existsSync(fileURLToPath(file)), name).toBe(true)
    }
  }
})

it('keeps the five landmark views tied to their settings', () => {
  const views = [
    ['kakin-departure-festival', 'ch-359-ship-departs', 'black-whale-at-sea.jpg'],
    [suite + '1012-bedroom', 'ch-368-momoze-is-assassinated', 'momoze-bedroom-canopy.webp'],
    ['tier-1-banquet-hall', 'ch-383-melody-covers-the-twins-escape', 'melodys-concert.jpg'],
    [suite + '1001', 'ch-413-benjamin-proclaims-martial-law', 'benjamin-living-guards.webp'],
    [
      'tier-1-vip-casino',
      'ch-420-tserriednich-encounters-hisoka-in-the-vip-casino',
      'casino-gaming-terraces.webp',
    ],
  ] as const
  for (const [place, id, file] of views) {
    const url = interiorPhoto(place, '', id)
    expect(url).toContain(file)
    expect(existsSync(fileURLToPath(new URL('../../../static' + url, import.meta.url)))).toBe(true)
    expect(interiorPhoto(king, '', id)).toBe(interiorPhoto(king))
  }
})
