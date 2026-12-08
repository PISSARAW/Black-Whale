import * as THREE from 'three'
import { ApartmentSurface } from '../../src/lib/tour/apartmentDetailSurface'
import { BanquetDetailBuilder } from '../../src/lib/tour/banquetDetailBuilder'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import type { DoorGroupWithAnimators } from '../../src/lib/tour/doorView'
import { dressKachoArchitecture } from '../../src/lib/tour/kachoArchitecture'
import { dressKachoKitchen } from '../../src/lib/tour/kachoKitchen'
import {
  KACHO_DINING,
  KACHO_KITCHEN,
  KACHO_LIVING,
  KACHO_PREFIX,
} from '../../src/lib/tour/kachoView'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView } from '../../src/lib/tour/TierView'

const counterId = KACHO_PREFIX + '-kitchen-counter-08'
const bay = 1

function hingedCupboard(surface: ApartmentSurface) {
  const pitch = (surface.width - 0.05) / Math.round(surface.width / 0.72)
  const center = (bay + 0.5) * pitch - (surface.width - 0.05) / 2
  const { height } = surface.structure
  const front = surface.depth / 2
  const shelf = 0.235
  surface.box([pitch, 0.026, surface.depth - 0.045], [center, shelf - 0.013, -0.016], 0x9c9e90)
  surface.box(
    [pitch, height - 0.06, 0.035],
    [center, (height + 0.06) / 2, -front + 0.018],
    0x77796c,
  )
  surface.box([pitch, 0.06, surface.depth], [center, 0.045, 0], 0x8b8d80)

  const door = new THREE.Group()
  door.position.fromArray(surface.point([center - pitch / 2, 0, front + 0.008]))
  const build = new BanquetDetailBuilder(THREE)
  build.box([pitch - 0.02, height - 0.12, 0.025], {
    at: [pitch / 2, height / 2 + 0.02, 0],
    colour: 0xd2d0c2,
  })
  const grip = new THREE.Object3D()
  grip.position.set(pitch - 0.14, height - 0.13, 0.047)
  build.box([0.13, 0.015, 0.035], {
    at: [grip.position.x, grip.position.y, 0.019],
    colour: 0x9ca59c,
  })
  door.add(build.finish('cupboard-door'), grip)
  const contents = new THREE.Vector3().fromArray(
    surface.point([center - 0.095, shelf + 0.025, -0.19]),
  )
  return { door, grip, contents }
}

export function kitchenSet() {
  const ship = theShip()
  const plan = ship.plans.get('interior-room-1010')!
  const space = ship.spaces.get(KACHO_KITCHEN)!
  const floor = floorOf(space, plan.tier)
  const view = new TierView(
    THREE,
    createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })),
  )
  const built = view.build({
    ship,
    world: EMPTY_WORLD,
    tierId: plan.tier.id,
    reveal: false,
    dustScale: 0,
  })
  const into = new BanquetDetailBuilder(THREE)
  dressKachoArchitecture({ into, plan, space })
  for (const structure of plan.structures.filter((item) => item.spaceId === KACHO_KITCHEN)) {
    dressKachoKitchen(
      new ApartmentSurface(into, structure, floor),
      structure.id === counterId ? bay : undefined,
    )
  }
  const counter = plan.structures.find(({ id }) => id === counterId)!
  const cupboard = hingedCupboard(new ApartmentSurface(into, counter, floor))
  for (const room of built.rooms) {
    room.mesh.visible = [
      KACHO_LIVING,
      KACHO_DINING,
      KACHO_KITCHEN,
      KACHO_PREFIX + '-entrance',
      KACHO_PREFIX + '-servants',
    ].includes(room.spaceId)
    room.edges.visible = false
    if (room.doors?.children[0]) room.doors.children[0].onBeforeRender = () => {}
    const hinges = (room.doors as DoorGroupWithAnimators | null)?.animatedDoors ?? []
    for (const hinge of hinges) {
      if (Math.abs(hinge.center[1] + 5.7) < 0.02 || Math.abs(hinge.center[1] - 0.3) < 0.02)
        hinge.setOpen(true)
    }
    if (room.spaceId !== KACHO_KITCHEN) continue
    if (room.details) room.details.visible = false
    room.mesh.add(into.finish('room-1010-kitchen-for-film'), cupboard.door)
  }
  if (built.lampAir) built.lampAir.visible = false
  built.root.position.y = -floor
  cupboard.contents.y -= floor
  return { root: built.root, ...cupboard }
}

function paperFace() {
  const card = document.createElement('canvas')
  card.width = 512
  card.height = 336
  const ink = card.getContext('2d')!
  ink.fillStyle = '#ded2ae'
  ink.fillRect(0, 0, card.width, card.height)
  ink.fillStyle = '#40443f'
  ink.font = 'bold 48px sans-serif'
  ink.fillText('MOSQUITONE', 28, 72)
  ink.font = '23px sans-serif'
  ink.fillText('INSTRUCTIONS', 28, 111)
  ink.fillText('Send a signal to a friend', 28, 168)
  ink.fillText('with a high-frequency tone.', 28, 201)
  ink.lineWidth = 3
  ink.strokeStyle = '#615d4b'
  ink.strokeRect(28, 229, 150, 69)
  for (const y of [238, 253, 268, 283]) ink.fillRect(209, y, 250 - (y % 4) * 24, 2)
  const texture = new THREE.CanvasTexture(card)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export function leaflet() {
  const root = new THREE.Group()
  const fold = new THREE.Group()
  const print = new THREE.MeshBasicMaterial({ map: paperFace(), side: THREE.DoubleSide })
  for (const [i, mount] of [root, fold].entries()) {
    const geometry = new THREE.PlaneGeometry(0.146, 0.096)
    const uv = geometry.getAttribute('uv')
    for (let j = 0; j < uv.count; j++) uv.setY(j, (uv.getY(j) + 1 - i) / 2)
    const panel = new THREE.Mesh(geometry, print)
    panel.position.y = i ? -0.048 : 0.048
    mount.add(panel)
  }
  root.add(fold)
  return { root, fold }
}
