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
  const surprise = arc(t, [8.78, 9.4, 11.88, 14.06])
  melody.rig.torso.position.y += 0.015 * takesBreath
  melody.head.rotation.x += 0.053 * takesBreath - 0.081 * asks + 0.095 * hears
  melody.head.rotation.z += 0.044 * asks - 0.033 * hears
  melody.rig.figure.rotation.x += 0.058 * asks - 0.046 * hears
  if (t > 4) {
    face(melody, {
      t: t + handoff + 5.02,
      look: 0.6 - 0.34 * hears,
      mouth: mouthAt('melody'),
      details: {
        brow: 0.765 + 0.094 * asks - 0.15 * hears - 0.42 * surprise,
        frown: 0.39 - 0.067 * asks - 0.15 * surprise,
        mouthPress: 0.115 + 0.17 * hears,
        eye: 0.98 + 0.04 * asks + 0.27 * surprise,
        lift: 0.007 * surprise,
        jaw: 0.09 * surprise,
        gazeY: 0.001 - 0.017 * hears,
      },
    })
  }

  const answers = ease(8.49, 10.63, t)
  const remembers = arc(t, [12.23, 13.42, 14.59, 16.31])
  kaiser.head.rotation.x -= 0.062 * answers - 0.075 * remembers
  kaiser.head.rotation.y += 0.105 * answers - 0.037 * remembers
  kaiser.head.rotation.z -= 0.031 * answers
  kaiser.rig.figure.rotation.x += 0.095 * answers
  if (t > 8.25) {
    face(kaiser, {
      t: t + handoff + 2.17,
      look: -0.21 + 0.07 * remembers,
      mouth: mouthAt('kaiser'),
      details: {
        brow: 0.29 + 0.057 * remembers,
        mouthPress: 0.175 - 0.049 * answers,
        gazeY: -0.004 - 0.01 * remembers,
      },
    })
  }
  const turns = ease(6.41, 8.08, t)
  kacho.head.rotation.y += 0.135 * turns
  kacho.head.rotation.x -= 0.073 * turns
  for (const [index, side] of [
    [0, -1],
    [1, 1],
  ] as const) {
    touch(kacho, index, {
      point: kacho.head.localToWorld(v(side * 0.056, -0.127, 0.188)),
      amount: 0.98 * surprise,
      fingers: v(-side * 0.2, 0.9, 0.28).applyQuaternion(
        kacho.head.getWorldQuaternion(new THREE.Quaternion()),
      ),
      palm: v(side * 0.21, -0.13, -0.97).applyQuaternion(
        kacho.head.getWorldQuaternion(new THREE.Quaternion()),
      ),
      pole: kacho.root.localToWorld(v(side * 0.34, 0.86, 0.33)),
      pose: 'relaxed',
    })
    touch(kaiser, index, {
      point: v(-0.236 + side * 0.034, 0.844, -0.263),
      amount: 0.94 * answers,
      fingers: v(-side * 0.74, 0.4, 0.53),
      palm: v(-side * 0.91, -0.32, -0.18),
      pole: kaiser.root.localToWorld(v(side * 0.28, 0.81, 0.21)),
      pose: 'book',
    })
  }
  if (t > 8.78) {
    face(kacho, {
      t,
      details: { eye: 0.97 + 0.2 * surprise, lift: 0.01 * surprise, brow: 0.25 - 0.12 * surprise },
    })
  }
}

export function confessionFrame(t: number, camera: THREE.PerspectiveCamera, stage: Office) {
  if (t < 1.65) {
    encoreFrame(handoff + t, camera, stage)
    return
  }
  if (t >= 4.25 && t < 8.5) {
    const lifts = ease(4.29, 8.42, t)
    camera.position.set(-0.738 - 0.028 * lifts, 1.229 + 0.033 * lifts, 0.887)
    camera.lookAt(stage.melody.head.getWorldPosition(v()).add(v(0.019, -0.073, 0.012)))
    camera.fov = 36.3
  } else if (t >= 10.1 && t < 11.4) {
    const head = stage.kacho.head
    camera.position.copy(head.localToWorld(v(-0.28, 0.08, 1.04)))
    camera.lookAt(head.localToWorld(v(0, -0.094, 0)))
    camera.fov = 34
  } else if (t >= 11.4 && t < 12.32) {
    camera.position.set(-0.756, 1.284, 0.877)
    camera.lookAt(stage.melody.head.getWorldPosition(v()).add(v(0.02, -0.041, 0.007)))
    camera.fov = 34
  } else if (t >= 16.5) {
    const listens = ease(16.5, 19.95, t)
    camera.position.set(-0.756 + 0.021 * listens, 1.285, 0.895 - 0.092 * listens)
    camera.lookAt(
      stage.melody.head.getWorldPosition(v()).add(v(0.019, -0.027 + 0.016 * listens, 0.007)),
    )
    camera.fov = 34.4 - 2.3 * listens
  } else {
    lockedShot(camera, { from: [-2.12, 1.45, 0.776], at: [-0.11, 1.13, -0.34], fov: 40 })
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
