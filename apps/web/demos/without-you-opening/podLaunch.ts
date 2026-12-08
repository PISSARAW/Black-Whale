import * as THREE from 'three'
import { ease, face } from './cast'
import { keeneyMemoryStage, memoryFrame, poseKeeneyMemory } from './keeneyMemory'
import { launchBayStage } from './launchBay'
import { arc, progress, type MouthAt } from './passage'
import { boardingFrame, podBoardingStage, poseBoarding } from './podBoarding'
import { fps } from './podLaunchScore.json'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
type Cabin = ReturnType<typeof podBoardingStage>
type Dock = ReturnType<typeof launchBayStage>

function cabinJolt(t: number, stage: Cabin, camera: THREE.PerspectiveCamera) {
  const timeline = t + 20 - 1 / fps
  poseBoarding(timeline, stage)
  boardingFrame(timeline, camera)
  const { fugetsu, kacho } = stage.twins
  const shock = arc(t, [0.24, 0.67, 1.62, 3.47])
  const catches = ease(0.44, 1.46, t)
  const sways = Math.sin(t * 6.32) * shock
  fugetsu.rig.figure.rotation.x += 0.11 * catches
  fugetsu.rig.figure.rotation.z -= 0.09 * catches - 0.046 * sways
  fugetsu.head.rotation.y += 0.32 * catches
  fugetsu.head.rotation.x += 0.057 * catches
  kacho.rig.figure.rotation.z += 0.08 * shock
  kacho.rig.figure.rotation.x += 0.14 * shock
  kacho.head.rotation.x -= 0.095 * shock
  kacho.rig.legs[0].rotation.z -= 0.104 * catches
  touch(fugetsu, 0, {
    point: v(1.15, 1.09, -1.99),
    amount: 0.98 * catches,
    fingers: v(0.43, -0.57, -0.43),
    palm: v(0.34, -0.82, 0.22),
    pole: fugetsu.root.localToWorld(v(-0.52, 0.84, 0.15)),
    pose: 'book',
  })
  const drift = ease(0.27, 2.87, t)
  const frame = camera.position.clone().lerp(v(0.7, 1.52, -0.24), drift)
  frame.add(v(0.022 * sways, 0.019 * Math.cos(t * 7.83) * shock, 0))
  camera.position.copy(frame)
  camera.lookAt(v(-0.005 + 0.37 * drift, 1.475 - 0.13 * drift, -2.505 + 0.53 * drift))
  camera.fov += 11 * drift
  camera.updateProjectionMatrix()
}

function dockStage() {
  const stage = launchBayStage(false, true)
  stage.bay.gate.pose(20)
  const runner = new THREE.BoxGeometry(14.2, 0.065, 0.091)
  const steel = new THREE.MeshStandardMaterial({
    color: 0x717981,
    roughness: 0.56,
    metalness: 0.42,
  })
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(runner, steel)
    rail.position.set(4.78, 0.034, stage.bay.hero.root.position.z + 0.89 * side)
    stage.bay.scene.add(rail)
  }
  stage.cast.kacho.root.visible = false
  stage.cast.fugetsu.root.visible = false
  stage.cast.keeney.root.position.set(-0.79, 0, -0.16)
  stage.cast.keeney.root.rotation.y = 1.88
  return stage
}

function dockLaunch(t: number, stage: Dock, camera: THREE.PerspectiveCamera) {
  const { keeney } = stage.cast
  const { hero } = stage.bay
  const travel = progress(t, [3.57, 7.61, 0.54])
  const falling = ease(5.92, 7.45, t)
  hero.root.position.x = 20.05 * travel
  hero.root.position.y = -3.65 * falling
  hero.root.rotation.z = -0.26 * falling
  const release = Math.max(0, hero.root.position.x - 10.72)
  hero.cradle.position.x = -release
  hero.cradle.position.y = -hero.root.position.y
  hero.cradle.rotation.z = -hero.root.rotation.z
  hero.cradle.visible = t < 6.47
  hero.root.visible = t < 7.64
  keeney.update(t + 71.5)
  const watches = ease(3.97, 6.9, t)
  const stills = ease(7.75, 10.92, t)
  keeney.head.rotation.y -= 0.21 * watches
  keeney.head.rotation.x += 0.05 + 0.18 * watches - 0.09 * stills
  keeney.head.rotation.z -= 0.033 * stills
  face(keeney, {
    t: t + 75.66,
    look: 0.27 * watches,
    details: { brow: 0.27 - 0.05 * stills, mouthPress: 0.16 + 0.09 * stills },
  })
  camera.up.set(0, 1, 0)
  if (t < 7.75) {
    const drift = ease(3.5, 7.75, t)
    camera.position.set(-4.91 + 0.83 * drift, 2.06 + 0.09 * drift, 0.56 - 0.054 * drift)
    camera.lookAt(4.32 + 3.05 * drift, 1.05 - 0.14 * drift, -2.1)
    camera.fov = 58
  } else {
    const head = keeney.head.getWorldPosition(v())
    camera.position.copy(head).add(v(1.15 - 0.13 * stills, -0.045, 0.53 - 0.25 * stills))
    camera.lookAt(head.add(v(0, -0.137 + 0.061 * stills, -0.012)))
    camera.fov = 40 - 4 * stills
  }
  camera.updateProjectionMatrix()
}

export function podLaunch(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const cabin = podBoardingStage()
  const dock = dockStage()
  const memory = keeneyMemoryStage(renderer)
  return (t: number, mouthAt: MouthAt) => {
    if (t < 3.5) {
      cabinJolt(t, cabin, camera)
      renderer.render(cabin.cabin.scene, camera)
    } else if (t < 11.25) {
      dockLaunch(t, dock, camera)
      renderer.render(dock.bay.scene, camera)
    } else {
      poseKeeneyMemory(t, memory, mouthAt)
      memoryFrame(t, camera, memory)
      renderer.render(memory.scene, camera)
    }
  }
}
