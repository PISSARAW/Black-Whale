import * as THREE from 'three'
import { BanquetDetailBuilder } from '../../src/lib/tour/banquetDetailBuilder'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import { JusticeBureauSurface } from '../../src/lib/tour/justiceBureauDetailSurface'
import { dressInterrogationTable } from '../../src/lib/tour/justiceBureauFurniture'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView } from '../../src/lib/tour/TierView'
import { performer } from './cast'
import { clearJusticeTable, visitorChair } from './room1010Set'

const tierId = 'interior-justice-bureau'
const roomId = 'tier-2-ministry-of-justice-interrogation'
const office = 'tier-2-ministry-of-justice'

function hearingRoom() {
  const ship = theShip()
  const plan = ship.plans.get(tierId)!
  const floor = floorOf(ship.spaces.get(roomId)!, plan.tier)
  const tables = plan.structures.filter(({ spaceId, kind }) => spaceId === roomId && kind === 'table')
  const anchor = tables.find(({ id }) => id.endsWith('table-01'))!
  const taken = new Set(plan.structures.filter(({ spaceId }) => spaceId === roomId).map(({ id }) => id))
  const stagedPlan = {
    ...plan,
    structures: plan.structures.filter(({ id }) => !taken.has(id)),
    walls: plan.walls.filter(({ structureId }) => !structureId || !taken.has(structureId)),
  }
  const stageShip = { ...ship, plans: new Map(ship.plans).set(tierId, stagedPlan) }
  const view = new TierView(THREE, createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })))
  const built = view.build({ ship: stageShip, world: EMPTY_WORLD, tierId, reveal: false, dustScale: 0 })
  for (const room of built.rooms) {
    room.mesh.visible = room.spaceId === roomId
    room.edges.visible = false
    if (room.doors?.children[0]) room.doors.children[0].onBeforeRender = () => {}
  }
  if (built.lampAir) built.lampAir.visible = false
  built.root.position.set(-anchor.at[0], -floor, -anchor.at[1])
  const fittings = new BanquetDetailBuilder(THREE)
  for (const table of tables) {
    const local = { ...table, at: [table.at[0] - anchor.at[0], table.at[1] - anchor.at[1]] as [number, number] }
    dressInterrogationTable(new JusticeBureauSurface(fittings, local, 0))
  }
  const chair = plan.structures.find(({ id }) => id === office + '-deputy-visitor-chair-01')!
  const furniture = fittings.finish('native-justice-interview-furniture')
  for (const side of [-1, 1]) {
    furniture.add(visitorChair({
      ...chair, at: [0, .82 * side], rotation: side === 1 ? 180 : 0,
    }, side === 1 ? .335 : .45))
  }
  return { root: built.root, fittings: furniture }
}

function tableRecorder() {
  const housing = new BanquetDetailBuilder(THREE)
  housing.box([.164, .039, .098], { at: [0, 0, 0], colour: 0x343741 })
  housing.box([.050, .002, .024], { at: [-.014, .021, .004], colour: 0x5b6163 })
  housing.box([.019, .007, .023], { at: [.051, .024, .020], colour: 0x3f434b })
  const controls = new BanquetDetailBuilder(THREE)
  controls.box([.019, .007, .023], { at: [.051, .024, -.015], colour: 0x3f434b })
  const recordButton = controls.finish('record-button')
  const indicator = new THREE.Mesh(new THREE.CircleGeometry(.0051, 16),
    new THREE.MeshBasicMaterial({ color: 0xff643a }))
  indicator.rotation.x = -Math.PI / 2
  indicator.position.set(-.046, .022, .006)
  indicator.visible = false
  const root = housing.finish('hearing-recorder')
  root.add(recordButton, indicator)
  root.position.set(-.35, .77, -.22)
  return { root, recordButton, indicator }
}

function tabletop() {
  const fixed = new BanquetDetailBuilder(THREE)
  fixed.box([.31, .013, .272], { at: [.226, .757, -.308], colour: 0x8b755d })
  fixed.box([.26, .011, .227], { at: [.226, .767, -.32], colour: 0xd8d0bf })
  const moving = new BanquetDetailBuilder(THREE)
  moving.box([.24, .004, .225], { at: [0, 0, 0], colour: 0xeee5d2 })
  for (let i = 0; i < 8; i++) {
    moving.box([i % 3 === 0 ? .121 : .167, .001, .003], { at: [-.017, .003, -.073 + .018 * i], colour: 0x7a7b79 })
  }
  const page = moving.finish('hearing-notes-page')
  page.position.set(.224, .776, -.319)
  return { fixed: fixed.finish('hearing-tabletop-items'), page, recorder: tableRecorder() }
}

export function justiceInterviewSet() {
  const { root, fittings } = hearingRoom()
  const { fixed, page, recorder } = tabletop()
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x343743)
  const melody = performer({ id: 'melody', position: [.01, .158, .805], heading: Math.PI, pose: 'seated' })
  const kaiser = performer({ id: 'kaiser', position: [0, .033, -.825], heading: .038, pose: 'seated' })
  const zenith = new THREE.PointLight(0xe1e8ed, 19, 9, 1.8)
  zenith.position.set(-.17, 2.82, .06)
  const spill = new THREE.PointLight(0xc3d4ed, 13.2, 9, 1.65)
  spill.position.set(-1.93, 2.04, -.36)
  const rim = new THREE.PointLight(0xf4daba, 14.5, 9, 1.72)
  rim.position.set(2, 2.86, 1.29)
  scene.add(root, fittings, fixed, page, recorder.root, melody.root, kaiser.root, zenith, spill, rim,
    new THREE.HemisphereLight(0xd9dce9, 0x6d717e, .84))
  scene.onBeforeRender = () => clearJusticeTable(kaiser, 1.6, 1.0)
  return { scene, melody, kaiser, page, recorder }
}
