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
  if (t < .24) return
  const asks = arc(t, [.31, 1.32, 3.17, 4.21])
  const understands = ease(6.47, 9.12, t)
  const hardens = ease(12.5, 15.81, t)
  const startled = ease(17.18, 19.36, t)
  const thePrice = arc(t, [8.45, 9.12, 12.18, 12.5])
  melody.head.rotation.x += -.076 * asks + .080 * understands - .129 * startled
  melody.head.rotation.y += .052 * understands + .074 * startled
  melody.head.rotation.z -= .025 * hardens
  melody.rig.figure.rotation.x += .037 * understands - .070 * startled
  melody.rig.torso.position.y += .018 * startled
  face(melody, {
    t: t + handoff + 5.02, look: .37 + .23 * hardens, mouth: mouthAt('melody'),
    details: { brow: .435 + .14 * understands + .19 * startled - .38 * thePrice,
      browAsymmetry: .07 * thePrice, lift: .007 * thePrice, frown: .23 + .16 * hardens + .18 * thePrice,
      mouthPress: .14 + .095 * hardens - .12 * startled, eye: .92 + .06 * startled + .10 * thePrice,
      gazeY: .009 - .008 * understands },
  })
}

function kaiserReplies(t: number, { kaiser }: Office, mouthAt: MouthAt) {
  if (t < 3.72) return
  const weighs = arc(t, [4.2, 5.31, 7.52, 8.31])
  const direct = ease(12.17, 14.36, t)
  const laysItOut = ease(16.28, 18.31, t)
  kaiser.rig.figure.rotation.x += .064 * weighs + .084 * direct
  kaiser.head.rotation.x += .056 * weighs - .095 * direct
  kaiser.head.rotation.y -= .17 * direct - .084 * laysItOut
  kaiser.head.rotation.z += .034 * weighs - .025 * laysItOut
  face(kaiser, { t: t + handoff + 2.17, look: -.35 + .14 * direct, mouth: mouthAt('kaiser'),
    details: { brow: .29 + .12 * weighs + .073 * direct, mouthPress: .095 + .08 * laysItOut, gazeY: -.004 } })
  const opens = arc(t, [4.52, 5.37, 7.23, 8.62])
  touch(kaiser, 0, {
    point: v(-.25 + .057 * opens, .807 + .088 * opens, -.315 + .065 * opens),
    amount: .96 * opens,
    fingers: v(.20, -.20 + .27 * opens, .96),
    palm: v(.13, -.91 + .31 * opens, -.21),
    pole: v(-.44, .93, -.55),
    pose: 'relaxed',
  })
}

function kachoListens(t: number, { kacho }: Office) {
  const weighs = ease(12.89, 15.64, t)
  kacho.head.rotation.x += .102 * weighs
  kacho.head.rotation.y -= .093 * weighs
  kacho.head.rotation.z += .031 * weighs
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
    camera.position.set(-.656 + .066 * offers, 1.373 - .038 * offers, .816 + .044 * offers)
    camera.lookAt(kaiser.add(v(.012, -.148 + .038 * offers, -.009)))
    camera.fov = 42 - 1.4 * offers
  } else if (t < 12.5) {
    lockedShot(camera, { from: [-.743, 1.238, .874], at: melody.add(v(.019, -.054, .012)), fov: 30 })
  } else if (t < 16.5) {
    const explains = ease(12.53, 16.42, t)
    camera.position.set(-1.924 - .075 * explains, 1.495 - .058 * explains, .38 + .13 * explains)
    camera.lookAt(kaiser.lerp(kacho, .51 + .061 * explains).add(v(0, -.133, .012)))
    camera.fov = 53
  } else {
    const hears = ease(17.02, 19.69, t)
    camera.position.set(-.718 - .038 * hears, 1.269 + .016 * hears, .808 + .087 * hears)
    camera.lookAt(melody.add(v(.019, -.038 + .011 * hears, .007)))
    camera.fov = 35.6 - 1.20 * hears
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
