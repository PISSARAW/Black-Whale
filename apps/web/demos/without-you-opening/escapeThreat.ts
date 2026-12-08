import * as THREE from 'three'
import { ease, performer } from './cast'
import { earpieces } from './concertIntro'
import { escapeAtSeaStage, sailAtNight } from './escapeAtSea'
import { escapeCabinAct } from './escapeCabinActing'
import { escapeHands } from './escapeHands'
import { firstHandFrame, frightFrame, horrorLighting, roughWaterCamera } from './escapeHorror'
import type { MouthAt } from './passage'
import { hatchY, podCabinStage } from './podFarewellSet'
import { magicalDoor } from './wormSet'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

function passingLights(scene: THREE.Scene) {
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 5),
    new THREE.MeshBasicMaterial({ color: 0x243349 }),
  )
  glass.position.set(0, 1.5, -4.9)
  const marks = new THREE.Group()
  const amber = new THREE.MeshBasicMaterial({ color: 0xa38868 })
  const window = new THREE.PlaneGeometry(0.052, 0.021)
  for (let i = 0; i < 8; i++) {
    const pane = new THREE.Mesh(window, amber)
    pane.position.set(-0.7 + i * 0.185, hatchY + 0.07 + 0.022 * i, -4.85)
    marks.add(pane)
  }
  scene.background = new THREE.Color(0x172332)
  scene.add(glass, marks)
  return marks
}

export function cabinAtSea(afterOpening = false) {
  const cabin = podCabinStage(true)
  const kacho = performer({
    id: 'prince-kacho',
    position: [0, 0, 0],
    royalCostume: 'twins-banquet',
  })
  const fugetsu = performer({
    id: 'prince-fugetsu',
    position: [0, 0, 0],
    royalCostume: 'twins-banquet',
  })
  for (const who of [kacho, fugetsu]) earpieces(who).forEach((piece) => (piece.visible = true))
  const windows = passingLights(cabin.scene)
  const door = magicalDoor(cabin.scene)
  door.door.position.set(2.23, 0.49, -0.62)
  door.door.rotation.y = -Math.PI / 2
  const reflection = new THREE.PointLight(0xc8b3db, 0, 2.6, 1.54)
  reflection.position.set(1.93, 0.59, -0.59)
  cabin.scene.add(kacho.root, fugetsu.root, door.door, reflection)
  const twins = { kacho, fugetsu }
  const light = horrorLighting({ cabin, twins, reflection })
  return {
    cabin,
    twins,
    door,
    reflection,
    windows,
    light,
    hands: escapeHands(cabin.scene, afterOpening),
  }
}

function earlyCabinFrame(
  t: number,
  cam: THREE.PerspectiveCamera,
  stage: ReturnType<typeof cabinAtSea>,
) {
  const { kacho, fugetsu } = stage.twins
  const k = kacho.head.getWorldPosition(v())
  const f = fugetsu.head.getWorldPosition(v())
  if (t < 6) {
    cam.position.set(0.02 + 0.09 * ease(2.5, 5.99, t), 1.49, -0.42)
    cam.lookAt(k.lerp(f, 0.44).add(v(0, -0.23, -0.045)))
    cam.fov = 64
  } else if (t < 9) {
    const rises = ease(6.55, 8.86, t)
    cam.position.set(-0.11 + 0.09 * rises, 1.42, -0.42)
    cam.lookAt(f.add(v(-0.28 + 0.115 * rises, -0.33 + 0.11 * rises, 0.015)))
    cam.fov = 57 - 4 * rises
  } else {
    const finds = ease(9.48, 11.85, t)
    cam.position.set(0.11, 1.54, -0.83 + 0.06 * finds)
    cam.lookAt(k.lerp(v(-1.07, 1.39, -1.99), 0.5 * finds).add(v(-0.1, -0.03, 0)))
    cam.fov = 36 + 9 * finds
  }
}

export function lateCabinFrame(
  t: number,
  cam: THREE.PerspectiveCamera,
  stage: ReturnType<typeof cabinAtSea>,
) {
  const { kacho, fugetsu } = stage.twins
  const k = kacho.head.getWorldPosition(v())
  const f = fugetsu.head.getWorldPosition(v())
  if (t < 15) {
    cam.position.set(0.43, 0.94 + 0.08 * ease(12, 14.98, t), -0.09)
    cam.lookAt(0.01, 1.18, -1.94)
    cam.fov = 62
  } else if (t < 17.5) {
    const turns = ease(16.27, 17.5, t)
    cam.position.set(0.59 + 0.14 * turns, 1.59 - 0.2 * turns, -0.34 + 0.43 * turns)
    cam.lookAt(k.lerp(f, 0.53).add(v(0.13 * turns, -0.1, 0)))
    cam.fov = 52 + 6 * turns
  } else {
    const shifts = ease(17.5, 20, t)
    cam.position.set(0.91 + 0.24 * shifts, 0.83 - 0.16 * shifts, -0.98 + 0.11 * shifts)
    cam.lookAt(2.01 + 0.11 * shifts, 0.57 - 0.09 * shifts, -0.49 - 0.1 * shifts)
    cam.fov = 61 - 2 * shifts
  }
}

export function poseEscapeCabin(t: number, stage: ReturnType<typeof cabinAtSea>, mouthAt: MouthAt) {
  stage.cabin.pose(t)
  stage.windows.position.x = 0.46 - 0.058 * t
  stage.windows.position.y = -0.03 * Math.sin(t * 1.94)
  stage.light(t)
  escapeCabinAct(t, stage, mouthAt)
  stage.hands(t)
}

export function escapeThreat(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const sea = escapeAtSeaStage()
  const stage = cabinAtSea()
  return (t: number, mouthAt: MouthAt) => {
    if (t < 2.5) {
      sailAtNight(t + 3.5, camera, sea)
      renderer.render(sea.scene, camera)
      return
    }
    poseEscapeCabin(t, stage, mouthAt)
    camera.up.set(0.017 * Math.sin(1.94 * t), 1, 0)
    if (t < 10) earlyCabinFrame(t, camera, stage)
    else if (t < 12.25) firstHandFrame(t, camera)
    else if (t < 15) frightFrame(t, camera, stage)
    else lateCabinFrame(t, camera, stage)
    roughWaterCamera(camera, { time: t, amount: ease(9.8, 10.2, t) })
    camera.updateProjectionMatrix()
    renderer.render(stage.cabin.scene, camera)
  }
}
