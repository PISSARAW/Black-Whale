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
  const hears = arc(t, [.28, .82, 2.26, 3.26])
  const doubts = ease(3.21, 6.45, t)
  const away = arc(t, [3.92, 4.53, 6.39, 7.30])
  const head = melody.head
  const point = kaiser.head.getWorldPosition(v())
  const look = head.parent!.worldToLocal(point).sub(head.position)
  const yaw = THREE.MathUtils.clamp(Math.atan2(look.x, look.z), -.74, .74)
  head.rotation.y = yaw - .055 * hears + .20 * away
  head.rotation.x += -.063 * hears + .126 * doubts
  head.rotation.z -= .04 * doubts
  melody.rig.torso.position.y -= .012 * doubts
  face(melody, { t: t + 5.21, look: -.1 + .23 * hears - .36 * away, details: {
    brow: .34 - .11 * hears + .28 * doubts, browAsymmetry: .14 * doubts,
    eye: .94 + .13 * hears - .14 * doubts, gazeY: -.023 * away, mouthPress: .11 + .16 * doubts,
  } })
}

export const listening = {
  duration: 232/24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const room = invitationsStage()
    return (t: number) => {
      poseJusticeConfession(8.15 + t * .63, room, quiet)
      wordReaction(t, room)
      const head = room.melody.head.getWorldPosition(v())
      const uncertainty = ease(2.86, 7.4, t)
      frame(camera, { at: v(-.74 - .11 * uncertainty, 1.27 + .018 * uncertainty, .91 + .026 * uncertainty),
        look: head.add(v(.01, -.08 + .025 * uncertainty, .012)), fov: 36 - 3 * uncertainty })
      renderer.render(room.scene, camera)
    }
  },
}

export const negotiating = {
  duration: 104/24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const room = invitationsStage()
    return (t: number, speechAt: SpeechAt) => {
      const speech = speechAt(t)
      const { kaiser, melody } = room
      poseJusticeConfession(2.49 + t, room, speech)
      const answers = ease(1.09, 1.88, t)
      const concedes = ease(1.11, 2.89, t)
      melody.head.rotation.y += -.13 * answers
      melody.head.rotation.x -= .093 * answers
      kaiser.rig.torso.position.y -= .017 * concedes
      if (t < .98) {
        const eye = kaiser.head.getWorldPosition(v())
        frame(camera, { at: v(-1.30, 1.47, 1.21), look: eye.lerp(v(.13, .78, -.29), .47), fov: 44 })
      } else {
        const eye = melody.head.getWorldPosition(v())
        frame(camera, { at: v(-.69, 1.17, .91), look: eye.add(v(.013, -.104, .012)), fov: 36 })
      }
      renderer.render(room.scene, camera)
    }
  },
}

function grasp(who: Performer, paper: THREE.Object3D, action: { side: number; weight: number; edge: number }) {
  const q = paper.getWorldQuaternion(new THREE.Quaternion())
  const sign = action.side ? 1 : -1
  touch(who, action.side, {
    point: paper.localToWorld(v(action.edge, -.033, .018)),
    amount: action.weight,
    fingers: v(-.37 * sign, .9, .18).applyQuaternion(q),
    palm: v(.20 * sign, .06, -.96).applyQuaternion(q),
    pole: who.root.localToWorld(v(sign * .39, .87, .21)), pose: 'book',
  })
}

export const claimLetter = {
  duration: 52/24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const room = strategy()
    const paper = envelope()
    room.phone.visible = false
    room.scene.add(paper)
    return (t: number) => {
      for (const [i, who] of [room.kacho, room.melody, room.kaiser].entries()) reset(who, 40 + t + .5 * i)
      const recovers = ease(.82, 1.91, t)
      const pauses = arc(t, [.03, .44, .75, .88])
      const from = room.kacho.root.localToWorld(v(-.17, .94, .36))
      const to = from.clone().add(v(-.14, -.07, .27))
      paper.position.copy(to.lerp(from, recovers))
      paper.rotation.set(-.42 + .24 * pauses, Math.PI - .24, -.10 + .14 * recovers)
      grasp(room.kacho, paper, { side: 0, weight: .97, edge: -.097 })
      room.kacho.head.rotation.x += .13 * pauses
      const at = paper.position.clone().lerp(room.kacho.head.getWorldPosition(v()), .34 + .24 * recovers)
      frame(camera, { at: v(.77, 1.28, .48), look: at, fov: 41 })
      renderer.render(room.scene, camera)
    }
  },
}

export const showTheSeal = {
  duration: 40/24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const room = benjaminEntry()
    const paper = envelope()
    room.scene.add(paper)
    return (elapsed: number) => {
      const t = elapsed * 1.62
      const { fugetsu, butch, kaiser } = room
      for (const [i, who] of [fugetsu, butch, kaiser].entries()) reset(who, 58 + t + .7 * i)
      const offers = ease(.16, 1.04, t)
      const notices = ease(.69, 1.43, t)
      const yields = ease(1.71, 2.47, t)
      fugetsu.root.position.set(-.48, 0, -1.60 + .12 * offers)
      butch.root.position.set(.25 + .11 * yields, 0, 1.20)
      butch.head.rotation.x += .17 * notices - .13 * yields
      butch.head.rotation.y -= .16 * notices
      kaiser.root.position.z = -1.43
      paper.position.copy(fugetsu.root.localToWorld(v(-.18, .91 + .18 * offers, .25 + .09 * offers)))
      paper.rotation.set(-.36 + .23 * offers, .13, .06)
      grasp(fugetsu, paper, { side: 0, weight: .98, edge: .097 })
      const detail = paper.localToWorld(v(0, -.021, .01))
      const shoulder = t >= .91
      const at = shoulder ? v(-1.16, 1.41, -1.90) : detail.clone().add(v(-.28, .12, .43))
      const look = shoulder ? butch.head.getWorldPosition(v()).add(v(0, -.26, 0)).lerp(detail, .24) : detail
      frame(camera, { at, look, fov: shoulder ? 48 : 36 })
      renderer.render(room.scene, camera)
    }
  },
}

export const leaveTheLetter = {
  duration: 35/24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const room = benjaminVisit()
    // Resolve the tabletop in the actual set so the sealed paper can be released onto it.
    room.architecture.updateMatrixWorld(true)
    const station = v(.44, .78, .89)
    const ray = new THREE.Raycaster(station.clone().setY(1.05), v(0, -1, 0), 0, .34)
    const table = ray.intersectObject(room.architecture, true).find(({ point }) => point.y > .74)
    station.y = (table?.point.y ?? .81) + .008
    return (t: number) => {
      const { fugetsu, prince, kaiser, letter } = room
      for (const who of [fugetsu, prince, kaiser]) reset(who, 150 + t)
      fugetsu.root.position.set(.89, 0, .85)
      const lowers = ease(.08, .83, t)
      const leaves = ease(.84, 1.25, t)
      const at = fugetsu.root.localToWorld(v(-.16, .95, .25))
      letter.position.copy(at.lerp(station, lowers))
      letter.rotation.set(THREE.MathUtils.lerp(-.36, -Math.PI / 2, lowers), -.25, .08 * (1 - lowers), 'YXZ')
      grasp(fugetsu, letter, { side: 0, weight: .97 * (1 - leaves), edge: -.096 })
      prince.head.rotation.x += .19 * lowers
      frame(camera, { at: v(-.39, 1.38, .82), look: letter.position.clone().add(v(-.035, .032, 0)), fov: 31 })
      renderer.render(room.scene, camera)
    }
  },
}
