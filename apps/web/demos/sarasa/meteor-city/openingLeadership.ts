import * as THREE from 'three'
import { accent } from './openingInvitationMotion'
import { express, stillFeet } from './openingScreeningDay'
import { prepareLeadershipClearing } from './openingTroupeDecision'

type Voice = readonly (number | undefined)[]
const { smoothstep, lerp } = THREE.MathUtils

function leadershipCamera(camera: THREE.PerspectiveCamera, t: number) {
  if (t < 9.2) {
    const retreat = smoothstep(t, 0, 9.2)
    camera.position.set(2.27 + .48 * retreat, 1.52 + .26 * retreat, -3.96 - .88 * retreat)
    camera.lookAt(.36, 1.07 - .09 * retreat, .65 + .16 * retreat)
    return 39
  }
  if (t < 19.65) {
    const drift = smoothstep(t, 9.2, 19.65)
    camera.position.set(-4.38 + .48 * drift, 1.58, -2.96 + .24 * drift)
    camera.lookAt(.35, 1.12, .75)
    return 38
  }
  if (t < 31.7) {
    const drift = smoothstep(t, 19.65, 31.7)
    camera.position.set(4.09 - .75 * drift, 1.33, -2.92 - .18 * drift)
    camera.lookAt(-.10, 1.05, -.74 + .15 * drift)
    return 35
  }
  if (t < 43.16) {
    const drift = smoothstep(t, 31.7, 43.16)
    camera.position.set(-2.31 - .51 * drift, 1.51 + .19 * drift, 4.77)
    camera.lookAt(-.02, 1.12, -.77)
    return 36
  }
  const drift = smoothstep(t, 43.16, 50)
  camera.position.set(3.43 + .16 * drift, 2.45 + .22 * drift, -7.46 - .35 * drift)
  camera.lookAt(.17, 1.13 + .22 * drift, 1.02)
  return 38
}

function buildLeadership() {
  const stage = prepareLeadershipClearing()
  const { kuroro, uvo, paku, sharl, machi } = stage.troupe
  const originalKuroro = kuroro.cast.model.root.rotation.y
  const restingHead = [kuroro, uvo, paku, sharl, machi].map(({ cast }) => cast.rig.head.rotation.clone())

  function play(time: number, voice: Voice) {
    const t = time - 920
    stage.pose()
    const { cast: k } = kuroro
    const { cast: u } = uvo
    const question = smoothstep(t, 19.8, 24.9)
    const acceptance = smoothstep(t, 32.4, 37.2)
    const tension = accent(t, [4.1, 5.2, 14.1, 17.4])
    const turn = smoothstep(t, 17.8, 22.4)

    const facingUvo = Math.atan2(u.model.root.position.x - k.model.root.position.x,
      u.model.root.position.z - k.model.root.position.z)
    k.model.root.rotation.y = lerp(originalKuroro, facingUvo, turn * .76)
    stillFeet(k, k.model.root.rotation.y)
    k.rig.head.rotation.x = restingHead[0].x + .19 * tension - .11 * question + .12 * acceptance
    k.rig.head.rotation.y = restingHead[0].y + .24 * question
    stage.fist.pose('fist', .55 - .34 * acceptance)
    express(kuroro, time, {
      jaw: voice[2] ?? 0, eye: .98 - .11 * tension, brow: -.50 + .18 * question,
      frown: .43, gazeY: -.22 - .17 * tension, mouthPress: .40 - .18 * question, tears: .36,
    })

    const call = accent(t, [28.2, 30, 37.42, 40.1])
    u.rig.head.rotation.x = restingHead[1].x + .12 * question - .15 * call
    u.rig.head.rotation.y = restingHead[1].y - .26 * question
    u.rig.torso.rotation.x += .07 * call
    u.rig.arms[1].rotation.x -= .27 * call
    u.model.joints.elbows[1].rotation.x -= .43 * call
    express(uvo, time, {
      jaw: voice[3] ?? 0, eye: .94, brow: -.34 + .14 * acceptance,
      gazeY: -.24 * question, mouthPress: .23, frown: .35 - .18 * acceptance, tears: .12,
    })

    for (const [i, child] of [paku, sharl, machi].entries()) {
      const regard = smoothstep(t, 30.3 + i * .83, 35.1 + i * .91)
      child.cast.rig.head.rotation.y = restingHead[i + 2].y + .23 * regard
      child.cast.rig.head.rotation.x = restingHead[i + 2].x - .09 * regard
      express(child, time, {
        eye: .91, brow: -.42, gazeY: -.26 + .20 * regard,
        mouthPress: .21, frown: .37 - .10 * regard, tears: i === 0 ? .50 : .12,
      })
    }
  }

  return {
    stage,
    camera: (camera: THREE.PerspectiveCamera, time: number) => leadershipCamera(camera, time - 920),
    play,
    scene: () => stage.scene,
    feed(renderer: THREE.WebGLRenderer, time: number) {
      renderer.toneMappingExposure = .78 + .09 * smoothstep(time, 957, 969)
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
