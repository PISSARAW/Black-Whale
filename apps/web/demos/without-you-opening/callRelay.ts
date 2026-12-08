import * as THREE from 'three'
import { ease, face, performer, type Performer } from './cast'
import { arc, type MouthAt } from './passage'
import { briefingFrame, briefingPose, phoneBriefingStage } from './phoneBriefing'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const keeneyMark: [number, number, number] = [-3.96, 0, 0.32]

function relayMelody(t: number, who: Performer, mouthAt: MouthAt) {
  const toKeeney = ease(1.78, 2.8, t)
  const pauses = ease(5.56, 6.66, t)
  who.root.rotation.y = THREE.MathUtils.lerp(-1.66, -3.91, toKeeney)
  who.head.rotation.y -= 0.095 * toKeeney - 0.18 * pauses
  who.head.rotation.x += 0.11 * pauses - 0.07 * toKeeney
  face(who, {
    t: t + 20.79,
    mouth: mouthAt('melody'),
    look: 0.15 * toKeeney - 0.43 * pauses,
    details: {
      brow: 0.11 + 0.21 * pauses,
      mouthPress: 0.12 + 0.22 * pauses,
      frown: 0.14 * pauses,
      gazeY: -0.006 * pauses,
    },
  })
}

function replies(t: number, who: Performer) {
  const listens = arc(t, [2.22, 2.94, 4.86, 5.64])
  const leans = ease(5.94, 6.26, t)
  who.update(t + 4.18)
  who.rig.figure.rotation.x += 0.043 * listens + 0.113 * leans
  who.head.rotation.x += 0.09 * listens + 0.09 * leans
  who.head.rotation.y += 0.13 * listens
  face(who, { t: t + 0.7, details: { brow: 0.12, mouthPress: 0.09 } })
}

type Stage = ReturnType<typeof phoneBriefingStage> & { keeney: Performer }

function frame(t: number, camera: THREE.PerspectiveCamera, stage: Stage) {
  const { who, phone, keeney } = stage
  const faceMark = who.head.getWorldPosition(v())
  if (t < 2.5) {
    briefingFrame(t + 20, camera, stage)
    const down = arc(t, [0.32, 0.89, 1.59, 2.28])
    const original = faceMark.clone().add(v(-0.02, -0.059, 0.014))
    camera.lookAt(original.lerp(phone.receiver.position, 0.61 * down))
    camera.fov += 11 * down
  } else if (t < 6.22) {
    const k = keeney.head.getWorldPosition(v())
    camera.position.set(-3.77, 1.43, 1.94)
    camera.lookAt(faceMark.lerp(k, 0.5).add(v(0.015, -0.22, 0.02)))
    camera.fov = 44
  } else {
    camera.position.set(-4.11, 1.35, 0.68)
    camera.lookAt(faceMark.add(v(0.018, -0.071, 0)))
    camera.fov = 35
  }
  camera.updateProjectionMatrix()
}

export function callRelay(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = phoneBriefingStage()
  const keeney = performer({ id: 'keeney', position: keeneyMark, heading: -0.87 })
  stage.scene.add(keeney.root)
  const cast = { ...stage, keeney }
  return (t: number, mouthAt: MouthAt) => {
    briefingPose(t + 20, stage)
    if (t >= 1.78) relayMelody(t, stage.who, mouthAt)
    keeney.root.visible = t >= 1.94
    replies(t, keeney)
    frame(t, camera, cast)
    renderer.render(stage.scene, camera)
  }
}
