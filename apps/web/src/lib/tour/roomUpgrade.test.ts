import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { theShip } from './blueprint'
import { hasCabinVent, CabinVents } from './cabinVent'
import { roomConditionOf } from './roomCondition'
import { roomSoundProfileOf } from './roomSound'
import { roomAudioBasisKey } from './roomAudioKey'
import { lineCompartment } from './roomLining'
import { InspectionBeam, registerLamp } from './roomInspection'
import { roomActivity } from './roomActivity'
import { TierView } from './TierView'
import { EMPTY_WORLD } from './hatsu'
import { createDeckMaterials } from './deckMaterials'
import { qualityProfile } from './quality'

const ship = theShip()
const space = ship.spaces.get('tier-4-general-area-east-cabin-port-1')!
const plan = ship.plans.get(space.tierId)!
const id = space.id
describe('room coverage', () => {
  it('keeps the reveal layer clear and confines sliding shutters to passenger cabins', () => {
    expect(lineCompartment({ THREE, plan, spaceId: id, reveal: true })).toBeNull()
    expect([...ship.spaces.keys()].filter(hasCabinVent)).toHaveLength(16)
    expect(new Set([...ship.spaces.values()].map(roomActivity))).toHaveLength(6)
  })
  it('updates the vent sound and invalidates only the affected audio neighbourhood', () => {
    const condition = roomConditionOf({ space, tier: plan.tier })
    const open = roomSoundProfileOf(space, condition)
    expect(open.ventilation.level).toBeGreaterThan(0)
    expect(roomSoundProfileOf(space, condition, [id]).ventilation.level).toBeCloseTo(
      open.ventilation.level * 0.23,
      6,
    )
    const doorways = [{ a: id, b: 'hall', start: [0, 0] as const, end: [1, 0] as const }]
    const key = (spaceId: string, closed: string[]) =>
      roomAudioBasisKey({ spaceId, doorways, closed })
    for (const here of [id, 'hall']) expect(key(here, [id])).not.toEqual(key(here, []))
    expect(key('elsewhere', [id])).toEqual(key('elsewhere', []))
  })
  it('animates the shutter, honours reduced motion and clears the beam on exit', () => {
    const materials = createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false }))
    const view = new TierView(THREE, materials)
    const deck = view.build({ ship, tierId: space.tierId, world: EMPTY_WORLD, reveal: false })
    try {
      const group = deck.rooms.find((r) => r.spaceId === id)!.details!
      expect(group.userData.roomLightBytes).toBeGreaterThan(0)
      expect(group.userData.roomLightBytes).toBeLessThanOrEqual(64 * 64 * 4)
      const cover = group.getObjectByName('cabin-vent-cover')!
      const vents = new CabinVents()
      const time = { delta: 0.05, calm: false }
      vents.step(deck, [], time)
      vents.step(deck, [id], time)
      expect(cover.position.y).toBeGreaterThan(0)
      expect(cover.position.y).toBeLessThan(0.35)
      vents.step(deck, [id], { ...time, calm: true })
      expect(cover.position.y).toBe(0)
      const lamp = registerLamp(group)
      const beam = new InspectionBeam()
      beam.step(deck, id, { ...time, enabled: true })
      expect(lamp.value).toBeGreaterThan(0)
      beam.step(null, undefined, { ...time, enabled: true })
      expect(lamp.value).toBe(0)
    } finally {
      view.dispose(deck)
    }
  })
})
