import * as THREE from 'three'
import { accent } from './openingInvitationMotion'
import { express, stillFeet } from './openingScreeningDay'
import { prepareLeadershipClearing } from './openingTroupeDecision'

type Voice = readonly (number | undefined)[]
const { smoothstep, lerp } = THREE.MathUtils

function leadershipCamera(camera: THREE.PerspectiveCamera, t: number) {
  if (t < 9.2) {
    const retreat = smoothstep(t, 0, 9.2)
    camera.position.set(2.27 + 0.48 * retreat, 1.52 + 0.26 * retreat, -3.96 - 0.88 * retreat)
    camera.lookAt(0.36, 1.07 - 0.09 * retreat, 0.65 + 0.16 * retreat)
    return 39
  }
  if (t < 19.65) {
    const drift = smoothstep(t, 9.2, 19.65)
    camera.position.set(-4.38 + 0.48 * drift, 1.58, -2.96 + 0.24 * drift)
    camera.lookAt(0.35, 1.12, 0.75)
    return 38
  }
  if (t < 31.7) {
    const drift = smoothstep(t, 19.65, 31.7)
    camera.position.set(4.09 - 0.75 * drift, 1.33, -2.92 - 0.18 * drift)
    camera.lookAt(-0.1, 1.05, -0.74 + 0.15 * drift)
    return 35
  }
  if (t < 43.16) {
    const drift = smoothstep(t, 31.7, 43.16)
    camera.position.set(-2.31 - 0.51 * drift, 1.51 + 0.19 * drift, 4.77)
    camera.lookAt(-0.02, 1.12, -0.77)
    return 36
  }
  const drift = smoothstep(t, 43.16, 50)
  camera.position.set(3.43 + 0.16 * drift, 2.45 + 0.22 * drift, -7.46 - 0.35 * drift)
  camera.lookAt(0.17, 1.13 + 0.22 * drift, 1.02)
  return 38
}

function buildLeadership() {
  const stage = prepareLeadershipClearing()
  const { kuroro, uvo, paku, sharl, machi } = stage.troupe
  const originalKuroro = kuroro.cast.model.root.rotation.y
  const restingHead = [kuroro, uvo, paku, sharl, machi].map(({ cast }) =>
    cast.rig.head.rotation.clone(),
  )

  function play(time: number, voice: Voice) {
    const t = time - 920
    stage.pose()
    const { cast: k } = kuroro
    const { cast: u } = uvo
    const question = smoothstep(t, 19.8, 24.9)
    const acceptance = smoothstep(t, 32.4, 37.2)
    const tension = accent(t, [4.1, 5.2, 14.1, 17.4])
    const turn = smoothstep(t, 17.8, 22.4)

    const facingUvo = Math.atan2(
      u.model.root.position.x - k.model.root.position.x,
      u.model.root.position.z - k.model.root.position.z,
    )
    k.model.root.rotation.y = lerp(originalKuroro, facingUvo, turn * 0.76)
    stillFeet(k, k.model.root.rotation.y)
    k.rig.head.rotation.x = restingHead[0].x + 0.19 * tension - 0.11 * question + 0.12 * acceptance
    k.rig.head.rotation.y = restingHead[0].y + 0.24 * question
    stage.fist.pose('fist', 0.55 - 0.34 * acceptance)
    express(kuroro, time, {
      jaw: voice[2] ?? 0,
      eye: 0.98 - 0.11 * tension,
      brow: -0.5 + 0.18 * question,
      frown: 0.43,
      gazeY: -0.22 - 0.17 * tension,
      mouthPress: 0.4 - 0.18 * question,
      tears: 0.36,
    })

    const call = accent(t, [28.2, 30, 37.42, 40.1])
    u.rig.head.rotation.x = restingHead[1].x + 0.12 * question - 0.15 * call
    u.rig.head.rotation.y = restingHead[1].y - 0.26 * question
    u.rig.torso.rotation.x += 0.07 * call
    u.rig.arms[1].rotation.x -= 0.27 * call
    u.model.joints.elbows[1].rotation.x -= 0.43 * call
    express(uvo, time, {
      jaw: voice[3] ?? 0,
      eye: 0.94,
      brow: -0.34 + 0.14 * acceptance,
      gazeY: -0.24 * question,
      mouthPress: 0.23,
      frown: 0.35 - 0.18 * acceptance,
      tears: 0.12,
    })

    for (const [i, child] of [paku, sharl, machi].entries()) {
      const regard = smoothstep(t, 30.3 + i * 0.83, 35.1 + i * 0.91)
      child.cast.rig.head.rotation.y = restingHead[i + 2].y + 0.23 * regard
      child.cast.rig.head.rotation.x = restingHead[i + 2].x - 0.09 * regard
      express(child, time, {
        eye: 0.91,
        brow: -0.42,
        gazeY: -0.26 + 0.2 * regard,
        mouthPress: 0.21,
        frown: 0.37 - 0.1 * regard,
        tears: i === 0 ? 0.5 : 0.12,
      })
    }
  }

  return {
    stage,
    camera: (camera: THREE.PerspectiveCamera, time: number) => leadershipCamera(camera, time - 920),
    play,
    scene: () => stage.scene,
    feed(renderer: THREE.WebGLRenderer, time: number) {
      renderer.toneMappingExposure = 0.78 + 0.09 * smoothstep(time, 957, 969)
    },
  }
}

export function prepareLeadership() {
  const { camera, play, scene, feed } = buildLeadership()
  return { camera, play, scene, feed }
}

export function prepareFoundingClearing() {
  const preceding = buildLeadership()
  const hold = () => preceding.play(970 - 1 / 24, [])
  hold()
  return { ...preceding.stage, hold }
}
