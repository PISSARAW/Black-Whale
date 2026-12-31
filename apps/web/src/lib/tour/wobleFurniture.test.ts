import * as THREE from 'three'
import { describe, it, expect } from 'vitest'
import { ApartmentSurface } from './apartmentDetailSurface'
import { BanquetDetailBuilder, disposeBanquetDetails } from './banquetDetailBuilder'
import { theShip } from './blueprint'
import type { Structure } from '@black-whale/scene-kit/tour/types'
import { dressWobleFurniture } from './wobleFurniture'
import { WOBLE_DINING, WOBLE_KITCHEN, buildWobleDetails } from './wobleView'

const plan = theShip().plans.get('interior-room-1014')!

function single(item: Structure) {
  const into = new BanquetDetailBuilder(THREE)
  const s = new ApartmentSurface(into, { ...item, rotation: 0, at: [0, 0], base: 0 }, 0)
  dressWobleFurniture(THREE, s)
  return into.finish()
}

function glazing(structures: Structure[]) {
  const group = buildWobleDetails({
    THREE,
    plan: { ...plan, structures },
    spaceId: WOBLE_KITCHEN,
    reveal: false,
  })!
  const glass = group.children.filter(
    (child) => (child as THREE.Mesh<THREE.BufferGeometry, THREE.Material>).material.transparent,
  )
  disposeBanquetDetails(group)
  return glass.length
}

describe('Suite 1014 furniture', () => {
  it('keeps the six chair frames inside their footprints and on the floor', () => {
    const chairs = plan.structures.filter((s) => s.spaceId === WOBLE_DINING && s.kind === 'seat')
    expect(chairs).toHaveLength(6)
    for (const seat of chairs) {
      const root = single(seat)
      const bounds = new THREE.Box3().setFromObject(root)
      expect(bounds.min.y).toBeCloseTo(0)
      expect(bounds.max.y).toBeCloseTo(seat.height, 1)
      expect(Math.max(-bounds.min.x, bounds.max.x)).toBeLessThanOrEqual(seat.size[0] / 2)
      expect(Math.max(-bounds.min.z, bounds.max.z)).toBeLessThanOrEqual(seat.size[1] / 2)
      disposeBanquetDetails(root)
    }
  })
  it('batches the upper glazing and removes it when the cabinet disappears', () => {
    expect(glazing(plan.structures)).toBe(1)
    expect(glazing(plan.structures.filter((s) => s.kind !== 'cabinet'))).toBe(0)
  })
  it('places all six hollow cups on their trays with the same clearance on either side', () => {
    const table = plan.structures.find((s) => s.spaceId === WOBLE_DINING && s.kind === 'table')!
    const root = single(table)
    root.updateMatrixWorld()
    for (const side of [-1, 1])
      for (const centre of [-0.32, 0, 0.32]) {
        const x = centre * table.size[0] + side * 0.126
        const z = side * (table.size[1] * 0.28 - 0.091)
        const down = new THREE.Vector3(0, -1, 0)
        const at = (u: number) =>
          new THREE.Raycaster(new THREE.Vector3(x + u, 2, z), down).intersectObject(root)[0].point.y
        expect(at(0)).toBeCloseTo(table.height + 0.125, 2)
        expect(at(0.044)).toBeGreaterThan(at(0))
      }
    disposeBanquetDetails(root)
  })
})
