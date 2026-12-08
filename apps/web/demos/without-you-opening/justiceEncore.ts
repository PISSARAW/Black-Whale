import * as THREE from 'three'
import { lockedShot } from './politicalCamera'
import { ease, face } from './cast'
import { invitationsStage } from './justiceInvitations'
import { fps } from './justiceEncoreScore.json'
import { leverageFrame, poseJusticeLeverage } from './justiceLeverage'
import { arc, type MouthAt } from './passage'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const handoff = 20 - 1 / fps
type Office = ReturnType<typeof invitationsStage>

function melodyUnderstands(t: number, { melody }: Office, mouthAt: MouthAt) {
  if (t < 0.24) return
  const asks = arc(t, [0.31, 1.32, 3.17, 4.21])
  const understands = ease(6.47, 9.12, t)
  const hardens = ease(12.5, 15.81, t)
  const startled = ease(17.18, 19.36, t)
  const thePrice = arc(t, [8.45, 9.12, 12.18, 12.5])
  melody.head.rotation.x += -0.076 * asks + 0.08 * understands - 0.129 * startled
  melody.head.rotation.y += 0.052 * understands + 0.074 * startled
  melody.head.rotation.z -= 0.025 * hardens
  melody.rig.figure.rotation.x += 0.037 * understands - 0.07 * startled
  melody.rig.torso.position.y += 0.018 * startled
  face(melody, {
    t: t + handoff + 5.02,
    look: 0.37 + 0.23 * hardens,
    mouth: mouthAt('melody'),
    details: {
      brow: 0.435 + 0.14 * understands + 0.19 * startled - 0.38 * thePrice,
      browAsymmetry: 0.07 * thePrice,
      lift: 0.007 * thePrice,
      frown: 0.23 + 0.16 * hardens + 0.18 * thePrice,
      mouthPress: 0.14 + 0.095 * hardens - 0.12 * startled,
      eye: 0.92 + 0.06 * startled + 0.1 * thePrice,
      gazeY: 0.009 - 0.008 * understands,
    },
  })
}

function kaiserReplies(t: number, { kaiser }: Office, mouthAt: MouthAt) {
  if (t < 3.72) return
  const weighs = arc(t, [4.2, 5.31, 7.52, 8.31])
  const direct = ease(12.17, 14.36, t)
  const laysItOut = ease(16.28, 18.31, t)
  kaiser.rig.figure.rotation.x += 0.064 * weighs + 0.084 * direct
  kaiser.head.rotation.x += 0.056 * weighs - 0.095 * direct
  kaiser.head.rotation.y -= 0.17 * direct - 0.084 * laysItOut
  kaiser.head.rotation.z += 0.034 * weighs - 0.025 * laysItOut
  face(kaiser, {
    t: t + handoff + 2.17,
    look: -0.35 + 0.14 * direct,
    mouth: mouthAt('kaiser'),
    details: {
      brow: 0.29 + 0.12 * weighs + 0.073 * direct,
      mouthPress: 0.095 + 0.08 * laysItOut,
      gazeY: -0.004,
    },
  })
  const opens = arc(t, [4.52, 5.37, 7.23, 8.62])
  touch(kaiser, 0, {
    point: v(-0.25 + 0.057 * opens, 0.807 + 0.088 * opens, -0.315 + 0.065 * opens),
    amount: 0.96 * opens,
    fingers: v(0.2, -0.2 + 0.27 * opens, 0.96),
    palm: v(0.13, -0.91 + 0.31 * opens, -0.21),
    pole: v(-0.44, 0.93, -0.55),
    pose: 'relaxed',
  })
}

function kachoListens(t: number, { kacho }: Office) {
  const weighs = ease(12.89, 15.64, t)
  kacho.head.rotation.x += 0.102 * weighs
  kacho.head.rotation.y -= 0.093 * weighs
  kacho.head.rotation.z += 0.031 * weighs
}

export function encoreFrame(t: number, camera: THREE.PerspectiveCamera, stage: Office) {
  if (t < 4.25) {
    leverageFrame(handoff + t, camera, stage)
    return
  }
  const kaiser = stage.kaiser.head.getWorldPosition(v())
  const kacho = stage.kacho.head.getWorldPosition(v())
  const melody = stage.melody.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 8.5) {
    const offers = ease(4.28, 8.44, t)
    camera.position.set(-0.656 + 0.066 * offers, 1.373 - 0.038 * offers, 0.816 + 0.044 * offers)
    camera.lookAt(kaiser.add(v(0.012, -0.148 + 0.038 * offers, -0.009)))
    camera.fov = 42 - 1.4 * offers
  } else if (t < 12.5) {
    lockedShot(camera, {
      from: [-0.743, 1.238, 0.874],
      at: melody.add(v(0.019, -0.054, 0.012)),
      fov: 30,
    })
  } else if (t < 16.5) {
    const explains = ease(12.53, 16.42, t)
    camera.position.set(-1.924 - 0.075 * explains, 1.495 - 0.058 * explains, 0.38 + 0.13 * explains)
    camera.lookAt(kaiser.lerp(kacho, 0.51 + 0.061 * explains).add(v(0, -0.133, 0.012)))
    camera.fov = 53
  } else {
    const hears = ease(17.02, 19.69, t)
    camera.position.set(-0.718 - 0.038 * hears, 1.269 + 0.016 * hears, 0.808 + 0.087 * hears)
    camera.lookAt(melody.add(v(0.019, -0.038 + 0.011 * hears, 0.007)))
    camera.fov = 35.6 - 1.2 * hears
  }
  camera.updateProjectionMatrix()
}

export function poseJusticeEncore(t: number, stage: Office, mouthAt: MouthAt) {
  poseJusticeLeverage(handoff + t, stage, mouthAt)
  melodyUnderstands(t, stage, mouthAt)
  kaiserReplies(t, stage, mouthAt)
  kachoListens(t, stage)
}

export function justiceEncore(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = invitationsStage()
  return (t: number, mouthAt: MouthAt) => {
    poseJusticeEncore(t, stage, mouthAt)
    encoreFrame(t, camera, stage)
    renderer.render(stage.scene, camera)
  }
}
