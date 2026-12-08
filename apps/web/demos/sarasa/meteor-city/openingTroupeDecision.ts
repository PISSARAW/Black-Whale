import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { pacePaku } from './openingInvitationMotion'
import { express, stillFeet } from './openingScreeningDay'
import { prepareThreeYearsContinuation } from './openingThreeYears'

type Voice = readonly (number | undefined)[]
type Stage = ReturnType<typeof prepareThreeYearsContinuation>
type Member = keyof Stage['troupe']
type Route = Parameters<typeof pacePaku>[2]['route']
const { lerp, smoothstep } = THREE.MathUtils

const witnesses = [
  ['paku', -2.04, 2.21], ['sheera', 2.38, 2.66], ['machi', 1.37, 2.07],
  ['phinks', -.95, 2.35], ['feitan', -1.61, 1.05], ['franklin', .84, 3.02],
  ['nobunaga', 2.87, 3.19],
] as const satisfies readonly (readonly [Member, number, number])[]

const departure: Route = {
  keys: [[10.5, 2.38, 2.66, .35, .55], [13.1, 3.71, 4.05, 0, 0],
    [13.83, 3.71, 4.05, 0, 0], [17.9, 5.78, 7.53, 0, 0]],
  contacts: [10.5, 11.07, 11.66, 12.22, 12.76, 13.12, 13.86, 14.44, 15.03, 15.59, 16.16, 16.74, 17.31, 17.9],
  heading: [.62, .55], rush: [90, 91, 92, 93],
}

function accentSheera(t: number) {
  return smoothstep(t, 12.72, 13.16) * (1 - smoothstep(t, 13.50, 14.02))
}

function takePlaces({ troupe }: Stage) {
  return witnesses.map(([who, x, z], index) => {
    const { cast } = troupe[who]
    const from = cast.model.root.position.clone()
    const begin = .58 + index * .15
    const end = begin + 4.58
    const yaw = Math.atan2(.45 - x, -.31 - z)
    const route: Route = {
      keys: [[begin, from.x, from.z, 0, 0], [end, x, z, 0, 0]],
      contacts: Array.from({ length: 10 }, (_, step) => begin + (end - begin) * step / 9),
      heading: [Math.PI, yaw], rush: [90, 91, 92, 93],
    }
    return { who, route, yaw }
  })
}

function frame(camera: THREE.PerspectiveCamera, stage: Stage, t: number) {
  if (t < .67) {
    camera.position.set(2.82, 1.22, -1.93)
    camera.lookAt(.14, 1.16, -1.20)
    return 32
  }
  if (t < 10.36) {
    const slide = smoothstep(t, .67, 10.36)
    camera.position.set(3.43 - .68 * slide, 1.98, -5.82 + .35 * slide)
    camera.lookAt(.28, 1.06, 1.23)
    return 39
  }
  if (t < 17.85) {
    const ease = smoothstep(t, 10.36, 17.85)
    const sheera = stage.troupe.sheera.cast.model.root.position
    camera.position.set(.58 + .36 * ease, 1.95 + .11 * ease, -4.48 + .45 * ease)
    camera.lookAt(lerp(.34, sheera.x, .27), 1.02, lerp(1.64, sheera.z, .22))
    return 40
  }
  if (t < 21.3 || (t >= 28.95 && t < 33.63)) {
    const slide = t < 21.3 ? 0 : smoothstep(t, 28.95, 34.66)
    camera.position.set(2.56 - slide * .32, 1.43, -4.04 - .09 * slide)
    camera.lookAt(.01, 1.14, -.08)
    return 36
  }
  if (t < 28.95) {
    const drift = smoothstep(t, 21.3, 28.95)
    camera.position.set(.66 + .45 * drift, .41 + .17 * drift, 4.80)
    camera.lookAt(3.27, 1.17 + .65 * drift, -.43)
    return 41
  }
  if (t < 35.17) {
    camera.position.set(2.94, 1.52, -.80)
    camera.lookAt(-.62, 1.34, -1.60)
    return 36
  }
  const drift = smoothstep(t, 35.17, 50)
  camera.position.set(2.01 + .26 * drift, 1.28 + .24 * drift, -2.48 - 1.48 * drift)
  camera.lookAt(.36, 1.30 - .23 * drift, -.29 + .94 * drift)
  return 39
}

function buildTroupeDecision() {
  const stage = prepareThreeYearsContinuation()
  const { troupe, scene } = stage
  const places = takePlaces(stage)
  const blue = new THREE.Color(0x606d70)
  const grey = new THREE.Color(0x69716d)
  const sky = scene.background as THREE.Color
  const woodsLight = new THREE.Color(0x9ca7a1)
  const leads = (['kuroro', 'uvo', 'sharl'] as const).map((who) => ({
    who, yaw: troupe[who].cast.model.root.rotation.y,
  }))

  function play(time: number, voice: Voice) {
    const t = time - 870
    const cemetery = t >= 21.3 && t < 28.95
    stage.graves.visible = stage.tree.visible = stage.mound.visible = cemetery
    sky.copy(cemetery ? woodsLight : grey).lerp(blue, .40 * smoothstep(t, 0, 15))
    const listen = smoothstep(t, 18, 19.3)
    const weight = smoothstep(t, 29.0, 34.8)
    const resolve = smoothstep(t, 39.5, 47)
    for (const [i, { who, route, yaw }] of places.entries()) {
      const actor = troupe[who]
      const { cast } = actor
      const { model, rig } = cast
      const leaving = who === 'sheera' && t >= 10.2
      pacePaku(cast, t, { route: leaving ? departure : route, glance: 0, relaxedWalk: true })
      const turnAway = leaving ? smoothstep(t, 10.2, 11.2) : 0
      model.root.rotation.y = leaving
        ? lerp(yaw, model.root.rotation.y, turnAway)
        : lerp(Math.PI, yaw, smoothstep(t, 2.8 + i * .12, route.keys[1][0]))
      if (t > route.keys[1][0] && !leaving) stillFeet(cast, model.root.rotation.y)
      rig.head.rotation.x += .048 + .10 * weight + .14 * turnAway
      rig.head.rotation.z += .068 * Math.sin(i * 2.4) * weight
      if (leaving) rig.head.rotation.y -= .35 * accentSheera(t)
      model.root.visible = !cemetery && (who !== 'sheera' || t < 18.1)
      express(actor, time, {
        eye: .85 + .14 * weight, brow: -.29 - .25 * weight,
        gazeY: -.19 - .36 * turnAway, frown: .37 + .16 * turnAway,
        tears: who === 'paku' ? .56 : .14,
      })
    }

    for (const [index, { who, yaw }] of leads.entries()) {
      const actor = troupe[who]
      const { cast } = actor
      const { model, rig } = cast
      const opening = (smoothstep(t, .4, 3) - smoothstep(t, 7.7, 9.6)) * Number(who === 'sharl')
      const target = [-3.71, .44, -2.72][index]
      model.root.rotation.y = lerp(yaw, target, smoothstep(t, .67, 4.2))
      model.animate(time, 'idle', {
        motion() {
          rig.head.rotation.x += index === 0 ? .19 * weight - .14 * resolve : .05 + .10 * weight
          rig.head.rotation.y += index === 0 ? -.30 * (1 - listen) : .18 * listen
          rig.head.rotation.z += (index === 0 ? -.11 : .04) * weight
          rig.torso.rotation.x += index === 0 ? .062 * weight : 0
          rig.arms[0].rotation.z -= .34 * opening
          rig.arms[1].rotation.z += .37 * opening
          model.joints.elbows[1].rotation.x -= .44 * opening
        },
      })
      settleOn(model.root, model.joints.feet)
      stillFeet(cast, model.root.rotation.y)
      model.root.visible = !cemetery
      express(actor, time, {
        jaw: voice[[2, 3, 1][index]] ?? 0,
        eye: .87 + .15 * weight, brow: -.33 - .17 * weight,
        frown: .29 + .27 * weight, gazeY: -.12 - .27 * weight + .25 * resolve,
        mouthPress: .22 + .26 * weight, tears: index === 0 ? .20 + .25 * weight : .16,
      })
    }
    stage.fist.pose('fist', .55 * resolve)
  }

  return {
    stage,
    camera: (camera: THREE.PerspectiveCamera, time: number) => frame(camera, stage, time - 870),
    play,
    scene: () => scene,
    feed(renderer: THREE.WebGLRenderer, time: number) {
      const t = time - 870
      renderer.toneMappingExposure = t >= 21.3 && t < 28.95 ? 1.03 : .91 - .13 * smoothstep(t, 10.36, 20.0)
    },
  }
}

export function prepareTroupeDecision() {
  const { camera, play, scene, feed } = buildTroupeDecision()
  return { camera, play, scene, feed }
}

export function prepareLeadershipClearing() {
  const preceding = buildTroupeDecision()
  const end = 920 - 1 / 24
  preceding.play(end, [])
  return { ...preceding.stage, pose: () => preceding.play(end, []) }
}
