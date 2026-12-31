import * as T from 'three'
import { buildFounder } from '../../../../src/lib/scenery/meteor-city/cast/castModel'
import { foundersKuroro } from '../../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { addInvitationActor } from '../../meteor-city/openingInvitationStreet'
import { childPortrait } from './projection-portraits'

export const duoAt = 53
export const closeAt = 87
export const adultAt = 123

type Actor = ReturnType<typeof addInvitationActor>
const { smoothstep } = T.MathUtils

export function laughingDuo(scene: T.Scene, child: Actor) {
  const shalnark = addInvitationActor(
    scene,
    buildFounder(
      foundersKuroro.find(({ id }) => id === 'shalnark')!,
      'child',
    ),
  )
  const { model, rig } = shalnark.cast
  const portrait = childPortrait(shalnark)
  const pal = new T.Vector3(-3.12, 0.252, -5.41)
  model.root.position.copy(pal)
  return (frame: number) => {
    const active = frame >= duoAt
    model.root.visible = active
    if (!active) return
    const time = (frame - duoAt) / 24
    const salute = smoothstep(time, 0.01, 0.36) * (1 - smoothstep(time, 0.49, 0.84))
    const laugh = smoothstep(time, 0.63, 0.99)
    const breath = Math.sin(time * 21) * laugh
    const hop = Math.sin(Math.PI * smoothstep(time, 0.01, 0.36))
    model.root.position.copy(pal)
    model.root.position.y += 0.1 * hop
    model.root.rotation.y = Math.PI + 0.13 - 0.69 * laugh
    model.animate(0, 'idle', {
      motion(joints) {
        joints.figure.rotation.x += 0.12 * breath
        joints.legs[0].rotation.x += 0.31 * hop
        joints.knees[0].rotation.x += 0.57 * hop
        joints.arms[0].rotation.set(-0.25 - 1.07 * salute, 0, -0.22 - 0.37 * salute)
        joints.arms[1].rotation.set(-0.52 - 0.32 * salute, 0, 0.38 + 0.31 * salute)
        model.joints.elbows[0].rotation.x = -0.64 - 0.27 * salute
        model.joints.elbows[1].rotation.x = -0.79 + 0.17 * breath
      },
    })
    portrait.play(0.23 + 0.43 * laugh, breath)
    rig.head.rotation.y -= 0.32 * laugh
    const reply = smoothstep(time, 0.28, 0.59) * (1 - smoothstep(time, 0.63, 0.94))
    child.cast.rig.arms[1].rotation.x -= 0.76 * reply
    child.cast.rig.arms[1].rotation.z += 0.71 * reply
    child.cast.model.joints.elbows[1].rotation.x -= 0.47 * reply
    child.cast.rig.torso.rotation.x += 0.068 * breath
  }
}

export function twoShot(camera: T.PerspectiveCamera, frame: number) {
  const p = smoothstep(frame, duoAt, closeAt)
  camera.position.set(-2.6 - 0.06 * p, 1.46 + 0.07 * p, -7.2 + 0.12 * p)
  camera.lookAt(-2.74 + 0.12 * p, 1.11, -5.37)
  camera.fov = 48
}
