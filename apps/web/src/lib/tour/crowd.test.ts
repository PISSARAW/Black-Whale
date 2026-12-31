import { CrowdFigures } from './crowdFigures'
import { describe, it, expect, vi } from 'vitest'
import * as THREE from 'three'
import { theShip } from './blueprint'
import { EMPTY_WORLD } from './hatsu'
import { pointInPolygon, closestPointOnSegment } from './geometry'
import { crowdCircuits, passengerAt } from './crowdFlow'
import { CrowdView, crowdLimit, type CrowdFrame } from './crowdView'
import type { BuiltTierView } from './TierView'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

const ship = theShip()
const fourth = ship.plans.get('tier-4')!
const passage = 'tier-4-central-passage'
const route = crowdCircuits(fourth).find((c) => c.spaceId === passage)!
const far: Vec2 = [999, 999]
function setup(): CrowdFrame {
  const deck = { rooms: [{ spaceId: passage, mesh: new THREE.Mesh() }] } as unknown as BuiltTierView
  return {
    enabled: true,
    plan: fourth,
    deck,
    visitor: [-39, -17.5],
    delta: 0.1,
    calm: false,
    world: EMPTY_WORLD,
    actors: {},
  }
}

describe('anonymous passengers', () => {
  it('excludes the royal decks, interiors, the bulkhead and the dining routine', () => {
    for (const plan of ship.plans.values()) {
      const paths = crowdCircuits(plan)
      if (['tier-3', 'tier-4', 'tier-5'].includes(plan.tier.id))
        expect(paths.length).toBeGreaterThan(0)
      else expect(paths).toEqual([])
      for (const path of paths) expect(path.spaceId).not.toMatch(/bulkhead|transverse/)
    }
  })
  it.each(['tier-3', 'tier-4', 'tier-5'])(
    'keeps walkers inside %s and clear of walls and pillars',
    (tier) => {
      const plan = ship.plans.get(tier)!
      for (const path of crowdCircuits(plan)) {
        const space = ship.spaces.get(path.spaceId)!
        const walls = plan.walls.filter((w) => w.spaceId === path.spaceId)
        let clearance = Infinity
        for (let seconds = 0; seconds < path.length; seconds += 0.18) {
          const { at } = passengerAt(path, 0, { seconds, visitor: far })
          if (!pointInPolygon(at, space.footprint)) throw Error(path.spaceId)
          for (const wall of walls) {
            const p = closestPointOnSegment(at, wall.start, wall.end)
            clearance = Math.min(clearance, Math.hypot(p[0] - at[0], p[1] - at[1]))
          }
        }
        expect(clearance, path.spaceId).toBeGreaterThan(0.55)
      }
    },
  )
  it('keeps a stable identity while changing stride and yielding to a visitor', () => {
    const pose = passengerAt(route, 3, { seconds: 5, visitor: far })
    const next = passengerAt(route, 3, { seconds: 5.1, visitor: far })
    expect(next.seed).toBe(pose.seed)
    expect(next.stride).toBeGreaterThan(pose.stride)
    expect(passengerAt(route, 3, { seconds: 5, visitor: pose.at }).distance).toBeGreaterThan(0.9)
  })
  it('keeps the groups separated over a long visit', () => {
    for (const seconds of [0, 5, 45, 300, 3600]) {
      const people = Array.from({ length: route.count }, (_, i) =>
        passengerAt(route, i, { seconds, visitor: far }),
      )
      for (const [i, p] of people.entries()) {
        const q = people[(i + 1) % people.length]
        expect(Math.hypot(p.at[0] - q.at[0], p.at[1] - q.at[1])).toBeGreaterThan(1)
      }
    }
  })
  it.each(['low', 'high'] as const)(
    'renders %s passengers with shared Tour geometry, one draw per body and independent joints',
    (tier) => {
      const scene = new THREE.Scene()
      const crowd = new CrowdView(THREE, scene, tier)
      const frame = setup()
      const receive = vi.fn()
      frame.field = { radius: 100, floor: 0, pressure: false, receive }
      crowd.update(frame)
      expect(receive.mock.calls[0][0]).toHaveLength(crowd.count)
      expect(crowd.count).toBeGreaterThan(0)
      expect(crowd.count).toBeLessThan(crowdLimit(tier))
      for (let i = 1; i < 8; i++) crowd.update(frame)
      expect(crowd.count).toBe(crowdLimit(tier))
      const contacts = scene.getObjectByName('passenger-contacts') as
        THREE.InstancedMesh | undefined
      expect(contacts?.count ?? 0).toBe(tier === 'high' ? crowd.count : 0)
      const actors = scene.children.filter((a) => a !== contacts) as THREE.SkinnedMesh[]
      expect(actors).toHaveLength(crowd.count)
      expect(actors.every((a) => a.isSkinnedMesh && a.geometry.hasAttribute('skinWeight'))).toBe(
        true,
      )
      expect(new Set(actors.map((a) => a.skeleton)).size).toBe(actors.length)
      expect(actors[0].skeleton.bones.length).toBeGreaterThan(20)
      const release = [...new Set(actors.map((a) => a.geometry))].map((g) => vi.spyOn(g, 'dispose'))
      const skeletons = actors.map((a) => vi.spyOn(a.skeleton, 'dispose'))
      crowd.dispose()
      expect(scene.children).toHaveLength(0)
      for (const fn of [...release, ...skeletons]) expect(fn).toHaveBeenCalledOnce()
    },
  )
  it('keeps positions and poses still under reduced motion', () => {
    const scene = new THREE.Scene()
    const crowd = new CrowdView(THREE, scene, 'low')
    const frame = { ...setup(), calm: true }
    crowd.update(frame)
    const mesh = scene.children[0] as THREE.SkinnedMesh
    const pose = () => mesh.skeleton.bones.flatMap((b) => b.matrixWorld.toArray())
    const snapshot = pose()
    crowd.update(frame)
    expect(pose()).toEqual(snapshot)
    crowd.update({ ...frame, calm: false })
    expect(pose()).not.toEqual(snapshot)
    crowd.dispose()
  })
  it('hides the crowd when disabled, off deck, emptied or sealed', () => {
    const scene = new THREE.Scene()
    const crowd = new CrowdView(THREE, scene, 'low')
    const frame = setup()
    crowd.update({ ...frame, enabled: false })
    expect(scene.children).toHaveLength(0)
    crowd.update(frame)
    for (const change of [
      { deck: null },
      { enabled: false },
      { world: { ...EMPTY_WORLD, shut: [passage] } },
      { world: { ...EMPTY_WORLD, emptied: [passage] } },
    ]) {
      crowd.update({ ...frame, ...change })
      expect(crowd.count).toBe(0)
      expect(scene.children.every((m) => !m.visible)).toBe(true)
    }
    crowd.dispose()
  })
})

it('retains the Tour figure’s articulated silhouette up close and switches to its far model', () => {
  const scene = new THREE.Scene()
  const crowd = new CrowdFigures(THREE, scene, 2)
  const person = passengerAt(route, 0, { seconds: 1, visitor: far })
  crowd.draw({ ...person, distance: 3 }, false)
  crowd.draw({ ...person, distance: 30 }, false)
  const actors = scene.children as THREE.SkinnedMesh[]
  const close = actors[0]
  const farthest = actors.at(-1)!
  expect(close.geometry.getAttribute('position').count).toBeGreaterThan(
    farthest.geometry.getAttribute('position').count,
  )
  for (const actor of actors) {
    actor.updateMatrixWorld(true)
    actor.skeleton.update()
    const sample = new THREE.Vector3()
    const bounds = new THREE.Box3()
    for (let n = 0; n < actor.geometry.getAttribute('position').count; n++)
      bounds.expandByPoint(actor.getVertexPosition(n, sample))
    const height = bounds.max.y - bounds.min.y
    expect(height).toBeGreaterThan(1.25)
    expect(height).toBeLessThan(2.4)
  }
  crowd.dispose()
})
