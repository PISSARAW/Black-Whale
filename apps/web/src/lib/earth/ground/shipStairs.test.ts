import { move } from './move'
import { Matrix4, Scene } from 'three'
import type { Visitor } from './arrival'
import { expect, it } from 'vitest'
import { theShip } from '../../tour/blueprint'
import { shipFlight } from './shipFlight'
import { levels } from './shipPlan'
import { stairProfile } from './shipStairs'
import { roomsAround } from './shipWalk'

it('joins every adjacent deck in both directions with level landings and bounded rises', () => {
  const decks = levels()
  for (const [i, p] of decks.slice(1).entries()) {
    for (const sign of [-1, 1]) {
      const rise = sign * (decks[i].tier.elevation - p.tier.elevation)
      const route = stairProfile(rise)
      expect(route.height(0)).toBeCloseTo(0)
      expect(route.height(route.length)).toBeCloseTo(rise)
      for (const r of route.runs) {
        expect(r.steps).toBeLessThanOrEqual(14)
        expect(Math.abs(r.top - r.base) / r.steps).toBeLessThanOrEqual(0.18001)
        expect(route.height(r.end + 0.5)).toBeCloseTo(r.top, 10)
      }
      for (let d = 0; d < route.length; d += 0.1) {
        const delta = sign * (route.height(d + 0.1) - route.height(d))
        if (delta < -1e-8 || delta > 0.06) throw Error('Floor discontinuity at ' + d)
      }
    }
  }
})
it('walks down route A, reverses and resumes without replacing either landing', () => {
  const scene = new Scene()
  const ship = theShip()
  const rooms = roomsAround(scene)
  const space = ship.spaces.get('tier-1-route-a-landing')!
  const plan = ship.plans.get(space.tierId)!
  const landing = rooms.load(space)
  const v = { x: landing.at[0], z: landing.at[1], yaw: 0, walked: 0 }
  const dest = ship.spaces.get('tier-2-tier-1-access')!
  const end = { plan: ship.plans.get('tier-2')!, space: dest, point: { x: 8.75, z: -65.8 } }
  const start = { plan, space, rooms, point: { ...v }, yaw: 0, auto: false }
  const route = shipFlight(scene, start, end)
  const before = scene.children.slice()
  v.z += 5
  const down = route.advance(v, 0.04)
  expect(down.height).toBeLessThan(0)
  v.z -= 1
  expect(route.advance(v, 0.04).height).toBeGreaterThan(down.height)
  expect(route.accepts({ ...v, x: v.x + 1.5 })).toBe(false)
  expect(scene.children).toEqual(before)
  v.z -= 4.2
  expect(route.advance(v, 0.04).back).toBe(true)
  route.finish(v, false)
  expect(rooms.load(space)).toBe(landing)
  Object.assign(v, start.point)
  const again = shipFlight(scene, start, end)
  again.toggle()
  for (let i = 0; i < 200; i++) again.advance(v, 0.05)
  expect(again.advance(v, 0).arrived).toBe(true)
  const pool = again.finish(v, true)!
  expect(pool.accept(end.plan, v)).toBe(true)
  pool.clear()
  expect(scene.children).toHaveLength(0)
})

// Capture the visible room transforms relative to the visitor, independent
// of the deck's own origin. All 16 components must survive a change of frame.
function roomView(scene: Scene, eye: Visitor, height: number) {
  scene.updateMatrixWorld(true)
  const view = new Matrix4()
    .makeRotationY(eye.yaw)
    .setPosition(eye.x, 1.65 + height, eye.z)
    .invert()
  const poses = new Map<number, Matrix4>()
  scene.traverse((node) => {
    if (node.type === 'Group') poses.set(node.id, view.clone().multiply(node.matrixWorld))
  })
  return poses
}

it('walks every adjacent pair in both directions using the normal movement controls', () => {
  const decks = levels()
  const scene = new Scene()
  let rooms = roomsAround(scene)
  let plan = decks[0]
  let space = plan.spaces[0]
  const [x, z] = rooms.load(space).at
  const visitor = { x, z, yaw: 0.72, walked: 0 }
  const targets = [...decks.slice(1), ...decks.slice(0, -1).reverse()]
  expect(targets).toHaveLength(20)
  for (const next of targets) {
    const target = next.spaces[0]
    const flight = shipFlight(
      scene,
      { plan, space, rooms, point: { ...visitor }, yaw: visitor.yaw, auto: false },
      { plan: next, space: target, point: { ...visitor } },
    )
    const path = { walls: [], shore: 0, accepts: flight.accepts, floor: () => 0 }
    let step = flight.advance(visitor, 0)
    for (let i = 0; i < 2000 && !step.arrived; i++) {
      move(path, visitor, { dt: 0.04, forward: 1, turn: 0, run: false })
      const before = step
      step = flight.advance(visitor, 0.04)
      if (Math.abs(step.height - before.height) > 0.08 || step.d <= before.d)
        throw Error('Interrupted flight to ' + next.tier.id)
    }
    expect(step.arrived).toBe(true)
    expect(step.height).toBeCloseTo(flight.profile.rise)
    expect(step.pitch).toBeCloseTo(0)
    const beforeExit = roomView(scene, visitor, step.height)
    rooms = flight.finish(visitor, true)!
    const afterExit = roomView(scene, visitor, 0)
    for (const root of rooms.roots()) {
      const prior = beforeExit.get(root.id)!
      const after = afterExit.get(root.id)!
      after.elements.forEach((value, i) => expect(value).toBeCloseTo(prior.elements[i], 8))
    }
    expect(rooms.accept(next, visitor), next.tier.id).toBe(true)
    plan = next
    space = target
  }
  rooms.clear()
  expect(scene.children).toHaveLength(0)
}, 60000)
