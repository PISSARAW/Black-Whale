import * as THREE from 'three'
import type { DoorGroupWithAnimators } from '../../../src/lib/tour/doorView'
import { ease, face, performer, type Performer } from '../cast'
import { concertIntroStage, poseIntro } from '../concertIntro'
import { playFlute } from '../concertOpening'
import { v } from '../escapeCamera'
import { arc, progress, walk } from '../passage'
import { touch } from '../wormMotion'

const quiet = () => undefined
type Hall = ReturnType<typeof concertIntroStage>
type Timing = { start: number; stop: number; hearing?: { seal: number; contact: number } }

export function litActor(root: THREE.Object3D) {
  const mapped = new Map<THREE.Material, THREE.Material>()
  root.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh) || !(mesh.material instanceof THREE.MeshBasicMaterial)) return
    const basic = mesh.material
    if (
      basic.side !== THREE.FrontSide ||
      !basic.vertexColors ||
      !mesh.geometry.hasAttribute('normal')
    )
      return
    const light =
      mapped.get(basic) ??
      new THREE.MeshStandardMaterial({
        color: basic.color,
        roughness: 0.84,
        vertexColors: true,
        emissive: basic.color,
        emissiveIntensity: 0.24,
      })
    mesh.material = light
    mapped.set(basic, light)
  })
}

function pools(scene: THREE.Scene) {
  const stage = new THREE.PointLight(0xffd89b, 8.2, 10.6, 1.49)
  stage.position.set(-2.1, 4.17, 24.9)
  const dining = new THREE.PointLight(0xffd191, 8.2, 5.9, 1.58)
  dining.position.set(6.02, 2.45, -15.93)
  const vestibule = new THREE.PointLight(0xb8dbfc, 10.2, 5.2, 1.77)
  vestibule.position.set(10.81, 2.18, -15.93)
  scene.add(stage, dining, vestibule)
  return { dining, vestibule }
}

function directorAtDoor(t: number, keeney: Performer, timing: Timing) {
  const turn = arc(t, [
    timing.start - 0.72,
    timing.start + 0.14,
    timing.stop - 0.79,
    timing.stop + 0.2,
  ])
  const stance = ease(timing.start, timing.start + 0.92, t)
  keeney.update(18.3 + t)
  keeney.root.position.set(8.91 + 0.21 * stance, 0, -15.02 - 0.05 * stance)
  keeney.root.rotation.y = -1.41 + 0.17 * stance
  keeney.head.rotation.y -= 0.34 * turn
  keeney.rig.torso.rotation.y += 0.15 * turn
  face(keeney, { t: t + 19.2, look: -0.4 * turn, details: { brow: 0.22, mouthPress: 0.18 } })
}

function trackSisters(t: number, stage: Hall, timing: Timing) {
  const { kacho, fugetsu } = stage.banquet.twins
  for (const [index, who] of [kacho, fugetsu].entries()) {
    const begin = timing.start + index * 0.37
    const end = timing.stop + index * 0.28
    const distance = progress(t, [begin, end, 0.61])
    const turn = ease(begin - 0.49, begin + 0.7, t)
    const path = ease(begin - 0.18, begin + 1.61, t)
    who.root.position.set(
      (index ? 7.03 : 7.72) + (index ? 5.36 : 5.22) * distance,
      0,
      (index ? -16.23 : -16.07) + (index ? 0.42 : 0.55) * path,
    )
    who.root.rotation.y = 0.1 + 1.48 * turn
    walk(who, distance * 5.34 + index * 0.28, arc(t, [begin, begin + 0.4, end - 0.2, end + 0.1]))
    who.rig.figure.rotation.x +=
      0.075 * arc(t, [begin + 0.62, begin + 1.55, end - 0.38, end + 0.28])
  }
  const cue = arc(t, [
    timing.start - 0.88,
    timing.start - 0.54,
    timing.start - 0.41,
    timing.start - 0.07,
  ])
  kacho.head.rotation.x += 0.16 * cue
  kacho.head.rotation.y -= 0.38 * cue
}

function listenThroughCloth(t: number, stage: Hall, hearing: NonNullable<Timing['hearing']>) {
  const { kacho, fugetsu } = stage.banquet.twins
  const { seal, contact } = hearing
  const checks = arc(t, [seal - 0.84, seal - 0.2, seal + 0.16, seal + 0.86])
  const looks = arc(t, [contact - 1.1, contact - 0.37, contact + 0.26, contact + 1.0])
  kacho.root.position.x -=
    0.78 * arc(t, [contact - 1.74, contact - 0.58, contact + 0.28, contact + 2.18])
  kacho.root.position.z += 0.18 * looks
  kacho.head.rotation.y -= 0.78 * looks
  fugetsu.head.rotation.y += 0.21 * checks + 0.39 * looks
  fugetsu.head.rotation.x += 0.098 * looks - 0.05 * checks
  fugetsu.rig.torso.position.y +=
    0.012 * Math.sin(t * 5.2) * (1 - 0.62 * ease(contact, contact + 0.61, t))
  for (const mesh of stage.plugs.fugetsu) mesh.visible = mesh.position.x < 0 || t >= seal
  face(fugetsu, {
    t: t + 18.27,
    look: 0.42 * looks,
    mouth: [0.035 + 0.042 * checks, 0.94],
    details: {
      brow: 0.19 + 0.25 * looks,
      mouthPress: 0.24 * (1 - ease(contact, contact + 0.87, t)),
    },
  })
  const ear = fugetsu.head.localToWorld(v(0.196, -0.042, 0.064))
  touch(fugetsu, 1, {
    point: ear,
    amount: 0.97 * checks,
    fingers: v(-0.2, 0.94, -0.16),
    palm: v(-0.82, 0.15, 0.35),
    pole: fugetsu.root.localToWorld(v(0.55, 0.98, -0.03)),
    pose: 'book',
  })
  touch(kacho, 1, {
    point: fugetsu.root.localToWorld(v(-0.19, 1.31, 0.05)),
    amount: 0.97 * arc(t, [contact - 0.3, contact, contact + 0.27, contact + 0.93]),
    fingers: v(-0.21, -0.77, 0.41),
    palm: v(-0.17, -0.2, 0.93),
    pole: kacho.root.localToWorld(v(0.38, 0.88, 0.07)),
    pose: 'book',
  })
}

export function routeMusicHall() {
  const stage = concertIntroStage()
  const { scene, twins } = stage.banquet
  const keeney = performer({ id: 'keeney', position: [8.91, 0, -15.02], heading: -1.41 })
  const lights = pools(scene)
  scene.add(keeney.root)
  for (const who of [keeney, twins.kacho, twins.fugetsu, stage.melody]) litActor(who.root)
  const doors = scene.getObjectByName('doors-tier-1-banquet-hall') as DoorGroupWithAnimators
  const gate = doors.animatedDoors?.find(({ center }) => Math.abs(center[0] - 8.429) < 0.001)
  return {
    stage,
    scene,
    pose(t: number, melody: number, timing: Timing) {
      poseIntro(melody < 0 ? 20 + Math.max(-0.58, melody) : 20 + melody, stage, quiet)
      if (melody >= 0) playFlute(melody, stage)
      directorAtDoor(t, keeney, timing)
      trackSisters(t, stage, timing)
      if (timing.hearing) listenThroughCloth(t, stage, timing.hearing)
      const open = ease(timing.start - 0.32, timing.start + 1.42, t)
      gate?.leaves.forEach(
        (leaf) => (leaf.hingeGroup.rotation.y = leaf.baseRotationY + leaf.maxSwing * open),
      )
      lights.vestibule.intensity = 5 + 7 * open
    },
  }
}
