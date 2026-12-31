import * as THREE from 'three'
import { addHumanHandRig, smoothHumanHand } from '@black-whale/scene-kit/tour/humanHandRig'
import { addInvitationActor } from './openingInvitationStreet'
import { accent } from './openingInvitationMotion'
import { prepareLiveDub } from './openingLiveDub'
import { playStageMicrophone } from './openingLiveMicrophone'
import { express, reach } from './openingScreeningDay'

const { lerp, smoothstep } = THREE.MathUtils
const handUp = 13.42
const silenceWide = 14.66
const announce = 16.08
type Voice = readonly (number | undefined)[]
type Scene = ReturnType<typeof prepareLiveDub>

function missionCamera(camera: THREE.PerspectiveCamera, t: number) {
  if (t < 3.13) {
    const sweep = smoothstep(t, 0.1, 3.13)
    camera.position.set(1.63 + 0.64 * sweep, 1.53 + 0.16 * sweep, -7.76 + 0.26 * sweep)
    camera.lookAt(1.8 + 0.24 * sweep, 1.14, -5.08)
    return 40
  }
  if (t < 6.0) {
    const drift = smoothstep(t, 3.13, 6)
    camera.position.set(-3.74 + 0.31 * drift, 2.26, -7.82 - 0.22 * drift)
    camera.lookAt(-3.15, 2.25, -9.79)
    return 42
  }
  if (t < 9.17) {
    const track = smoothstep(t, 6, 9.17)
    camera.position.set(-2.39 - 0.22 * track, 2.28, -7.97 - 0.28 * track)
    camera.lookAt(-3.17, 2.27, -9.78)
    return 40
  }
  if (t < 10.02) {
    camera.position.set(-1.82, 6.98, 11.74)
    camera.lookAt(-2.04, 6.87, 13.31)
    return 31
  }
  if (t < 13.46) {
    const sweep = smoothstep(t, 10.02, 13.46)
    camera.position.set(2.74 - 0.88 * sweep, 1.67 + 0.22 * sweep, -7.68)
    camera.lookAt(2.03 + 0.12 * sweep, 1.24 + 0.21 * sweep, -4.74)
    return 43
  }
  if (t < silenceWide) {
    camera.position.set(-3.53, 2.45, -7.97)
    camera.lookAt(-3.29, 2.37, -9.78)
    return 42
  }
  if (t < announce) {
    camera.position.set(0.06, 4.77, 9.4)
    camera.lookAt(-0.9, 2.98, -12.48)
    return 34
  }
  const push = smoothstep(t, announce, 19.89)
  camera.position.set(-3.58 + 0.09 * push, 2.35 + 0.06 * push, -8.13 - 0.12 * push)
  camera.lookAt(-3.3 + 0.032 * push, 2.47, -9.77)
  return 34.8 - 3.2 * push
}

function playAudience(stage: Scene, t: number) {
  stage.hall.seats.forEach(({ phase, cast }) => {
    const { rig, model } = cast
    const delay = 0.19 * Math.sin(phase * 2.15)
    const cheer = accent(t + delay, [0.11, 0.57, 1.28, 2.94])
    const ripple = accent(t + delay, [9.44, 10.17, 13.14, 15.32])
    const aside = Math.sin(phase * 3.14 + t * 1.37)
    const direction = phase % 1.2 < 0.6 ? 1 : -1
    const hand = direction > 0 ? 1 : 0
    rig.head.rotation.y += aside * (0.25 * cheer + 0.54 * ripple)
    rig.head.rotation.x += -0.12 * cheer - 0.16 * ripple
    rig.figure.rotation.x += 0.07 * cheer + ripple * 0.14 * Math.sin(phase * 1.17)
    rig.arms[hand].rotation.x -=
      (cheer * 1.61 + ripple * 0.65) * Math.max(0.23, Math.sin(phase * 1.74))
    rig.arms[hand].rotation.z += direction * 0.27 * cheer
    model.joints.elbows[hand].rotation.x -= 0.46 * (cheer + ripple)
  })
  const { uvo } = stage.cast
  const recognition = accent(t, [9.09, 9.55, 9.87, 10.33])
  uvo.cast.rig.torso.rotation.x -= 0.12 * recognition
  uvo.cast.rig.head.rotation.x -= 0.17 * recognition
  uvo.cast.rig.head.rotation.y += 0.26 * recognition
  express(uvo, 100 + t, {
    eye: 0.89 + 0.42 * recognition,
    brow: 0.63 * recognition,
    jaw: 0.18 * recognition,
    smile: 0.04,
  })
}

function signalPose(t: number, stage: Scene, hand: ReturnType<typeof addHumanHandRig>) {
  const { cast } = stage.cast.stageKuroro
  const { model } = cast
  const wrist = model.joints.hands[0]
  const raise = smoothstep(t, handUp, 14.29)
  const three = smoothstep(t, 15.93, 16.24)
  const ponder = accent(t, [5.66, 6.03, 6.91, 7.72])
  const open = smoothstep(t, 2.85, 3.71) * (1 - smoothstep(t, 5.29, 6.05))
  const gather = accent(t, [7.28, 7.76, 8.86, 9.36])
  cast.rig.arms[0].rotation.set(
    -0.35 - 0.58 * open - 0.32 * gather,
    0.14 * open,
    -0.22 - 0.28 * open,
  )
  model.joints.elbows[0].rotation.x = -0.39 - 0.65 * open - 0.58 * gather
  const hair = cast.rig.head.localToWorld(new THREE.Vector3(-0.14, 0.12, 0.09))
  reach(cast, { side: 0, point: hair, weight: ponder })
  const up = new THREE.Vector3(-3.59 - 0.053 * three, 2.65 + 0.108 * three, -9.68 + 0.034 * three)
  reach(cast, { side: 0, point: up, weight: raise })
  const palm = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.15, -0.2, Math.PI - 0.12))
  wrist.quaternion.slerp(
    wrist.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(palm),
    raise,
  )
  hand.pose('relaxed')
  hand.fingers.forEach((finger, index) => {
    const pinky = index === 3 ? three : 0
    finger.proximal.rotation.x = lerp(finger.proximal.rotation.x, -0.013 - 1.45 * pinky, raise)
    finger.middle.rotation.x = lerp(finger.middle.rotation.x, -0.018 - 1.2 * pinky, raise)
    finger.distal.rotation.x = lerp(finger.distal.rotation.x, -0.015 - 0.83 * pinky, raise)
    finger.proximal.rotation.z = (index - 1) * 0.27 * raise * (1 - pinky) - 0.38 * pinky
  })
  hand.thumb.proximal.rotation.z = lerp(0.72, 1.08, three)
  hand.thumb.proximal.rotation.x = lerp(-0.12, -1.08, three)
  hand.thumb.middle.rotation.x = lerp(-0.1, -0.84, three)
  hand.thumb.distal.rotation.x = lerp(-0.06, -0.46, three)
}

function actAtMicrophone(stage: Scene, t: number, voice: Voice) {
  const { stageKuroro } = stage.cast
  const { rig } = stageKuroro.cast
  const yellow = accent(t, [2.98, 3.38, 5.36, 6.02])
  const blue = accent(t, [5.7, 6.16, 8.65, 9.34])
  const command = smoothstep(t, 15.93, 16.34)
  const listen = accent(t, [13.52, 14.18, 15.56, 16.07])
  rig.torso.rotation.y += 0.18 * yellow - 0.37 * blue + 0.14 * command
  rig.torso.rotation.x += -0.1 * command + 0.12 * blue
  rig.head.rotation.x += 0.19 * blue - 0.14 * yellow + 0.12 * listen - 0.18 * command
  rig.head.rotation.y += 0.43 * yellow - 0.31 * blue
  rig.head.rotation.z += 0.11 * yellow - 0.12 * blue
  express(stageKuroro, 100 + t, {
    jaw: Math.max(voice[13] ?? 0, voice[14] ?? 0, voice[2] ?? 0, 0.13 * command),
    eye: 0.91 - 0.21 * blue + 0.37 * command,
    brow: 0.22 + 0.38 * yellow + 0.31 * command,
    smile: 0.17 + 0.53 * yellow - 0.17 * blue + 0.7 * command,
    cheekRaise: 0.45 * command,
  })
}

export function prepareMissionResumption() {
  const stage = prepareLiveDub()
  const actor = stage.cast.stageKuroro.cast
  const hand = addHumanHandRig({
    THREE,
    root: actor.model.root,
    profile: actor.profile,
    side: 'left',
  })
  smoothHumanHand(THREE, actor.model.joints.hands[0])
  const nearest = stage.hall.seats
    .filter(({ x, level }) => level < 0.26 && (x === 1.6 || x === 2.3))
    .map(({ cast }) => addInvitationActor(stage.hall.room, cast))
  return {
    stage,
    camera: (camera: THREE.PerspectiveCamera, time: number) => missionCamera(camera, time - 360),
    scene: stage.scene,
    play(time: number, voice: Voice) {
      const t = time - 360
      stage.play(360 - 1 / 24, [])
      playAudience(stage, t)
      nearest.forEach((viewer, index) => {
        const response = accent(t, [0.14, 0.38, 2.15, 3.06]) + accent(t, [9.92, 10.5, 12.6, 13.58])
        express(viewer, 100 + t, {
          eye: 0.93 + 0.25 * response,
          brow: 0.42 * response,
          smile: 0.16 + 0.53 * response,
          jaw: voice[10 + index] ?? 0,
        })
      })
      actAtMicrophone(stage, t, voice)
      signalPose(t, stage, hand)
      playStageMicrophone(stage.stageMic, actor, 20)
    },
  }
}
