import { floorShade, groundStride } from './physicalContact'
import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { ease, face, performer, type Performer } from './cast'
import { arc, progress, walk, type MouthAt } from './passage'
import { holdFlute } from './rehearsal'
import {
  announce,
  audience,
  holdHostMic,
  joinHands,
  poseTwins,
  sundayBanquetFrame,
  sundayBanquetStage,
} from './sundayBanquet'
import { poseSundayPiano, stageFloor } from './sundayPiano'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
type Banquet = ReturnType<typeof sundayBanquetStage>
const earColour = new THREE.MeshBasicMaterial({ color: 0xd5c4a5 })
const quiet: MouthAt = () => undefined

function earpieces(who: Performer) {
  return [-1, 1].map((side) => {
    const piece = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), earColour)
    piece.name = side < 0 ? 'concert-earplug-left' : 'concert-earplug-right'
    piece.scale.set(0.87, 0.83, 0.74)
    const ear = who.head.children.find(
      (child) =>
        child instanceof THREE.Mesh &&
        child.geometry.type === 'SphereGeometry' &&
        child.position.x * side > 0.12 &&
        Math.abs(child.position.y + 0.025) < 0.001 &&
        Math.abs(child.position.z) < 0.001,
    )
    piece.position.copy(ear?.position ?? v(side * 0.156, -0.025, 0))
    piece.position.add(v(side * 0.017, 0.002, 0.012))
    piece.userData.earContact = piece.position.clone()
    who.head.add(piece)
    piece.visible = false
    return piece
  })
}

function fitEarpieces(t: number, who: Performer, pieces: THREE.Mesh[]) {
  for (const [index, piece] of pieces.entries()) {
    const offset = 0.24 * index
    const arrives = 12.36 + offset
    const press = arc(t, [11.3 + offset, arrives, 12.82 + offset, 13.88 + offset])
    const earContact = piece.userData.earContact as THREE.Vector3
    const side = index ? 1 : -1
    const facing = who.head.getWorldQuaternion(new THREE.Quaternion())
    touch(who, index, {
      point: who.head.localToWorld(earContact.clone().add(v(side * 0.064, -0.06, 0.037))),
      amount: 0.98 * press,
      fingers: v(-side * 0.33, 0.91, -0.21).applyQuaternion(facing),
      palm: v(-side * 0.86, 0.08, 0.41).applyQuaternion(facing),
      pole: who.root.localToWorld(v(side * 0.46, 0.93, 0.01)),
      pose: 'book',
    })
    piece.visible = true
    piece.position.copy(earContact)
    if (t < arrives) {
      const joint = humanJointSlots(who.rig).hands[index]!
      const hand = humanHandRig(joint)
      const pinch = hand
        ? hand.thumb.distal
            .getWorldPosition(v())
            .lerp(hand.fingers[index ? 3 : 0]!.distal.getWorldPosition(v()), 0.5)
        : joint.localToWorld(v(0, -0.048, 0.012))
      piece.position
        .copy(who.head.worldToLocal(pinch))
        .lerp(earContact, ease(arrives - 0.13, arrives, t))
    }
  }
}

function guardActs(t: number, who: Performer) {
  who.update(t + 3.69)
  const notices = arc(t, [12.57, 13.27, 15.06, 15.97])
  who.head.rotation.y -= 0.71 * notices
  who.head.rotation.x += 0.1 * notices
  face(who, { t: t + 2.2, look: -0.53 * notices, details: { brow: 0.14 + 0.17 * notices } })
}

function melodyActs(t: number, melody: Performer, flute: THREE.Object3D) {
  const step = progress(t, [2.7, 6.97, 0.65])
  const turn = ease(4.94, 6.86, t)
  const bow = arc(t, [7.46, 8.65, 9.05, 10.92])
  const lift = ease(16.76, 19.09, t)
  const breath = ease(19.24, 19.87, t)
  melody.update(t + 4.73)
  melody.root.position.set(3.09 - 3.49 * step, stageFloor, 27.02 - 0.23 * turn)
  melody.root.rotation.y = -Math.PI / 2 - (Math.PI / 2) * turn
  const pace = arc(t, [2.7, 3.45, 6.15, 6.97])
  walk(melody, 3.5 * step, 0.78 * pace)
  melody.rig.legs.forEach((leg, index) => {
    leg.position.x += (index ? 1 : -1) * 0.019 * pace
  })
  melody.rig.torso.rotation.y *= 1.35
  melody.rig.figure.rotation.x += 0.39 * bow
  melody.head.rotation.x += 0.11 + 0.14 * bow - 0.064 * lift
  melody.head.rotation.y -= 0.082 * lift
  melody.rig.torso.position.y += 0.016 * breath
  face(melody, {
    t: t + 0.6,
    look: -0.12,
    details: {
      brow: 0.09 + 0.24 * lift - 0.24 * breath,
      mouthPress: 0.13 + 0.19 * lift,
      eye: 1 - 0.96 * breath,
    },
  })
  holdFlute(melody, flute, { lift, breath })
}

function frame(t: number, camera: THREE.PerspectiveCamera, stage: ReturnType<typeof setup>) {
  const { banquet, melody } = stage
  camera.up.set(0, 1, 0)
  if (t < 2.5) {
    sundayBanquetFrame(t + 20, camera, banquet)
    return
  }
  if (t < 7.25) {
    const drift = ease(2.5, 7.25, t)
    camera.position.set(1.31 - 0.44 * drift, stageFloor + 1.415, 23.32 + 0.11 * drift)
    camera.lookAt(-0.05 - 0.48 * drift, stageFloor + 1.045, 26.99)
    camera.fov = 51
  } else if (t < 11.5) {
    const drift = ease(7.25, 11.5, t)
    camera.position.set(-1.46 + 0.09 * drift, stageFloor + 1.585 - 0.046 * drift, 28.24)
    camera.lookAt(-0.68, 2.12, 17.4)
    camera.fov = 63
  } else if (t < 16.5) {
    const drift = ease(11.5, 16.5, t)
    camera.position.set(7.3 + 0.04 * drift, 1.55, -15.13 - 0.05 * drift)
    camera.lookAt(7.91, 1.53, -15.9)
    camera.fov = 68
  } else {
    const drift = ease(16.5, 20, t)
    const head = melody.head.getWorldPosition(v())
    camera.position.copy(head).add(v(-0.94 + 0.09 * drift, -0.033, -0.99 + 0.1 * drift))
    camera.lookAt(head.add(v(0.115 + 0.078 * drift, -0.111 + 0.047 * drift, -0.061)))
    camera.fov = 41
  }
  camera.updateProjectionMatrix()
}

function hostActs(t: number, host: Banquet['host'], mouthAt: MouthAt) {
  const aside = progress(t, [4.42, 6.2, 0.43])
  const turn = arc(t, [4.72, 5.43, 6.93, 7.34])
  host.who.root.visible = t >= 2.5 && t < 7.25
  host.who.root.position.x = 0.27 - 1.44 * aside
  host.who.root.rotation.y = Math.PI - 0.21 * turn
  announce(t, host, mouthAt)
  walk(host.who, 1.44 * aside, 0.64 * arc(t, [4.42, 4.83, 5.83, 6.2]))
  holdHostMic(t, host)
}

function setup() {
  const banquet = sundayBanquetStage()
  const melody = performer({
    id: 'melody',
    position: [3.09, stageFloor, 27.02],
    heading: -Math.PI / 2,
  })
  const guard = performer({ id: 'royal-army-guard', position: [8.43, 0, -16.23], heading: 0.21 })
  const flute = melody.root.getObjectByName('signature-flute')!
  const { twins } = banquet
  const plugs = { kacho: earpieces(twins.kacho), fugetsu: earpieces(twins.fugetsu) }
  const key = new THREE.PointLight(0xffe1bd, 5.2, 6.6, 1.34)
  key.position.set(0.42, 3.49, 25.74)
  banquet.scene.add(melody.root, guard.root, key)
  const shadows = {
    melody: floorShade(banquet.scene, melody),
    guard: floorShade(banquet.scene, guard),
    twins: [twins.kacho, twins.fugetsu].map((who) => floorShade(banquet.scene, who)),
  }
  return { banquet, melody, guard, flute, plugs, key, shadows }
}

function poseIntro(t: number, stage: ReturnType<typeof setup>, mouthAt: MouthAt) {
  const { banquet, melody, guard, flute, plugs, key, shadows } = stage
  const { piano, guests, host, twins, nasubi } = banquet
  const applause = arc(t, [0.12, 0.61, 1.42, 2.75]) + arc(t, [4.1, 5.07, 7.38, 11.38])
  audience(t + 20, guests, applause)
  nasubi.update(t + 22.9)
  twins.kacho.root.position.y = twins.fugetsu.root.position.y = 0
  guard.root.position.y = 0
  poseTwins(t + 20, twins, t < 11.5 ? quiet : mouthAt)
  banquet.program.visible = false
  joinHands(t + 20, twins)
  if (t >= 11.5) {
    twins.kacho.head.rotation.y += 0.66 * arc(t, [13.16, 13.71, 15.02, 15.72])
    fitEarpieces(t, twins.kacho, plugs.kacho)
    fitEarpieces(t - 0.19, twins.fugetsu, plugs.fugetsu)
  } else {
    for (const part of [...plugs.kacho, ...plugs.fugetsu]) part.visible = false
  }
  piano.root.visible = true
  poseSundayPiano(t + 20, piano)
  hostActs(t, host, mouthAt)
  melody.root.visible = t >= 2.5
  key.visible = t >= 2.5
  melodyActs(t, melody, flute)
  guard.root.visible = t >= 11.5
  guardActs(t, guard)
  groundStride(melody, () => stageFloor)
  shadows.melody(stageFloor)
  groundStride(guard)
  shadows.guard()
  for (const [i, who] of [twins.kacho, twins.fugetsu].entries()) {
    groundStride(who)
    shadows.twins[i]()
  }
}

export { earpieces, frame as concertIntroFrame, poseIntro, setup as concertIntroStage }

export function concertIntro(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = setup()
  return (t: number, mouthAt: MouthAt) => {
    poseIntro(t, stage, mouthAt)
    frame(t, camera, stage)
    renderer.render(stage.banquet.scene, camera)
  }
}
