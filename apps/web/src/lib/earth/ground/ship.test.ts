import { Scene } from 'three'
import { expect, it } from 'vitest'
import { theShip } from '../../tour/blueprint'
import { roomAt } from './shipRooms'
import { ring } from './ring'
import { levels, nearestSpace } from './shipPlan'
import { otherLevel, passages, roomsAround } from './shipWalk'
import { interiorPoint } from '../../tour/geometry'

it('boards every space from the same tour blueprint and releases its scenery', () => {
  const scene = new Scene()
  const failures: string[] = []
  for (const space of theShip().spaces.values()) {
    const room = roomAt(scene, 115, space.id)
    const [x, z] = room.at
    if (!room.accepts({ x, z })) failures.push(space.id)
    expect(room.source).toBe('tour/' + space.id)
    expect(scene.getObjectByProperty('isMesh', true)).toBeDefined()
    room.dispose()
    expect(scene.children).toHaveLength(0)
  }
  expect(failures).toEqual([])
}, 120000)

it('lands on the film ring and stops at its edges', () => {
  const scene = new Scene()
  const arena = ring(scene)
  expect(arena.accepts({ x: arena.at[0], z: arena.at[1] })).toBe(true)
  expect(arena.accepts({ x: 8, z: 0 })).toBe(false)
  arena.dispose()
  expect(scene.children).toHaveLength(0)
})

it('targets every deck and both directions of ship crossings', () => {
  const decks = levels()
  expect(decks).toHaveLength(11)
  for (const [i, plan] of decks.entries()) {
    expect(otherLevel(plan, 1)).toBe(decks[i + 1])
    expect(otherLevel(plan, -1)).toBe(decks[i - 1])
    for (const space of plan.spaces) {
      const [x, z] = interiorPoint(space.footprint)
      expect(nearestSpace(plan, { x, z }).id).toBe(space.id)
    }
  }
  for (const l of theShip().links) {
    if ([l.from, l.to].includes('kakin-departure-festival')) continue
    expect(passages(l.from, { x: l.at[0], z: l.at[1] }).some((p) => p.to.id === l.to)).toBe(true)
    const [x, z] = l.atTo ?? l.at
    expect(passages(l.to, { x, z }).some((p) => p.to.id === l.from)).toBe(true)
  }
})
it('keeps both sides of the gate loaded while walking through the opening', () => {
  const scene = new Scene()
  const plan = theShip().plans.get('tier-1')!
  const gate = 'tier-1-princes-quarters-gate'
  const d = plan.doorways.find((p) => p.a === gate || p.b === gate)!
  const x = (d.start[0] + d.end[0]) / 2,
    z = (d.start[1] + d.end[1]) / 2
  const rooms = roomsAround(scene)
  const before = rooms.load(theShip().spaces.get(gate)!)
  for (let i = -5; i <= 5; i++) {
    const p = {
      x: x + (d.start[0] === d.end[0] ? i * 0.09 : 0),
      z: z + (d.start[1] === d.end[1] ? i * 0.09 : 0),
    }
    const current = nearestSpace(plan, p)
    rooms.nearby(plan, current, p)
    rooms.show(1.65, p)
    expect(rooms.accept(plan, p)).toBe(true)
    expect(rooms.load(before.space)).toBe(before)
    expect(scene.children.length).toBeGreaterThanOrEqual(2)
  }
  rooms.clear()
  expect(scene.children).toHaveLength(0)
})
