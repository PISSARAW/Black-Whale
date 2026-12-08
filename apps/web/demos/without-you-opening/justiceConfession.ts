import * as THREE from 'three'
import { lockedShot } from './politicalCamera'
import { ease, face } from './cast'
import { encoreFrame, poseJusticeEncore } from './justiceEncore'
import { fps } from './justiceConfessionScore.json'
import { invitationsStage } from './justiceInvitations'
import { arc, type MouthAt } from './passage'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const handoff = 20 - 1 / fps
const quiet: MouthAt = () => undefined
type Office = ReturnType<typeof invitationsStage>

export function poseJusticeConfession(t: number, stage: Office, mouthAt: MouthAt) {
  poseJusticeEncore(handoff + t, stage, t === 0 ? quiet : mouthAt)
  const { kaiser, kacho, melody } = stage
  const takesBreath = arc(t, [3.68, 4.29, 4.51, 5.13])
  const asks = arc(t, [4.28, 5.39, 7.31, 8.21])
  const hears = ease(15.53, 19.63, t)
  const surprise = arc(t, [8.78, 9.40, 11.88, 14.06])
  melody.rig.torso.position.y += .015 * takesBreath
  melody.head.rotation.x += .053 * takesBreath - .081 * asks + .095 * hears
  melody.head.rotation.z += .044 * asks - .033 * hears
  melody.rig.figure.rotation.x += .058 * asks - .046 * hears
  if (t > 4) {
    face(melody, { t: t + handoff + 5.02, look: .60 - .34 * hears, mouth: mouthAt('melody'),
      details: { brow: .765 + .094 * asks - .15 * hears - .42 * surprise, frown: .39 - .067 * asks - .15 * surprise,
        mouthPress: .115 + .17 * hears, eye: .98 + .04 * asks + .27 * surprise, lift: .007 * surprise, jaw: .09 * surprise, gazeY: .001 - .017 * hears } })
  }

  const answers = ease(8.49, 10.63, t)
  const remembers = arc(t, [12.23, 13.42, 14.59, 16.31])
  kaiser.head.rotation.x -= .062 * answers - .075 * remembers
  kaiser.head.rotation.y += .105 * answers - .037 * remembers
  kaiser.head.rotation.z -= .031 * answers
  kaiser.rig.figure.rotation.x += .095 * answers
  if (t > 8.25) {
    face(kaiser, { t: t + handoff + 2.17, look: -.21 + .07 * remembers, mouth: mouthAt('kaiser'),
      details: { brow: .29 + .057 * remembers, mouthPress: .175 - .049 * answers, gazeY: -.004 - .01 * remembers } })
  }
  const turns = ease(6.41, 8.08, t)
  kacho.head.rotation.y += .135 * turns
  kacho.head.rotation.x -= .073 * turns
  for (const [index, side] of [[0, -1], [1, 1]] as const) {
    touch(kacho, index, {
      point: kacho.head.localToWorld(v(side * .056, -.127, .188)),
      amount: .98 * surprise, fingers: v(-side * .2, .90, .28).applyQuaternion(kacho.head.getWorldQuaternion(new THREE.Quaternion())),
      palm: v(side * .21, -.13, -.97).applyQuaternion(kacho.head.getWorldQuaternion(new THREE.Quaternion())),
      pole: kacho.root.localToWorld(v(side * .34, .86, .33)), pose: 'relaxed',
    })
    touch(kaiser, index, {
      point: v(-.236 + side * .034, .844, -.263),
      amount: .94 * answers, fingers: v(-side * .74, .40, .53),
      palm: v(-side * .91, -.32, -.18),
      pole: kaiser.root.localToWorld(v(side * .28, .81, .21)), pose: 'book',
    })
  }
  if (t > 8.78) {
    face(kacho, { t, details: { eye: .97 + .20 * surprise, lift: .010 * surprise, brow: .25 - .12 * surprise } })
  }
}

export function confessionFrame(t: number, camera: THREE.PerspectiveCamera, stage: Office) {
  if (t < 1.65) {
    encoreFrame(handoff + t, camera, stage)
    return
  }
  if (t >= 4.25 && t < 8.5) {
    const lifts = ease(4.29, 8.42, t)
    camera.position.set(-.738 - .028 * lifts, 1.229 + .033 * lifts, .887)
    camera.lookAt(stage.melody.head.getWorldPosition(v()).add(v(.019, -.073, .012)))
    camera.fov = 36.3
  } else if (t >= 10.1 && t < 11.40) {
    const head = stage.kacho.head
    camera.position.copy(head.localToWorld(v(-.28,.08,1.04)))
    camera.lookAt(head.localToWorld(v(0,-.094,0)))
    camera.fov = 34
  } else if (t >= 11.40 && t < 12.32) {
    camera.position.set(-.756, 1.284, .877)
    camera.lookAt(stage.melody.head.getWorldPosition(v()).add(v(.02,-.041,.007)))
    camera.fov = 34
  } else if (t >= 16.5) {
    const listens = ease(16.5, 19.95, t)
    camera.position.set(-.756 + .021 * listens, 1.285, .895 - .092 * listens)
    camera.lookAt(stage.melody.head.getWorldPosition(v()).add(v(.019, -.027 + .016 * listens, .007)))
    camera.fov = 34.4 - 2.3 * listens
  } else {
    lockedShot(camera, { from: [-2.12, 1.45, .776], at: [-.11, 1.13, -.34], fov: 40 })
  }
  camera.up.set(0, 1, 0)
  camera.updateProjectionMatrix()
}

export function justiceConfession(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = invitationsStage()
  return (t: number, mouthAt: MouthAt) => {
    poseJusticeConfession(t, stage, mouthAt)
    confessionFrame(t, camera, stage)
    renderer.render(stage.scene, camera)
  }
}
