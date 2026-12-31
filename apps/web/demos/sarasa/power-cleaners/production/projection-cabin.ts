import * as T from 'three'
import { buildCastModel } from '../../../../src/lib/scenery/meteor-city/cast/castModel'
import { addInvitationActor } from '../../meteor-city/openingInvitationStreet'
import { reach } from '../../meteor-city/openingScreeningDay'
import { placeKuroroFoot } from '../../meteor-city/kuroroFootPlacement'
import { buildMangaPropApparition } from '@black-whale/scene-kit/tour/apparitionMangaPropView'
import { humanHandRig, smoothHumanHand } from '@black-whale/scene-kit/tour/humanHandRig'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { filmSkin, portraitCamera, portraitSeat } from './projection-portraits'
import { cabinSet, tvSet } from './projection-cabin-set'
import { televisionNews } from './projection-news'
import { dissolvePhone } from './projection-black-voice'

const { smoothstep, lerp } = T.MathUtils
const up = new T.Vector3(0, 1, 0)
const seatX = -0.91
const seatZ = -1.47

function blackVoice() {
  const root = new T.Group()
  root.name = 'Black Voice — Shalnark’s phone'
  const light = (color: number, opacity: number) =>
    new T.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })
  buildMangaPropApparition(
    {
      id: 'black-voice-phone',
      kind: 'phone',
      spaceId: 'tier-5-standard-cabins',
      tierId: 'tier-5-b',
      at: [0, 0],
      y: 0,
      size: 0.114,
      colour: 0x9ebaa8,
      stage: 0,
      hidden: false,
    },
    { THREE: T, root, skin: light(0x9ebaa8, 1), glow: light },
  )
  return root
}

function televisionLight(scene: T.Scene) {
  const tv = new T.PointLight(0xb7d4ff, 20, 7.8, 1.5)
  tv.position.set(1.95, 1.52, -1.46)
  const service = new T.PointLight(0xffddb4, 6, 8, 1.3)
  service.position.set(-2.51, 2.71, -2.04)
  scene.add(tv, service, new T.HemisphereLight(0xc9d5e5, 0x655f60, 0.73))
  return tv
}

function faceTelevision(camera: T.PerspectiveCamera, seat: ReturnType<typeof portraitSeat>) {
  portraitCamera(camera, seat, 1)
  camera.position
    .sub(seat.eyes)
    .applyAxisAngle(up, -Math.PI / 2)
    .add(seat.eyes)
  const view = new T.Quaternion().setFromAxisAngle(up, -Math.PI / 2)
  camera.quaternion.premultiply(view)
}

type Coverage = {
  camera: T.PerspectiveCamera
  time: number
  phone: T.Group
  eyes: ReturnType<typeof portraitSeat>
}

function cabinCamera({ camera, time, phone, eyes }: Coverage) {
  if (time < 1.12) {
    faceTelevision(camera, eyes)
  } else if (time < 4.65) {
    const push = smoothstep(time, 1.12, 4.65)
    camera.position.set(1.2 + 0.19 * push, 1.49 - 0.03 * push, -0.97 - 0.1 * push)
    camera.lookAt(2.57, 1.38, -1.37)
    camera.fov = 47
  } else if (time < 6.51) {
    const detail = smoothstep(time, 4.65, 6.51)
    camera.position.copy(phone.position).add(new T.Vector3(0.33, 0.47 - 0.08 * detail, 0.4))
    camera.lookAt(phone.position)
    camera.fov = 36
  } else {
    const wide = smoothstep(time, 6.51, 8.25)
    camera.position.set(1.08 - 0.45 * wide, 1.48 - 0.1 * wide, 1.54 - 0.24 * wide)
    camera.lookAt(1.13 - 0.07 * wide, 1.25, -1.56)
    camera.fov = 57
  }
}

export function cabinPortrait() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x202633)
  cabinSet(scene)
  const feed = televisionNews()
  tvSet(scene, feed.texture)
  const actor = addInvitationActor(
    scene,
    buildCastModel({
      identity: 'chrollo-lucilfer',
      age: 'older',
      design: { profile: { likeness: 'chrollo-lucilfer', signatures: ['forehead-cross'] } },
    }),
  )
  const { model, rig } = actor.cast
  const headband = rig.head.getObjectByName('chrollo-white-headband')
  if (headband) headband.visible = false
  filmSkin(model.root, actor.cast.profile.skin)
  rig.head.traverse((node) => {
    if (node.name.startsWith('clash-iris-fibres')) node.visible = false
  })
  model.root.rotation.y = Math.PI / 2 + 0.08
  const palm = model.joints.hands[0]
  smoothHumanHand(T, palm)
  const fingers = humanHandRig(palm)
  const phone = blackVoice()
  const tv = televisionLight(scene)
  scene.add(phone)
  const dissolve = dissolvePhone(scene, phone)
  return {
    play(camera: T.PerspectiveCamera, time: number) {
      const unveil = smoothstep(time, 0, 0.18)
      const pain = smoothstep(time, 3.78, 4.7)
      const recover = smoothstep(time, 5.52, 6.42)
      const release = pain * (1 - 0.32 * recover)
      model.root.position.set(seatX, 0, seatZ)
      model.animate(0, 'seated', {
        motion(joints) {
          joints.head.rotation.set(
            -0.027 + 0.31 * pain - 0.28 * recover,
            -0.03 + 0.13 * release,
            0.013 * release,
          )
          joints.figure.rotation.x += 0.115 + 0.072 * pain
          for (const [i, sign] of [-1, 1].entries()) {
            joints.legs[i].rotation.set(-Math.PI / 2 - joints.figure.rotation.x, 0, sign * 0.19)
            joints.knees[i].rotation.set(Math.PI / 2 - 0.06, 0, 0)
            joints.arms[i].rotation.set(-0.36, 0, sign * 0.16)
            model.joints.elbows[i].rotation.x = -0.67
          }
        },
      })
      model.root.position.y += 0.6 - rig.pelvis.getWorldPosition(new T.Vector3()).y
      for (const [i, foot] of model.joints.feet.entries()) {
        const point = foot.getWorldPosition(new T.Vector3())
        point.y = 0.075
        placeKuroroFoot(actor.cast, { point, yaw: Math.PI / 2, pitch: 0 }, i)
      }
      reach(actor.cast, {
        side: 0,
        point: new T.Vector3(
          -0.48 - 0.052 * release,
          0.87 - 0.095 * release,
          -1.19 + 0.025 * release,
        ),
        weight: 1,
      })
      const gone = smoothstep(time, 5.9, 6.42)
      fingers?.pose('pistol', (0.74 - 0.43 * release) * (1 - gone))
      palm.getWorldPosition(phone.position).add(new T.Vector3(0.049, 0.03, 0.019))
      phone.lookAt(phone.position.clone().add(new T.Vector3(0.32, 0.82, 0.51)))
      phone.rotateZ(-0.24 + 0.16 * release)
      dissolve(time)
      drawExpressionFace(
        actor.face,
        {
          ...EXPRESSION_REST,
          eye: 0.08 + 0.54 * unveil - 0.07 * pain,
          brow: 0.12 - 0.08 * pain,
          lift: -0.007,
          mouthPress: lerp(0.32, 0.58, pain),
          gazeY: -0.08 - 0.27 * release,
        },
        time,
      )
      tv.intensity = 18.5 + 2.1 * Math.sin(time * 32) + 1.6 * Math.sin(time * 13.2)
      if (time >= 1.12) feed.frame(time)
      cabinCamera({ camera, time, phone, eyes: portraitSeat(rig.head) })
      return scene
    },
  }
}
