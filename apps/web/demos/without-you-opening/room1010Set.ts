import * as THREE from 'three'
import { BanquetDetailBuilder } from '../../src/lib/tour/banquetDetailBuilder'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import { JUSTICE_DEPUTY_OFFICE } from '../../src/lib/tour/justiceBureauView'
import { JusticeBureauSurface } from '../../src/lib/tour/justiceBureauDetailSurface'
import { dressVisitorChair } from '../../src/lib/tour/justiceBureauFurniture'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView } from '../../src/lib/tour/TierView'
import type { Structure } from '@black-whale/scene-kit/tour/types'
import { performer, type Performer } from './cast'
import { touch } from './wormMotion'

const tierId = 'interior-justice-bureau'
const deskId = 'tier-2-ministry-of-justice-deputy-desk'
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

export function visitorChair(structure: Structure, cushionHeight: number) {
  const parts = new BanquetDetailBuilder(THREE)
  dressVisitorChair(new JusticeBureauSurface(parts, structure, 0))
  const chair = parts.finish(structure.id)
  // Keep the backrest at its authored height while lowering the cushion and legs.
  chair.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return
    const position = part.geometry.getAttribute('position')
    for (let i = 0; i < position.count; i++) {
      const y = position.getY(i)
      position.setY(
        i,
        y < 0.525
          ? (y * cushionHeight) / 0.525
          : y - (0.525 - cushionHeight) * Math.max(0, (0.98 - y) / 0.455),
      )
    }
    position.needsUpdate = true
    part.geometry.computeVertexNormals()
    part.geometry.computeBoundingSphere()
  })
  return chair
}

export function clearJusticeTable(actor: Performer, width: number, depth: number) {
  const { elbows, hands } = humanJointSlots(actor.rig)
  for (const [side, wrist] of hands.entries()) {
    const at = wrist.getWorldPosition(v())
    const elbow = elbows[side].getWorldPosition(v())
    const atRisk = [0.15, 0.34, 0.55, 0.74, 0.92, 1].some((t) => {
      const p = elbow.clone().lerp(at, t)
      return (
        Math.abs(p.x) < width / 2 + 0.02 && Math.abs(p.z) < depth / 2 && p.y > 0.67 && p.y < 0.778
      )
    })
    if (!atRisk) continue
    const axis = wrist.getWorldQuaternion(new THREE.Quaternion())
    const outward = side === 0 ? -1 : 1
    touch(actor, side, {
      point: at.setY(Math.max(0.815, at.y)),
      amount: 0.98,
      fingers: v(0, -1, 0).applyQuaternion(axis),
      palm: v(0, 0, 1).applyQuaternion(axis),
      pole: v(elbow.x + 0.22 * outward, Math.max(0.94, elbow.y + 0.15), elbow.z - 0.07),
      pose: 'book',
    })
  }
}

export function justiceShoulders(who: Performer) {
  for (const [index, shoulder] of who.rig.arms.entries()) {
    const sleeveHead = shoulder.children[2]
    if (!sleeveHead) continue
    const inward = index === 0 ? 1 : -1
    sleeveHead.position.x += inward * 0.033
    sleeveHead.position.y += 0.015
    sleeveHead.scale.x *= 1.22
  }
}

function fitSeatedBanquetSleeves(actor: Performer) {
  justiceShoulders(actor)
  const act = actor.update
  actor.update = (seconds) => {
    act(seconds)
    for (const [index, shoulder] of actor.rig.arms.entries()) {
      const inward = index === 0 ? 1 : -1
      shoulder.position.x += 0.064 * inward
      shoulder.position.y -= 0.018
    }
  }
}

export function justiceMelody(who: Performer) {
  const names = [
    'manga-shirt',
    'manga-collar--1',
    'manga-collar-1',
    'manga-lapel--1',
    'manga-lapel-1',
    'manga-tie-knot',
    'manga-tie',
    'garment-seams',
  ]
  const { figure, torso } = who.rig
  figure.updateWorldMatrix(true, true)
  for (const name of names) {
    const panel = figure.getObjectByName(name)
    if (!panel) continue
    torso.attach(panel)
    panel.position.z += name.startsWith('manga-tie') ? 0.015 : 0.012
  }
  for (const name of ['melody-mouth', 'melody-tooth-left', 'melody-tooth-right']) {
    const part = who.head.getObjectByName(name)
    if (part) part.visible = false
  }
  const mouth = who.head.getObjectByName('face-mouth')
  if (mouth) {
    mouth.visible = true
    mouth.position.z = 0.178
  }
}

function office() {
  const ship = theShip()
  const plan = ship.plans.get(tierId)!
  const floor = floorOf(ship.spaces.get(JUSTICE_DEPUTY_OFFICE)!, plan.tier)
  const desk = plan.structures.find(({ id }) => id === deskId)!
  const origin = desk.at
  const chairs = plan.structures.filter((part) => part.id.includes('-deputy-visitor-chair-'))
  const stagedPlan = {
    ...plan,
    structures: plan.structures.filter((part) => !chairs.includes(part)),
  }
  const stagedShip = { ...ship, plans: new Map(ship.plans).set(tierId, stagedPlan) }
  const view = new TierView(
    THREE,
    createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })),
  )
  const built = view.build({
    ship: stagedShip,
    world: EMPTY_WORLD,
    tierId,
    reveal: false,
    dustScale: 0,
  })
  for (const room of built.rooms) {
    room.mesh.visible = room.spaceId === JUSTICE_DEPUTY_OFFICE
    room.edges.visible = false
    if (room.doors?.children[0]) room.doors.children[0].onBeforeRender = () => {}
  }
  if (built.lampAir) built.lampAir.visible = false
  built.root.position.set(-origin[0], -floor, -origin[1])
  const result = new THREE.Group()
  result.add(built.root)
  for (const chair of chairs) {
    result.add(
      visitorChair(
        { ...chair, at: [chair.at[0] - origin[0], chair.at[1] - origin[1]], rotation: 180 },
        chair.id.endsWith('-01') ? 0.325 : 0.425,
      ),
    )
  }
  return result
}

export function room1010Set() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x2d2930)
  const kacho = performer({
    id: 'prince-kacho',
    position: [1.6, 0.092, 1.7],
    heading: Math.PI + 0.24,
    pose: 'seated',
    royalCostume: 'twins-banquet',
  })
  const melody = performer({
    id: 'melody',
    position: [-1.6, 0.156, 1.7],
    heading: Math.PI - 0.22,
    pose: 'seated',
  })
  const kaiser = performer({
    id: 'kaiser',
    position: [0, 0.049, -0.784],
    heading: -0.075,
    pose: 'seated',
  })
  fitSeatedBanquetSleeves(kacho)
  justiceMelody(melody)
  const light = new THREE.PointLight(0xffe3c8, 16, 10, 1.68)
  light.position.set(-0.92, 2.66, 1.01)
  const far = new THREE.PointLight(0xc3d8f1, 10.4, 9.9, 1.72)
  far.position.set(2.34, 2.94, 2.05)
  const desk = new THREE.PointLight(0xebd8b3, 4.2, 4.3, 1.7)
  desk.position.set(-0.82, 1.7, -0.66)
  scene.add(
    office(),
    kacho.root,
    melody.root,
    kaiser.root,
    light,
    far,
    desk,
    new THREE.HemisphereLight(0xe4d9d6, 0x635671, 1.02),
  )
  scene.onBeforeRender = () => clearJusticeTable(kaiser, 2.68, 1.28)
  return { scene, kacho, melody, kaiser }
}
