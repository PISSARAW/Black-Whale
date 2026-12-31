import { expect, it } from 'vitest'
import * as THREE from 'three'
import { theShip, floorOf, type TierPlan } from './blueprint'
import { disposeBanquetDetails } from './banquetDetailBuilder'
import { buildPrincesQuartersDetails, isPrincesCorridor } from './princesQuartersView'
import { buildWobleDetails } from './wobleView'
import type { Doorway } from '@black-whale/scene-kit/tour/types'

// The collision grid cannot see decorative meshes. Probe their actual triangles.
function checkThreshold(root: THREE.Group, door: Doorway, floor: number) {
  const [x, z] = door.start
  const dx = door.end[0] - x
  const dz = door.end[1] - z
  const normal = new THREE.Vector3(-dz, 0, dx).normalize()
  for (const height of [0.23, 1.05, 1.65]) {
    for (const fraction of [0.25, 0.5, 0.75]) {
      const centre = new THREE.Vector3(x + dx * fraction, floor + height, z + dz * fraction)
      const start = centre.clone().addScaledVector(normal, -0.24)
      const ray = new THREE.Raycaster(start, normal, 0, 0.48)
      expect(ray.intersectObject(root).length, door.a + ' / ' + door.b + ' at ' + height).toBe(0)
    }
  }
}

function checkRoom(plan: TierPlan, spaceId: string, root: THREE.Group) {
  const floor = floorOf(theShip().spaces.get(spaceId)!, plan.tier)
  root.updateMatrixWorld()
  for (const door of plan.doorways.filter((d) => d.a === spaceId || d.b === spaceId))
    checkThreshold(root, door, floor)
  disposeBanquetDetails(root)
}

it('keeps the decorative geometry clear across royal passage and suite thresholds', () => {
  const ship = theShip()
  const royal = ship.plans.get('tier-1')!
  for (const { id } of royal.spaces.filter((s) => isPrincesCorridor(s.id))) {
    checkRoom(
      royal,
      id,
      buildPrincesQuartersDetails({ THREE, plan: royal, spaceId: id, reveal: false })!,
    )
  }
  const suite = ship.plans.get('interior-room-1014')!
  for (const { id } of suite.spaces) {
    checkRoom(suite, id, buildWobleDetails({ THREE, plan: suite, spaceId: id, reveal: false })!)
  }
})
