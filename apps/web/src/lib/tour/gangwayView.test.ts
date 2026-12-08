import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { theShip, floorOf } from './blueprint'
import { buildGangwayView, PRINCE_VIEW_SPACE } from './gangwayView'
import { mangaViewById, viewsForSpace } from './mangaViews'
import { distanceToBoundary, pointInPolygon } from './geometry'
import { TSERRIEDNICH_EXTERIOR } from './tserriednichRoute'

const ship = theShip()

describe('royal liner exterior', () => {
  it('lets the film mount the same royal liner on the Black Whale hull', () => {
    const tour = buildGangwayView(THREE, ship)!
    const film = buildGangwayView(THREE, ship, { linerOnly: true })!
    for (const name of ['royal-liner-hull', 'royal-liner-terrace-4', 'royal-lit-windows']) {
      const source = tour.root.getObjectByName(name) as THREE.Mesh
      const mounted = film.root.getObjectByName(name) as THREE.Mesh
      expect(mounted.geometry.getAttribute('position').array).toEqual(
        source.geometry.getAttribute('position').array,
      )
    }
    expect(film.root.getObjectByName('royal-liner-basin')).toBeUndefined()
    expect(film.root.getObjectByName('retractable-gangway:tier-2-tier-1-access')).toBeUndefined()
    tour.dispose()
    film.dispose()
  })

  it('joins every retractable crossing to its real endpoints and retracts at the quay', () => {
    const view = buildGangwayView(THREE, ship)!
    view.root.updateMatrixWorld(true)
    for (const link of ship.links.filter((candidate) => candidate.retractable)) {
      const bridge = view.root.getObjectByName(`retractable-gangway:${link.from}`)!
      const source = ship.spaces.get(link.from)!
      const target = ship.spaces.get(link.to)!
      const sourceY = floorOf(
        source,
        ship.tiers.find((tier) => tier.id === source.tierId)!,
      )
      const targetY = floorOf(
        target,
        ship.tiers.find((tier) => tier.id === target.tierId)!,
      )
      const start = new THREE.Vector3(link.at[0], sourceY, link.at[1])
      const to = link.atTo ?? link.at
      const finish = new THREE.Vector3(to[0], targetY, to[1])
      expect(bridge.getWorldPosition(new THREE.Vector3()).distanceTo(start)).toBeLessThan(1e-6)
      const length = start.distanceTo(finish)
      const span = bridge.children[0]
      expect(span.localToWorld(new THREE.Vector3(0, 0, length)).distanceTo(finish)).toBeLessThan(
        1e-6,
      )
      view.setExtended(false)
      view.root.updateMatrixWorld(true)
      expect(span.localToWorld(new THREE.Vector3()).distanceTo(start)).toBeLessThan(1e-6)
      expect(span.localToWorld(new THREE.Vector3(0, 0, length)).distanceTo(start)).toBeCloseTo(
        length * 0.08,
      )
      view.setExtended(true)
      view.root.updateMatrixWorld(true)
      expect(span.localToWorld(new THREE.Vector3(0, 0, length)).distanceTo(finish)).toBeLessThan(
        1e-6,
      )
    }
    view.dispose()
  })

  it('keeps exterior scenery out of sealed rooms and other decks', () => {
    const view = buildGangwayView(THREE, ship)!
    view.setLocation('tier-2-tier-1-access', false)
    expect(view.root.visible).toBe(true)
    view.setLocation('tier-2-vip-quarters', false)
    expect(view.root.visible).toBe(false)
    view.setLocation(PRINCE_VIEW_SPACE, false)
    expect(view.isOutside(PRINCE_VIEW_SPACE, false)).toBe(false)
    expect(view.root.getObjectByName('prince-view-lookout')?.visible).toBe(false)
    view.setLocation('tier-2-forward-corridor', false)
    expect(view.root.visible).toBe(true)
    expect(view.isOutside('tier-2-forward-corridor', false)).toBe(false)
    view.setLocation(PRINCE_VIEW_SPACE, true)
    expect(view.root.visible).toBe(true)
    view.setLocation(null, true)
    expect(view.root.visible).toBe(false)
    view.dispose()
  })

  it('animates the three crossings together and keeps them closed while moving', () => {
    const view = buildGangwayView(THREE, ship)!
    const spans = view.root.children
      .filter(({ name }) => name.startsWith('retractable-gangway:'))
      .map((bridge) => bridge.children[0])
    expect(spans).toHaveLength(3)
    view.advance({ extended: false, cutaway: true, delta: 1.1 })
    expect(view.showingLockdown).toBe(true)
    expect(view.passable).toBe(false)
    for (const span of spans) expect(span.scale.z).toBeCloseTo(0.54)
    view.advance({ extended: false, cutaway: true, delta: 1.1 })
    for (const span of spans) expect(span.scale.z).toBeCloseTo(0.08)
    view.advance({ extended: false, cutaway: true, delta: 0.7 })
    expect(view.showingLockdown).toBe(false)
    view.advance({ extended: true, cutaway: false, delta: 1.1 })
    expect(view.passable).toBe(false)
    view.advance({ extended: true, cutaway: false, delta: 1.1 })
    expect(view.passable).toBe(true)
    view.dispose()
  })

  it('shows the siege at quay level from the ordinary terrace view', () => {
    const view = buildGangwayView(THREE, ship)!
    const patrol = view.root.getObjectByName('chapter-420-deck-patrol')!
    view.setLocation(TSERRIEDNICH_EXTERIOR, false)
    expect(patrol.visible).toBe(true)
    expect(patrol.position.y).toBe(ship.plans.get('tier-2')!.tier.elevation)
    expect(view.root.getObjectByName('royal-quay-light-beams')?.visible).toBe(true)
    expect(view.root.getObjectByName('royal-quay-floodlights')?.visible).toBe(true)
    view.setLocation(PRINCE_VIEW_SPACE, true)
    expect(patrol.visible).toBe(false)
    view.dispose()
  })

  it('sets the result without a camera cut in the step-by-step route', () => {
    const view = buildGangwayView(THREE, ship)!
    view.advance({ extended: false, cutaway: true, delta: 0, instant: true })
    expect(view.presentation).toBe('closed')
    expect(view.showingLockdown).toBe(false)
    expect(view.passable).toBe(false)
    view.advance({ extended: true, cutaway: false, delta: 0, instant: true })
    expect(view.presentation).toBe('open')
    expect(view.passable).toBe(true)
    view.dispose()
  })

  it('keeps the upper facades supported by the curved royal hull', () => {
    const view = buildGangwayView(THREE, ship)!
    const hull = ship.tiers.find((tier) => tier.id === 'tier-1')!.hull
    for (const name of Array.from({ length: 5 }, (_, index) => `royal-liner-terrace-${index}`)) {
      const mesh = view.root.getObjectByName(name) as THREE.Mesh
      const vertices = mesh.geometry.getAttribute('position')
      for (let index = 0; index < vertices.count; index++) {
        const point: [number, number] = [vertices.getX(index), vertices.getZ(index)]
        expect(pointInPolygon(point, hull) || distanceToBoundary(point, hull) < 1e-4, name).toBe(
          true,
        )
      }
    }
    view.dispose()
  })

  it('batches the detailed facade and releases every GPU resource once', () => {
    const view = buildGangwayView(THREE, ship)!
    const geometries = new Set<THREE.BufferGeometry>()
    const materials = new Set<THREE.Material>()
    let drawables = 0
    view.root.traverse((object) => {
      const drawable = object as THREE.Mesh
      if (!drawable.geometry) return
      drawables++
      geometries.add(drawable.geometry)
      for (const material of Array.isArray(drawable.material)
        ? drawable.material
        : [drawable.material]) {
        materials.add(material)
      }
      const position = drawable.geometry.getAttribute('position')
      expect(Array.from(position.array).every(Number.isFinite), object.name).toBe(true)
    })
    expect(drawables).toBeLessThan(25)
    const releases = [...geometries, ...materials].map((resource) => vi.spyOn(resource, 'dispose'))
    const scene = new THREE.Scene()
    scene.add(view.root)
    view.dispose()
    expect(view.root.parent).toBeNull()
    for (const release of releases) expect(release).toHaveBeenCalledTimes(1)
  })

  it('offers the reconstructed prince panorama from all three Tier 2 crossings', () => {
    const panorama = mangaViewById('royal-liner-prince-view')!
    expect(panorama.spaceId).toBe(PRINCE_VIEW_SPACE)
    expect(panorama.chapter).toBe(419)
    expect(panorama.volume).toBeUndefined()
    expect(panorama.visibleSpaceIds).toEqual([])
    expect(panorama.labelFr).toContain('cadrage reconstitué')
    expect(pointInPolygon(panorama.at, ship.spaces.get(PRINCE_VIEW_SPACE)!.footprint)).toBe(true)
    for (const link of ship.links.filter((candidate) => candidate.retractable)) {
      expect(viewsForSpace(link.from)).toContain(panorama)
    }
  })

  it('frames the hull and upper decks together on desktop and portrait screens', () => {
    const view = buildGangwayView(THREE, ship)!
    const shot = mangaViewById('royal-liner-prince-view')!
    const tier = ship.tiers.find((candidate) => candidate.id === 'tier-2')!
    view.root.updateMatrixWorld(true)
    for (const aspect of [1.4, 0.6]) {
      const pullback = shot.cameraDistance! * Math.max(1, 1.4 / aspect)
      const camera = new THREE.PerspectiveCamera(64, aspect, 0.05, pullback + 440)
      camera.position.set(
        shot.at[0] + Math.sin(shot.heading) * pullback,
        tier.elevation + shot.eyeHeight!,
        shot.at[1] + Math.cos(shot.heading) * pullback,
      )
      camera.rotateY(shot.heading)
      camera.rotateX(shot.pitch)
      camera.updateMatrixWorld(true)
      for (const name of [
        'royal-liner-hull',
        ...Array.from({ length: 5 }, (_, index) => `royal-liner-terrace-${index}`),
      ]) {
        const mesh = view.root.getObjectByName(name) as THREE.Mesh
        const vertices = mesh.geometry.getAttribute('position')
        for (let index = 0; index < vertices.count; index++) {
          const pixel = new THREE.Vector3()
            .fromBufferAttribute(vertices, index)
            .applyMatrix4(mesh.matrixWorld)
            .project(camera)
          expect(Math.abs(pixel.x), `${aspect}: ${name} horizontal`).toBeLessThan(1)
          expect(Math.abs(pixel.y), `${aspect}: ${name} vertical`).toBeLessThan(1)
          expect(pixel.z, `${aspect}: ${name} far plane`).toBeLessThan(1)
          expect(pixel.z, `${aspect}: ${name} near plane`).toBeGreaterThan(-1)
        }
      }
    }
    view.dispose()
  })
})
