import { describe, expect, it, vi } from 'vitest'
import { createNenTechniqueState, transitionNen } from '@black-whale/nen-engine'
import * as THREE from 'three'
import { buildShip, floorOf } from './blueprint'
import { dustOf } from './dust'
import { createAnimatedDoor } from './doorAnimator'
import { LaplaceFigures } from './laplaceFigures'
import { LaplaceRoomReplay } from './laplaceRoomReplay'
import { LAPLACE_SECONDS, LaplaceTimeline, type LaplacePose } from './laplaceTimeline'
import { applyLaplacePatch, applyTourSolidChange, laplacePatch } from './laplaceWorldPatch'
import type { SolidHold } from './cast/worldPieces'
import type { TierRoomView } from './TierView'

const pose: LaplacePose = {
  tierId: 'tier-1',
  position: [1, 2],
  yaw: 0.3,
  pitch: 0.1,
  ground: 7,
  eye: 8.6,
  stride: 0,
  moving: false,
  seated: false,
}

function endVision(timeline: LaplaceTimeline) {
  timeline.advance(LAPLACE_SECONDS, pose, 15)
  return timeline.advance(0, pose, 15)
}

describe('Laplace Devil replay', () => {
  it('restores the origin before applying events and replays exactly the captured duration', () => {
    const timeline = new LaplaceTimeline()
    const restore = vi.fn()
    const interaction = vi.fn()
    expect(timeline.begin(restore)).toBe(true)
    timeline.advance(0, pose, 5)
    expect(timeline.begin(restore)).toBe(false)
    timeline.advance(1, pose, 6)
    timeline.recordPose({ ...pose, position: [2, 2], moving: true })
    timeline.record(interaction)
    expect(endVision(timeline)).toEqual(pose)
    expect(restore).toHaveBeenCalledOnce()
    expect(timeline.clock(15)).toBe(5)
    expect(timeline.pose?.position).toEqual(pose.position)
    timeline.applyEvents()
    expect(interaction).not.toHaveBeenCalled()

    timeline.advance(0.5, { ...pose, position: [1, 8] }, 15.5)
    expect(timeline.pose?.position).toEqual([1.5, 2])
    timeline.advance(0.5, pose, 16)
    timeline.applyEvents()
    timeline.applyEvents()
    expect(interaction).toHaveBeenCalledOnce()
    timeline.advance(9, pose, 25)
    timeline.advance(0, pose, 25)
    expect(timeline.phase).toBe('idle')
    expect(timeline.pose).toBeUndefined()
    expect(timeline.clock(25)).toBe(15)
  })

  it('replays accepted Nen states and their object targets in recorded order', () => {
    const timeline = new LaplaceTimeline()
    timeline.begin(() => {})
    timeline.advance(0, pose, 5)
    let nen = createNenTechniqueState()
    const actions = [
      { type: 'TEN' },
      { type: 'REN' },
      { type: 'ON', on: true, distribution: { hands: 1 } },
      { type: 'ON', on: false },
      { type: 'KEN', on: true },
      { type: 'KO', zone: 'hands' },
      { type: 'GYO', on: true },
      { type: 'SHU', objectId: 'table', on: true },
    ] as const
    for (const [index, action] of actions.entries()) {
      timeline.advance(1, pose, 6 + index)
      const next = transitionNen(nen, action)
      expect(next.accepted).toBe(true)
      nen = next.state
      timeline.recordNen(action, nen)
    }
    endVision(timeline)
    expect(timeline.replayNen).toBeUndefined()
    for (const [index, action] of actions.entries()) {
      timeline.advance(1, pose, 16 + index)
      timeline.applyEvents()
      expect(timeline.cue?.action).toBe(action.type)
    }
    expect(timeline.replayNen).toMatchObject({ ko: 'hands', gyo: true, shu: ['table'] })
    expect(timeline.cue?.target).toBe('table')
  })

  it('does not blend positions across decks', () => {
    const timeline = new LaplaceTimeline()
    timeline.begin(() => {})
    timeline.advance(0, pose, 5)
    timeline.advance(1, pose, 6)
    timeline.recordPose({ ...pose, tierId: 'tier-2', position: [2, 2] })
    endVision(timeline)
    timeline.advance(0.5, pose, 15.5)
    expect(timeline.pose).toEqual(pose)
    timeline.advance(0.5, pose, 16)
    expect(timeline.pose?.tierId).toBe('tier-2')
  })

  it('honours live object changes while applying unrelated recorded changes', () => {
    const before = { solids: { cup: { carrier: null, at: [1, 2] }, lamp: { on: false } } }
    const after = { solids: { cup: { carrier: 'double', at: [3, 4] }, lamp: { on: true } } }
    const live = { solids: { ...before.solids, cup: { ...before.solids.cup, carrier: 'visitor' } } }
    const patch = laplacePatch(before, after)!
    expect(applyLaplacePatch(live, patch)).toEqual({
      solids: { cup: live.solids.cup, lamp: after.solids.lamp },
    })
  })

  it('replays scene-driven object motion until the live visitor moves the object', () => {
    const timeline = new LaplaceTimeline()
    const solids: Record<string, SolidHold> = { cup: { at: [0, 0] } }
    timeline.begin(() => {
      solids.cup = { at: [0, 0] }
    })
    timeline.advance(0, pose, 5)
    timeline.advance(1, pose, 6)
    applyTourSolidChange(() => solids, { id: 'cup', next: { at: [1, 0] } }, timeline)
    timeline.advance(1, pose, 7)
    applyTourSolidChange(() => solids, { id: 'cup', next: { at: [2, 0] } }, timeline)
    endVision(timeline)

    timeline.advance(1, pose, 16)
    timeline.applyEvents()
    expect(solids.cup.at).toEqual([1, 0])
    applyTourSolidChange(() => solids, { id: 'cup', next: { at: [8, 0] } }, timeline)
    timeline.advance(1, pose, 17)
    timeline.applyEvents()
    expect(solids.cup.at).toEqual([8, 0])
  })

  it('replays the recorded dust and door after the visitor takes a different path', () => {
    const timeline = new LaplaceTimeline()
    const replay = new LaplaceRoomReplay(timeline)
    const ship = buildShip()
    const plan = ship.plans.get('tier-1')!
    const hall = ship.spaces.get('tier-1-banquet-hall')!
    const dust = dustOf(hall, plan.tier)!
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(dust.positions, 3))
    const [x, y, z] = dust.positions
    const door = createAnimatedDoor({ center: [x, z], floor: y - 1, height: 2, leaves: [] })
    const room: TierRoomView = {
      spaceId: hall.id,
      dust,
      motes: new THREE.Points(geometry),
      doors: Object.assign(new THREE.Group(), {
        animatedDoors: [door],
      }),
      mesh: new THREE.Mesh(),
      fittings: new THREE.Mesh(),
      edges: new THREE.LineSegments(),
      seams: new THREE.LineSegments(),
      patterns: new THREE.LineSegments(),
      panes: null,
      details: null,
    }
    const decks = [{ root: new THREE.Group(), rooms: [room], lampAir: null }]
    const eye = new THREE.Vector3(x, y, z)
    const initial = dust.positions.slice()
    timeline.begin(() => {})
    replay.begin()
    timeline.advance(0, pose, 5)
    replay.stepDust(room, { delta: 0, clock: 5, impulses: [] })
    replay.stepDoors(decks, { delta: 0, eye })
    timeline.advance(0.1, pose, 5.1)
    replay.stepDust(room, {
      delta: 0.1,
      clock: 5.1,
      impulses: [{ at: [x, y, z], radius: 2, strength: 0.2 }],
    })
    replay.stepDoors(decks, { delta: 0.1, eye })
    const recorded = dust.positions.slice()
    const open = door.openProgress
    expect(recorded).not.toEqual(initial)
    expect(open).toBeGreaterThan(0)

    endVision(timeline)
    replay.restore()
    expect(dust.positions).toEqual(initial)
    expect(door.openProgress).toBe(0)
    timeline.advance(0.1, pose, 15.1)
    replay.stepDust(room, { delta: 0.1, clock: 5.1, impulses: [] })
    replay.stepDoors(decks, { delta: 0.1, eye: new THREE.Vector3(x + 50, y, z) })
    expect(dust.positions).toEqual(recorded)
    expect(door.openProgress).toBe(open)
  })

  it('reveals the personal Nen beast above the visitor only during replay', () => {
    const timeline = new LaplaceTimeline()
    const scene = new THREE.Scene()
    const ship = buildShip()
    const hall = ship.spaces.get('tier-1-banquet-hall')!
    const ground = floorOf(hall, ship.plans.get(hall.tierId)!.tier)
    const visitor = { ...pose, position: hall.footprint[0], ground, eye: ground + 1.65 }
    const materials: THREE.MeshBasicMaterial[] = []
    const figures = new LaplaceFigures({
      THREE,
      scene,
      ship,
      glow: (color) => {
        const material = new THREE.MeshBasicMaterial({ color })
        materials.push(material)
        return material
      },
    })
    timeline.begin(() => {})
    timeline.advance(0, visitor, 5)
    figures.update({ tierId: visitor.tierId, reducedMotion: true, timeline })
    expect(figures.trace(timeline)?.beastY).toBeNull()

    figures.start(endVision(timeline)!)
    figures.update({ tierId: visitor.tierId, reducedMotion: true, timeline })
    const beast = scene.getObjectByName('laplace-hovering-beast')!
    expect(beast.getObjectByName('faceless-hood')).toBeDefined()
    expect(figures.trace(timeline)?.beastY).toBeGreaterThan(visitor.eye)
    expect(figures.trace(timeline)?.doubleAt).toEqual(visitor.position)
    timeline.advance(10, visitor, 25)
    timeline.advance(0, visitor, 25)
    figures.update({ tierId: visitor.tierId, reducedMotion: true, timeline })
    expect(beast.visible).toBe(false)
    figures.dispose()
    materials.forEach((material) => material.dispose())
  })
})
