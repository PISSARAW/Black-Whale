import { describe, it, expect } from 'vitest'
import { buildCineplexDetails, CINEPLEX_SCREEN_CORRIDOR, swingDirections } from './cineplexView'
import * as THREE from 'three'
import { disposeBanquetDetails } from './banquetDetailBuilder'
import { DeckMood, deckLook, hullRoll } from './deckMood'
import { theShip } from './blueprint'
const ship = theShip()
describe('deck atmosphere', () => {
  it('uses the parent deck for apartments and intermediate decks', () => {
    expect(deckLook(ship, 'interior-room-1014')).toBe(deckLook(ship, 'tier-1'))
    expect(deckLook(ship, 'tier-4-b')).toBe(deckLook(ship, 'tier-4'))
    expect(new Set([1, 2, 3, 4, 5].map((n) => deckLook(ship, 'tier-' + n)))).toHaveLength(5)
  })
  it('eases to a stable target independently of frame rate', () => {
    const at = (fps: number) => {
      const mood = new DeckMood()
      mood.update(ship, 'tier-1', 0)
      for (let i = 0; i < fps; i++) mood.update(ship, 'tier-5', 1 / fps)
      return mood
    }
    const mood = at(30)
    expect(mood.value.fog).toBeCloseTo(at(60).value.fog, 5)
    expect(mood.value.fog).toBeLessThan(deckLook(ship, 'tier-5').fog)
    mood.update(ship, 'tier-5', 10)
    mood.update(ship, 'tier-5', 1)
    expect(mood.update(ship, 'tier-5', 1)).toBe(false)
    expect(mood.value).toEqual(deckLook(ship, 'tier-5'))
  })
  it('stops at zero comfort strength and stays under a fifth of a degree', () => {
    for (let i = 0; i < 300; i++) {
      expect(Math.abs(hullRoll(i, 0))).toBe(0)
      expect(Math.abs(hullRoll(i, 1))).toBeLessThan(Math.PI / 900)
    }
  })
})
it('sways the suspended panels while keeping the corridor stationary', () => {
  const group = buildCineplexDetails({
    THREE,
    plan: ship.plans.get('interior-cineplex')!,
    spaceId: CINEPLEX_SCREEN_CORRIDOR,
    reveal: false,
  })!
  const signs = group.getObjectByName('suspended-directions')!
  swingDirections(group, 2)
  expect(signs.rotation.x).toBeGreaterThan(0)
  expect(group.rotation.x).toBe(0)
  swingDirections(group, 0)
  expect(signs.rotation.x).toBe(0)
  disposeBanquetDetails(group)
})
