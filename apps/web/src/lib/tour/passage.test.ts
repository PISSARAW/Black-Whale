import { describe, it, expect } from 'vitest'
import { Group } from 'three'
import { theShip } from './blueprint'
import { createAnimatedDoor } from './doorAnimator'
import { aimedDoor, Passage, liftDeck, liftStart } from './passage.svelte'
import { DINING_VISIT_SPACES } from './diningVisit'
import { linkUnderfoot } from './navigation'
import type { BuiltTierView } from './TierView'

const ship = theShip()
const { passage, landing } = DINING_VISIT_SPACES
const link = ship.links.find((l) => l.from === passage && l.to === landing)!
const down = { link, to: landing }
function start() {
  const control = new Passage()
  control.offer(down, null)
  control.activate()
  return control
}
function doorAt(z = 0) {
  return createAnimatedDoor({
    rooms: ['a', 'b'],
    center: [0, z],
    floor: 1,
    height: 2.5,
    leaves: [{ hingeGroup: new Group(), baseRotationY: 0, maxSwing: 1.5 }],
  })
}

describe('virtual lift', () => {
  it('starts on the existing public stair and offers both directions only there', () => {
    const url = new URL('https://example.org/tour?route=lift&space=' + passage)
    expect(linkUnderfoot(ship.links, passage, liftStart(url)!.at)).toEqual(down)
    expect(liftDeck(down)).toBe(5)
    expect(liftDeck({ link, to: passage })).toBe(4)
    url.searchParams.set('space', landing)
    expect(liftStart(url)).toBeNull()
    for (const other of ship.links.filter((l) => l !== link))
      expect(liftDeck({ link: other, to: other.to })).toBeNull()
  })
  it('closes, requests a single transfer and opens only on arrival', () => {
    const c = start()
    expect(c.phase).toBe('closing')
    expect(c.tick(down, 0.6, false)).toBeNull()
    expect(c.phase).toBe('travel')
    const ticket = c.tick(down, 1.2, false)!
    expect(ticket).toEqual(down)
    expect(c.tick(down, 5, false)).toBeNull()
    expect(c.pending(ticket)).toBe(true)
    c.arrive()
    c.tick(null, 0.6, false)
    expect(c.busy).toBe(false)
  })
  it('skips animated delays with reduced motion and drops a cancelled transfer', () => {
    const c = start()
    const ticket = c.tick(down, 0, true)!
    expect(ticket).toEqual(down)
    c.activate()
    expect(c.pending(ticket)).toBe(false)
    c.offer({ ...down }, null)
    c.activate()
    c.tick(down, 0, true)
    expect(c.pending(ticket)).toBe(false)
  })
  it('cancels on a sealed or changed landing', () => {
    for (const found of [null, { link, to: passage }]) {
      const c = start()
      c.tick(down, 0.6, false)
      expect(c.tick(found, 1.5, false)).toBeNull()
      expect(c.busy).toBe(false)
    }
  })
})
describe('door interaction', () => {
  it('targets the closest visible doorway facing the visitor on the same floor', () => {
    const near = doorAt(),
      far = doorAt(-1)
    const room = { mesh: { visible: true }, doors: { animatedDoors: [far, near] } }
    const deck = { rooms: [room] } as unknown as BuiltTierView
    const v = { at: [0, 3] as [number, number], yaw: 0, eye: 2, space: 'b' }
    expect(aimedDoor(deck, v)).toBe(near)
    expect(aimedDoor(deck, { ...v, yaw: Math.PI })).toBeNull()
    expect(aimedDoor(deck, { ...v, eye: 5 })).toBeNull()
    expect(aimedDoor(deck, { ...v, space: 'c' })).toBeNull()
    room.mesh.visible = false
    expect(aimedDoor(deck, v)).toBeNull()
  })
  it('holds beyond automatic range, releases and clears a held leaf when leaving', () => {
    const d = doorAt(),
      c = new Passage()
    c.offer(null, d)
    c.activate()
    d.update({ x: 0, z: 4 }, 0.25)
    expect(d.openProgress).toBeGreaterThan(0)
    c.activate()
    d.update({ x: 0, z: 4 }, 0.25)
    expect(d.targetProgress).toBe(0)
    c.activate()
    d.update({ x: 0, z: 6 })
    expect(d.held).toBe(false)
  })
  it('closes on release between the automatic opening and closing radii', () => {
    const door = doorAt()
    door.hold(true)
    door.update({ x: 0, z: 2.7 }, 0.5)
    door.hold(false)
    door.update({ x: 0, z: 2.7 }, 0.5)
    expect(door.targetProgress).toBe(0)
    expect(door.openProgress).toBeLessThan(0.1)
  })
  it('clears the sill at sprint speed and never closes on a visitor', () => {
    const d = doorAt()
    d.update({ x: 0, z: 0.6 }, 1 / 60)
    expect(d.leaves[0].hingeGroup.rotation.y).toBe(1.5)
    d.hold(false)
    d.update({ x: 0, z: 0 }, 1)
    expect(d.openProgress).toBe(1)
  })
  it('swings consistently across frame rates', () => {
    const run = (hz: number) => {
      const d = doorAt()
      for (let i = 0; i < hz / 2; i++) d.update({ x: 0, z: 2.3 }, 1 / hz)
      return d.openProgress
    }
    expect(run(30)).toBeCloseTo(run(144), 9)
  })
})
it('recognises an oblique approach and clears the sill from either side even on release', () => {
  const door = doorAt()
  const deck = {
    rooms: [{ mesh: { visible: true }, doors: { animatedDoors: [door] } }],
  } as unknown as BuiltTierView
  for (const sign of [-1, 1]) {
    const space = sign === 1 ? 'a' : 'b'
    const visitor = {
      space,
      at: [2 * sign, 3 * sign] as [number, number],
      eye: 2,
      yaw: sign === 1 ? 0 : Math.PI,
    }
    expect(aimedDoor(deck, visitor)).toBe(door)
    door.hold(true)
    door.hold(false)
    door.update({ x: 0, z: sign * 1.3, y: 2 }, 0.01)
    expect(door.openProgress).toBe(1)
  }
})
