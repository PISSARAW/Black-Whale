import * as THREE from 'three'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import { qualityProfile } from '../../src/lib/tour/quality'
import type { DoorGroupWithAnimators } from '../../src/lib/tour/doorView'
import { TierView } from '../../src/lib/tour/TierView'
import { buildDepartureStage } from '../../src/lib/tour/departureFestivalView'
import { performer } from './cast'

export const hall = 'tier-1-banquet-hall'
const service = hall + '-service-end'
const vestibule = hall + '-vestibule'
const ship = theShip()
const plan = ship.plans.get('tier-1')!

function light(root: THREE.Group, sky: number, intensity: number) {
  root.add(new THREE.HemisphereLight(sky, 0x53566a, intensity))
}

function pool(
  root: THREE.Group,
  placement: {
    at: [number, number, number]
    target: [number, number, number]
    tint: number
    power: number
  },
) {
  const spot = new THREE.SpotLight(placement.tint, placement.power, 17, 0.72, 0.78, 1.14)
  spot.position.set(...placement.at)
  spot.target.position.set(...placement.target)
  root.add(spot, spot.target)
}

export function celebration() {
  const root = buildDepartureStage(THREE)
  light(root, 0xd3dfea, 1.55)
  const sun = new THREE.DirectionalLight(0xffd1a7, 2.15)
  sun.position.set(-3.2, 6, 4)
  root.add(sun)
  const quay = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 120),
    new THREE.MeshLambertMaterial({ color: 0x8a827d }),
  )
  quay.rotation.x = -Math.PI / 2
  quay.position.set(0, -0.58, 30)
  root.add(quay)
  return root
}

export function banquet(withVestibule = false) {
  const level = plan.tier
  const floor = floorOf(ship.spaces.get(hall)!, level)
  const view = new TierView(
    THREE,
    createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })),
  )
  const built = view.build({
    ship,
    detailMode: 'without-you-film',
    world: EMPTY_WORLD,
    tierId: level.id,
    reveal: false,
    dustScale: 0,
  })
  const rooms = new Set([hall, service])
  if (withVestibule) rooms.add(vestibule)
  for (const part of built.rooms) {
    for (const item of [
      part.mesh,
      part.seams,
      part.patterns,
      part.fittings,
      part.details,
      part.panes,
      part.doors,
    ])
      if (item) item.visible = rooms.has(part.spaceId)
    part.edges.visible = false
    if (withVestibule && part.spaceId === hall && part.doors) {
      const doors = part.doors as DoorGroupWithAnimators
      if (doors.children[0]) doors.children[0].onBeforeRender = () => {}
      doors.animatedDoors?.find((door) => door.center[0] === 8.429)?.setOpen(true)
    }
  }
  if (built.lampAir) built.lampAir.visible = false
  const root = new THREE.Group()
  built.root.position.y = -floor
  root.add(built.root)
  light(root, 0xe7cfc3, 0.71)
  pool(root, { at: [5.5, 4.1, -16.2], target: [6.4, 1, -15.4], tint: 0xffd4a0, power: 18 })
  pool(root, { at: [-1.2, 6, -22.4], target: [-1, 0, -23.6], tint: 0xffc993, power: 32 })
  return root
}

export function diners() {
  const tables = plan.structures.filter((s) => s.spaceId === hall && s.kind === 'table')
  const visible = tables.filter(
    ({ at: [x, z] }) => z > -19 && z < -7 && !(x >= 5 && z < -13.3 && z > -17.4),
  )
  return visible.flatMap((table, i) =>
    [i % 4, (i + 1) % 4].map((seat, j) => {
      const angle = Math.PI / 4 + (seat * Math.PI) / 2
      const radius = table.size[0] / 2 + 0.17
      return performer({
        id: 'court-guest-' + (i * 2 + j),
        pose: 'seated',
        heading: -Math.PI / 2 - angle,
        position: [
          table.at[0] + Math.cos(angle) * radius,
          0,
          table.at[1] + Math.sin(angle) * radius,
        ],
      })
    }),
  )
}
