import * as THREE from 'three'
import { buildSupporting } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { ensembleSupporting } from '../../../src/lib/scenery/meteor-city/cast/ensembleSupporting'
import { trackCentre } from '../../../src/lib/scenery/meteor-city/dump'
import { makeCompanions, makeTattooedMan } from './openingCometExterior'
import { cometOccupants, coverCometOccupant, poseCometOccupant } from './openingCometSeating'
import { prepareCometVan } from './openingCometVan'
import { accent } from './openingInvitationMotion'
import { addInvitationActor } from './openingInvitationStreet'
import { express, reach } from './openingScreeningDay'
import { box, makeDumpSet } from './openingSet'

type Voice = readonly (number | undefined)[]

export function prepareAbsenceVan() {
  const { scene } = makeDumpSet()
  scene.fog = new THREE.FogExp2(0x9ca49a, 0.035)
  const van = prepareCometVan()
  scene.add(van.root)
  van.sideDoor.position.x = 0.98
  const frontShell = van.body.getObjectByName('van-front-shell')!
  const rightPanel = van.body.getObjectByName('van-right-panel')!
  const children = cometOccupants.map(({ id, hood }) => {
    const child = buildSupporting(ensembleSupporting.find((item) => item.id === id)!)
    van.body.add(child.model.root)
    coverCometOccupant(child, hood)
    return child
  })
  const driver = addInvitationActor(scene, makeTattooedMan())
  const passenger = addInvitationActor(scene, makeCompanions()[1])
  van.body.add(driver.cast.model.root, passenger.cast.model.root)
  const wheel = new THREE.Mesh(
    new THREE.TorusGeometry(0.144, 0.018, 10, 26),
    new THREE.MeshStandardMaterial({ color: 0x353934 }),
  )
  wheel.position.set(0.43, 1.14, -1.72)
  wheel.rotation.x = -0.35
  const cargo = new THREE.PointLight(0xb6c4ac, 2.8, 2.9, 1.6)
  cargo.position.set(0.77, 1.83, 0.67)
  const windshield = new THREE.PointLight(0xc9d2bd, 2.7, 2.3, 1.4)
  windshield.position.set(0.05, 1.7, -1.97)
  van.body.add(cargo, windshield, wheel, box([1.66, 0.16, 0.26], [0, 1.09, -1.94], 0x45473c))
  for (const x of [-0.43, 0.43]) {
    van.body.add(
      box([0.55, 0.094, 0.42], [x, 0.72, -1.45], 0x464c43),
      box([0.55, 0.74, 0.11], [x, 1.04, -1.23], 0x464c43),
    )
  }
  return { scene, van, driver, passenger, children, wheel, cargo, frontShell, rightPanel }
}

export function playAbsenceVan(set: ReturnType<typeof prepareAbsenceVan>, t: number, voice: Voice) {
  const { van, driver, passenger, children, wheel, cargo, frontShell, rightPanel } = set
  frontShell.visible = t >= 9.96
  rightPanel.visible = t < 9.96 || t >= 14.14
  van.sideDoor.visible = rightPanel.visible
  const distance = (t - 6.42) * 2.18
  const z = 10.77 - distance
  van.root.position.set(trackCentre(z), 0.004, z)
  van.root.rotation.y = Math.atan2(trackCentre(z + 0.28) - trackCentre(z - 0.28), 0.56)
  van.wheels.forEach((part) => {
    part.rotation.x = -distance / 0.347
  })
  van.body.position.y = 0.008 * Math.sin(t * 41) + 0.008 * Math.sin(t * 16)
  van.body.rotation.z = 0.008 * Math.cos(t * 17)
  cargo.intensity = 2.6 + 0.65 * Math.sin(t * 8 + Math.sin(t * 3))
  const turn = accent(t, [6.8, 7.2, 9.16, 9.92])
  for (const [index, actor] of [driver, passenger].entries()) {
    const { cast } = actor
    const { model } = cast
    model.root.position.set(index ? -0.43 : 0.43, 0.22, -1.43)
    model.root.rotation.y = Math.PI
    model.animate(t + 570, 'idle', {
      motion(rig) {
        rig.torso.position.y -= 0.044
        rig.head.rotation.y += index ? -0.45 * turn : 0.24 * turn
        rig.head.rotation.x += 0.048 * Math.sin(t * 6 + index)
        rig.legs.forEach((leg, side) => {
          leg.rotation.x = -1.68 + side * 0.06
          rig.knees[side].rotation.x = 1.62
        })
      },
    })
    const head = van.body.worldToLocal(cast.rig.head.getWorldPosition(new THREE.Vector3()))
    model.root.position.y += Math.min(0, 1.77 - head.y)
    if (!index) {
      for (const side of [0, 1]) {
        const grip = wheel.localToWorld(new THREE.Vector3(side ? 0.128 : -0.128, 0.06, -0.01))
        reach(cast, { side, point: grip, weight: 0.94 })
      }
    }
    express(actor, t, { jaw: voice[index ? 19 : 18] ?? 0, brow: 0.26, eye: 0.86 })
  }
  if (t < 14.14) children.forEach((child, index) => poseCometOccupant(child, t, index))
}

export function absenceVanCamera(
  camera: THREE.PerspectiveCamera,
  set: ReturnType<typeof prepareAbsenceVan>,
  t: number,
) {
  const { van, driver, passenger } = set
  if (t < 9.96) {
    const faces = driver.cast.rig.head.getWorldPosition(new THREE.Vector3())
    faces.lerp(passenger.cast.rig.head.getWorldPosition(new THREE.Vector3()), 0.55)
    camera.position.copy(van.body.localToWorld(new THREE.Vector3(-0.03, 1.57, -3.35)))
    faces.y -= 0.18
    camera.lookAt(faces)
    return 45
  }
  if (t < 14.14) {
    camera.position.copy(van.body.localToWorld(new THREE.Vector3(3.28, 1.44, 0.03)))
    camera.lookAt(van.body.localToWorld(new THREE.Vector3(-0.15, 1.31, -0.21)))
    return 43
  }
  // The cut leaves the road in view as the van shrinks into it.
  camera.position.set(0.31, 4.4, 1.92)
  camera.lookAt(-0.11, 1.04, -22.1)
  return 32
}
