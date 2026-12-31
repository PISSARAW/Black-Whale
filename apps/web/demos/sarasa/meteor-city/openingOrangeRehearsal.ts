import * as THREE from 'three'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { softenInvitationNeck } from './openingInvitationNeck'
import { accent } from './openingInvitationMotion'
import { playFirstScriptRoom, prepareFirstScriptRoom } from './openingFirstScriptRoom'

const { smoothstep, lerp } = THREE.MathUtils
type Voice = readonly (number | undefined)[]
type Room = ReturnType<typeof prepareFirstScriptRoom>

function restKuroroHand(cast: Room['kuroro']['cast']) {
  const { model, rig } = cast
  const root = rig.arms[1]
  const hinge = model.joints.elbows[1]
  const end = model.joints.hands[1]
  reachHumanLimb({ root, hinge, end }, new THREE.Vector3(-0.564, 0.76, 0.12), {
    pole: new THREE.Vector3(-0.83, 0.96, 0.05),
    reference: root.quaternion.clone(),
  })
  humanHandRig(end)?.pose('relaxed', 0.91)
}

export function playOrangeRehearsal(stage: Room, t: number, voice: Voice) {
  playFirstScriptRoom(stage, 19.89, voice)
  const { salassa, kuroro } = stage
  const enthusiasm = accent(t, [2.72, 3.19, 4.09, 4.64])
  const consider = accent(t, [4.34, 4.67, 5.26, 5.91])
  const pleased = smoothstep(t, 4.51, 5.83)
  const nod = accent(t, [5.1, 5.38, 5.46, 5.83])
  const inhale = accent(t, [4.3, 4.52, 4.58, 4.7])
  salassa.cast.rig.torso.rotation.x += 0.11 * enthusiasm - 0.096 * pleased
  salassa.cast.rig.torso.rotation.y += 0.26 * enthusiasm - 0.19 * consider
  salassa.cast.rig.head.rotation.x -= 0.22 * enthusiasm - 0.18 * nod
  salassa.cast.rig.head.rotation.z += 0.1 * consider - 0.105 * pleased
  salassa.cast.rig.arms[1].rotation.x -= 0.41 * enthusiasm - 0.16 * consider
  salassa.cast.rig.arms[1].rotation.z += 0.14 * enthusiasm
  salassa.cast.model.joints.elbows[1].rotation.x -= 0.48 * enthusiasm
  salassa.cast.rig.arms[0].rotation.x -= 0.21 * pleased
  salassa.cast.model.joints.elbows[0].rotation.x -= 0.84 * pleased
  softenInvitationNeck(salassa.cast)
  drawExpressionFace(
    salassa.face,
    {
      ...EXPRESSION_REST,
      eye: 0.86 + 0.22 * enthusiasm + 0.12 * consider - 0.17 * pleased,
      jaw: Math.max(voice[9] ?? 0, 0.12 * inhale),
      smile: 0.29 + 0.52 * enthusiasm - 0.21 * consider + 0.48 * pleased,
      cheekRaise: 0.2 * enthusiasm + 0.61 * pleased,
      brow: 0.3 * enthusiasm + 0.27 * consider,
      gaze: -0.2 * consider,
    },
    t + 220,
  )
  const warmth = accent(t, [2.65, 3.18, 5.67, 6.43])
  const assure = accent(t, [2.93, 3.25, 3.35, 3.72])
  kuroro.cast.rig.torso.rotation.z += 0.07 * warmth
  kuroro.cast.rig.head.rotation.x += 0.155 * assure
  kuroro.cast.rig.head.rotation.y -= 0.15 * warmth
  restKuroroHand(kuroro.cast)
  const mirror = accent(t, [3.95, 4.5, 5.83, 6.48])
  for (const { cast } of [kuroro, salassa]) {
    for (const [side, arm] of cast.rig.arms.entries()) {
      arm.rotation.x -= 1.16 * mirror
      arm.rotation.z += (side === 0 ? -0.33 : 0.33) * mirror
      cast.model.joints.elbows[side].rotation.x -= 0.55 * mirror
    }
  }
  softenInvitationNeck(kuroro.cast)
  drawExpressionFace(
    kuroro.face,
    {
      ...EXPRESSION_REST,
      jaw: voice[2] ?? 0,
      eye: 0.85 + 0.15 * warmth,
      gaze: -0.24 * warmth,
      smile: 0.24 + 0.47 * warmth,
      cheekRaise: 0.23 * warmth,
      brow: 0.21 * assure,
    },
    t + 220,
  )
}

export function orangeRehearsalCamera(camera: THREE.PerspectiveCamera, t: number) {
  camera.up.set(0, 1, 0)
  if (t < 2.78) {
    camera.position.set(0.07, 1.49, -1.94)
    camera.lookAt(0.58, 1.2, 0.12)
    return 41
  }
  if (t < 4.13) {
    const answer = smoothstep(t, 2.78, 4.13)
    camera.position.set(0.96 - 0.12 * answer, 1.35 - 0.028 * answer, 0.36 + 0.2 * answer)
    camera.lookAt(-0.65, 1.26, 0.24)
    return lerp(47, 49, answer)
  }
  const quiet = smoothstep(t, 4.13, 6.62)
  camera.position.set(-1.9 - 0.32 * quiet, 1.46 + 0.1 * quiet, -0.53 - 0.12 * quiet)
  camera.lookAt(-0.39, 1.15, -0.14)
  return lerp(49, 43, quiet)
}
