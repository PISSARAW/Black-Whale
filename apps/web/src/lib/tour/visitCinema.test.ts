import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { theShip } from './blueprint'
import { roomExits } from './walkExits'
import { walkChoices, primaryDirection } from './visitDirections'
import { VisitCinema } from './visitCinema.svelte'
import { VisitWalk, type WalkFrame } from './visitWalk.svelte'
import { floorRoute } from './floorRoute'
import { VisitLens } from './visitLens.svelte'
import { viewpointUrl } from './pageNavigation'
import { visitItinerary, adjacentStop } from './visitItinerary'
import { finishVisitDeck, lightPassengers } from './visitLighting'
import { createDeckMaterials } from './deckMaterials'
import { qualityProfile } from './quality'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

const ship = theShip()
const spaceId = 'tier-1-banquet-hall'
const tierId = ship.spaces.get(spaceId)!.tierId
const plan = ship.plans.get(tierId)!
const at: Vec2 = [-3.6, 3.9]

describe('wayfinding', () => {
  const choices = walkChoices(plan, at, roomExits(ship, plan, spaceId))
  it('lists walkable distances through the aisles and around the furniture', () => {
    expect(choices.map((i) => Math.round(i.range))).toEqual([18, 36, 41, 45])
    const last = choices.at(-1)!
    expect(last.exit.room.id).toBe('tier-1-royal-approach')
    expect(last.range).toBeCloseTo(44.8, 1)
  })
  it('shows the remaining detour as each waypoint is passed', () => {
    const walk = new VisitWalk(() => {})
    const { exit, range } = choices.at(-1)!
    walk.update({ plan, at, room: spaceId } as WalkFrame)
    walk.exit(exit)
    expect(walk.remaining).toBe(Math.round(range))
    for (const point of floorRoute(plan, at, exit.at)) {
      const previous = walk.remaining
      walk.steer({ at: point, pace: 2, delta: 0.01, enabled: true, moving: false }, [0, 0])
      expect(walk.remaining).toBeLessThanOrEqual(previous)
    }
    expect(walk.remaining).toBe(0)
    expect(walk.destination).toBeNull()
  })
  it('picks one route and changes the suggestion when looking back', () => {
    const front = primaryDirection(choices, -0.08)
    expect(front).toHaveLength(1)
    expect(front[0].exit.room.id).toBe('tier-1-royal-approach')
    expect(primaryDirection(choices, Math.PI)[0].exit.room.id).not.toBe(front[0].exit.room.id)
    expect(primaryDirection([], 0)).toEqual([])
  })
})

describe('camera links', () => {
  const pose = { space: spaceId, at, heading: -0.08, pitch: -0.12 }
  const options = { current: new URL('https://example.org/fr/tour?zoom=3'), spaceId, tierId }
  it('keeps the lens on a shared link, drops stale magnification on reset', () => {
    const link = viewpointUrl({ ...options, pose: { ...pose, zoom: 1.75 } })
    const lens = new VisitLens()
    lens.restoreZoom(link.searchParams.get('zoom'))
    expect(lens.zoom).toBe(1.75)
    expect(lens.field(72, 0, false)).toBeLessThan(72)
    expect(viewpointUrl({ ...options, pose }).searchParams.has('zoom')).toBe(false)
    expect(viewpointUrl(options).searchParams.has('zoom')).toBe(false)
  })
  it('ignores malformed and out-of-range levels', () => {
    const lens = new VisitLens()
    for (const raw of [null, '', '0.9', '-1', '0x2', 'Infinity', 'NaN', '42', '3.50001']) {
      lens.scale(3.5)
      lens.restoreZoom(raw)
      expect(lens.field(72, 0, false)).toBe(72)
    }
  })
})
describe('panoramic tour', () => {
  it('waits for the stage, pans over twelve seconds and stops on pause', () => {
    const tour = new VisitCinema()
    tour.toggle()
    expect(tour.pan(1, 0.1, false)).toBe(1)
    const next = vi.fn()
    tour.next = next
    let yaw = 0
    for (let i = 0; i < 24; i++) yaw = tour.pan(yaw, 0.25, false)
    expect(tour.progress).toBe(50)
    expect(yaw).toBeCloseTo(Math.PI * 0.21, 4)
    tour.pause()
    expect(tour.pan(yaw, 3, false)).toBe(yaw)
    expect(next).not.toHaveBeenCalled()
    tour.toggle()
    for (let i = 0; i < 24; i++) yaw = tour.pan(yaw, 0.25, true)
    expect(yaw).toBeCloseTo(Math.PI * 0.21, 4)
    expect(next).toHaveBeenCalledTimes(1)
    expect(tour.progress).toBe(0)
  })
  it('respects chapter limits, visits each room once and wraps in both directions', () => {
    const all = visitItinerary(ship, null)
    const stops = visitItinerary(ship, 363)
    expect(stops.length).toBeGreaterThan(0)
    expect(stops.length).toBeLessThan(all.length)
    expect(stops.every((s) => s.chapter <= 363)).toBe(true)
    expect(new Set(all.map((s) => s.spaceId)).size).toBe(all.length)
    expect(adjacentStop(-1, 1, all.length)).toBe(0)
    expect(adjacentStop(0, -1, all.length)).toBe(all.length - 1)
    expect(adjacentStop(all.length - 1, 1, all.length)).toBe(0)
  })
})

describe('deck and passenger lighting', () => {
  it.each(['low', 'high'] as const)('composes the visit finish with %s deck materials', (tier) => {
    const paint = createDeckMaterials(THREE, qualityProfile({ tier, coarse: false }))
    finishVisitDeck(paint)
    for (const mat of [paint.surface, paint.skylit]) {
      const shader = { ...THREE.ShaderLib.lambert, uniforms: {} }
      mat.onBeforeCompile(shader as never, undefined as never)
      expect(shader.vertexShader).toContain('vVisitPoint=')
      expect(shader.fragmentShader).toContain('fwidth(along)')
      expect(shader.fragmentShader).toContain('#include <opaque_fragment>')
      expect(mat.customProgramCacheKey()).toContain('visit-finish')
    }
  })
  it('shades shared passenger cloth once, preserving glass and ink', () => {
    const near = new THREE.Group()
    const solid = new THREE.MeshBasicMaterial({ vertexColors: true })
    const glass = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true })
    const ink = new THREE.MeshBasicMaterial()
    for (const mat of [solid, solid, glass, ink])
      near.add(new THREE.Mesh(new THREE.BoxGeometry(), mat))
    lightPassengers(near)
    const shader = { ...THREE.ShaderLib.basic }
    solid.onBeforeCompile(shader as never, undefined as never)
    expect(shader.vertexShader.match(/vec3 vVisitNormal/g)).toHaveLength(1)
    expect(glass.customProgramCacheKey()).not.toContain('visit-fabric')
    expect(ink.customProgramCacheKey()).not.toContain('visit-fabric')
  })
})
