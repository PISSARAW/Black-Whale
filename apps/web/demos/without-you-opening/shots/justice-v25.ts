import * as THREE from 'three'
import { ease, face, type Performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { poseJusticeConfession } from '../justiceConfession'
import { benjaminEntry, benjaminVisit, envelope, strategy } from '../justiceFinaleSets'
import { invitationsStage } from '../justiceInvitations'
import { arc, type MouthAt } from '../passage'
import { reset } from '../reunionActing'
import { touch } from '../wormMotion'
import type { SpeechAt } from './secondWaveJustice'

const quiet: MouthAt = () => undefined
type Room = ReturnType<typeof invitationsStage>

function wordReaction(t: number, room: Room) {
  const { melody, kaiser } = room
  const hears = arc(t, [0.28, 0.82, 2.26, 3.26])
  const doubts = ease(3.21, 6.45, t)
  const away = arc(t, [3.92, 4.53, 6.39, 7.3])
  const head = melody.head
  const point = kaiser.head.getWorldPosition(v())
  const look = head.parent!.worldToLocal(point).sub(head.position)
  const yaw = THREE.MathUtils.clamp(Math.atan2(look.x, look.z), -0.74, 0.74)
  head.rotation.y = yaw - 0.055 * hears + 0.2 * away
  head.rotation.x += -0.063 * hears + 0.126 * doubts
  head.rotation.z -= 0.04 * doubts
  melody.rig.torso.position.y -= 0.012 * doubts
  face(melody, {
    t: t + 5.21,
    look: -0.1 + 0.23 * hears - 0.36 * away,
    details: {
      brow: 0.34 - 0.11 * hears + 0.28 * doubts,
      browAsymmetry: 0.14 * doubts,
      eye: 0.94 + 0.13 * hears - 0.14 * doubts,
      gazeY: -0.023 * away,
      mouthPress: 0.11 + 0.16 * doubts,
    },
  })
}

export const listening = {
  duration: 232 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const room = invitationsStage()
    return (t: number) => {
      poseJusticeConfession(8.15 + t * 0.63, room, quiet)
      wordReaction(t, room)
      const head = room.melody.head.getWorldPosition(v())
      const uncertainty = ease(2.86, 7.4, t)
      frame(camera, {
        at: v(-0.74 - 0.11 * uncertainty, 1.27 + 0.018 * uncertainty, 0.91 + 0.026 * uncertainty),
        look: head.add(v(0.01, -0.08 + 0.025 * uncertainty, 0.012)),
        fov: 36 - 3 * uncertainty,
      })
      renderer.render(room.scene, camera)
    }
  },
}

export const negotiating = {
  duration: 104 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const room = invitationsStage()
    return (t: number, speechAt: SpeechAt) => {
      const speech = speechAt(t)
      const { kaiser, melody } = room
      poseJusticeConfession(2.49 + t, room, speech)
      const answers = ease(1.09, 1.88, t)
      const concedes = ease(1.11, 2.89, t)
      melody.head.rotation.y += -0.13 * answers
      melody.head.rotation.x -= 0.093 * answers
      kaiser.rig.torso.position.y -= 0.017 * concedes
      if (t < 0.98) {
        const eye = kaiser.head.getWorldPosition(v())
        frame(camera, {
          at: v(-1.3, 1.47, 1.21),
          look: eye.lerp(v(0.13, 0.78, -0.29), 0.47),
          fov: 44,
        })
      } else {
        const eye = melody.head.getWorldPosition(v())
        frame(camera, { at: v(-0.69, 1.17, 0.91), look: eye.add(v(0.013, -0.104, 0.012)), fov: 36 })
      }
      renderer.render(room.scene, camera)
    }
  },
}

function grasp(
  who: Performer,
  paper: THREE.Object3D,
  action: { side: number; weight: number; edge: number },
) {
  const q = paper.getWorldQuaternion(new THREE.Quaternion())
  const sign = action.side ? 1 : -1
  touch(who, action.side, {
    point: paper.localToWorld(v(action.edge, -0.033, 0.018)),
    amount: action.weight,
    fingers: v(-0.37 * sign, 0.9, 0.18).applyQuaternion(q),
    palm: v(0.2 * sign, 0.06, -0.96).applyQuaternion(q),
    pole: who.root.localToWorld(v(sign * 0.39, 0.87, 0.21)),
    pose: 'book',
  })
}

export const claimLetter = {
  duration: 52 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const room = strategy()
    const paper = envelope()
    room.phone.visible = false
    room.scene.add(paper)
    return (t: number) => {
      for (const [i, who] of [room.kacho, room.melody, room.kaiser].entries())
        reset(who, 40 + t + 0.5 * i)
      const recovers = ease(0.82, 1.91, t)
      const pauses = arc(t, [0.03, 0.44, 0.75, 0.88])
      const from = room.kacho.root.localToWorld(v(-0.17, 0.94, 0.36))
      const to = from.clone().add(v(-0.14, -0.07, 0.27))
      paper.position.copy(to.lerp(from, recovers))
      paper.rotation.set(-0.42 + 0.24 * pauses, Math.PI - 0.24, -0.1 + 0.14 * recovers)
      grasp(room.kacho, paper, { side: 0, weight: 0.97, edge: -0.097 })
      room.kacho.head.rotation.x += 0.13 * pauses
      const at = paper.position
        .clone()
        .lerp(room.kacho.head.getWorldPosition(v()), 0.34 + 0.24 * recovers)
      frame(camera, { at: v(0.77, 1.28, 0.48), look: at, fov: 41 })
      renderer.render(room.scene, camera)
    }
  },
}

export const showTheSeal = {
  duration: 40 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const room = benjaminEntry()
    const paper = envelope()
    room.scene.add(paper)
    return (elapsed: number) => {
      const t = elapsed * 1.62
      const { fugetsu, butch, kaiser } = room
      for (const [i, who] of [fugetsu, butch, kaiser].entries()) reset(who, 58 + t + 0.7 * i)
      const offers = ease(0.16, 1.04, t)
      const notices = ease(0.69, 1.43, t)
      const yields = ease(1.71, 2.47, t)
      fugetsu.root.position.set(-0.48, 0, -1.6 + 0.12 * offers)
      butch.root.position.set(0.25 + 0.11 * yields, 0, 1.2)
      butch.head.rotation.x += 0.17 * notices - 0.13 * yields
      butch.head.rotation.y -= 0.16 * notices
      kaiser.root.position.z = -1.43
      paper.position.copy(
        fugetsu.root.localToWorld(v(-0.18, 0.91 + 0.18 * offers, 0.25 + 0.09 * offers)),
      )
      paper.rotation.set(-0.36 + 0.23 * offers, 0.13, 0.06)
      grasp(fugetsu, paper, { side: 0, weight: 0.98, edge: 0.097 })
      const detail = paper.localToWorld(v(0, -0.021, 0.01))
      const shoulder = t >= 0.91
      const at = shoulder ? v(-1.16, 1.41, -1.9) : detail.clone().add(v(-0.28, 0.12, 0.43))
      const look = shoulder
        ? butch.head
            .getWorldPosition(v())
            .add(v(0, -0.26, 0))
            .lerp(detail, 0.24)
        : detail
      frame(camera, { at, look, fov: shoulder ? 48 : 36 })
      renderer.render(room.scene, camera)
    }
  },
}

export const leaveTheLetter = {
  duration: 35 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const room = benjaminVisit()
    // Resolve the tabletop in the actual set so the sealed paper can be released onto it.
    room.architecture.updateMatrixWorld(true)
    const station = v(0.44, 0.78, 0.89)
    const ray = new THREE.Raycaster(station.clone().setY(1.05), v(0, -1, 0), 0, 0.34)
    const table = ray.intersectObject(room.architecture, true).find(({ point }) => point.y > 0.74)
    station.y = (table?.point.y ?? 0.81) + 0.008
    return (t: number) => {
      const { fugetsu, prince, kaiser, letter } = room
      for (const who of [fugetsu, prince, kaiser]) reset(who, 150 + t)
      fugetsu.root.position.set(0.89, 0, 0.85)
      const lowers = ease(0.08, 0.83, t)
      const leaves = ease(0.84, 1.25, t)
      const at = fugetsu.root.localToWorld(v(-0.16, 0.95, 0.25))
      letter.position.copy(at.lerp(station, lowers))
      letter.rotation.set(
        THREE.MathUtils.lerp(-0.36, -Math.PI / 2, lowers),
        -0.25,
        0.08 * (1 - lowers),
        'YXZ',
      )
      grasp(fugetsu, letter, { side: 0, weight: 0.97 * (1 - leaves), edge: -0.096 })
      prince.head.rotation.x += 0.19 * lowers
      frame(camera, {
        at: v(-0.39, 1.38, 0.82),
        look: letter.position.clone().add(v(-0.035, 0.032, 0)),
        fov: 31,
      })
      renderer.render(room.scene, camera)
    }
  },
}
