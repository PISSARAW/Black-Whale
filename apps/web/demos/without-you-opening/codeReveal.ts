import * as THREE from 'three'
import { ease, face } from './cast'
import { concertIntroFrame, concertIntroStage, poseIntro } from './concertIntro'
import { playFlute } from './concertOpening'
import { fps, phrase } from './codeRevealScore.json'
import { escapeAtSeaStage, sailAtNight } from './escapeAtSea'
import { keeneyMemoryStage, memoryFrame, poseKeeneyMemory } from './keeneyMemory'
import { arc, type MouthAt } from './passage'
import { briefingFrame, briefingPose, phoneBriefingStage } from './phoneBriefing'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const quiet: MouthAt = () => undefined
type Memory = ReturnType<typeof keeneyMemoryStage>
type Hall = ReturnType<typeof concertIntroStage>
type Phone = ReturnType<typeof phoneBriefingStage>

function memoryExchange(t: number, stage: Memory, mouthAt: MouthAt) {
  const timeline = 20 - 1 / fps + t
  poseKeeneyMemory(timeline, stage, mouthAt)
  if (t >= 4.25) return
  const appeals = arc(t, [0.42, 1.28, 2.04, 3.3])
  const falters = ease(2.45, 4.25, t)
  stage.who.head.rotation.x -= 0.055 * appeals
  stage.who.head.rotation.y += 0.037 * falters
  face(stage.who, {
    t: timeline + 18.1,
    look: 0.36 - 0.12 * falters,
    mouth: mouthAt('melody'),
    details: {
      brow: 0.36 + 0.12 * appeals,
      gazeY: 0.004 - 0.017 * falters,
      mouthPress: 0.24,
      frown: 0.19,
    },
  })
}

function exchangeFrame(t: number, camera: THREE.PerspectiveCamera, memory: Memory) {
  const timeline = 20 - 1 / fps + t
  if (t < 4.25) {
    memoryFrame(timeline, camera, memory)
    return
  }
  const closes = ease(5.91, 7.38, t)
  const head = memory.keeney.head.getWorldPosition(v())
  const watch = memory.watch.root.position
  camera.up.set(0, 1, 0)
  camera.position.set(-4.88 + 0.09 * closes, 1.52 - 0.05 * closes, 0.89 - 0.13 * closes)
  camera.lookAt(head.lerp(watch, 0.37 + 0.09 * closes).add(v(0.016, -0.015, 0.008)))
  camera.fov = 47 - 1.2 * closes
  camera.updateProjectionMatrix()
}

function performance(t: number, camera: THREE.PerspectiveCamera, hall: Hall) {
  poseIntro(t + 60, hall, quiet)
  const listens = arc(t, [10.41, 10.56, 10.77, 11.53])
  const { melody } = hall
  melody.head.rotation.y += 0.032 * listens
  face(melody, {
    t: t + 7.8,
    look: -0.18 + 0.16 * listens,
    details: { brow: 0.17 + 0.2 * listens, mouthPress: 0.32 },
  })
  playFlute(t, hall, phrase)
  concertIntroFrame(20, camera, hall)
  const head = melody.head.getWorldPosition(v())
  const drift = ease(8.5, 12.25, t)
  camera.position.copy(head).add(v(-0.68 + 0.044 * drift, -0.027, -0.87 + 0.05 * drift))
  camera.lookAt(head.add(v(0.062, -0.047, -0.039)))
  camera.fov = 39
  camera.updateProjectionMatrix()
}

function decodedCall(t: number, camera: THREE.PerspectiveCamera, receiver: Phone) {
  const recall = 5.51 + (t - 12.25) * 0.59
  briefingPose(recall, receiver)
  briefingFrame(recall, camera, receiver)
  const centre = receiver.phone.receiver.position
  const aim = receiver.who.head.getWorldPosition(v()).lerp(centre, 0.49)
  camera.lookAt(aim.add(v(-0.015, -0.071, 0.005)))
  camera.updateProjectionMatrix()
}

export function codeReveal(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const memory = keeneyMemoryStage(renderer)
  const hall = concertIntroStage()
  const receiver = phoneBriefingStage()
  const sea = escapeAtSeaStage()
  return (t: number, mouthAt: MouthAt) => {
    if (t < 8.5) {
      memoryExchange(t, memory, mouthAt)
      exchangeFrame(t, camera, memory)
      renderer.render(memory.scene, camera)
    } else if (t < 12.25) {
      performance(t, camera, hall)
      renderer.render(hall.banquet.scene, camera)
    } else if (t < 16.5) {
      decodedCall(t, camera, receiver)
      renderer.render(receiver.scene, camera)
    } else {
      sailAtNight(t - 16.5, camera, sea)
      renderer.render(sea.scene, camera)
    }
  }
}
