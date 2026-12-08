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
  ['paku', -2.04, 2.21],
  ['sheera', 2.38, 2.66],
  ['machi', 1.37, 2.07],
  ['phinks', -0.95, 2.35],
  ['feitan', -1.61, 1.05],
  ['franklin', 0.84, 3.02],
  ['nobunaga', 2.87, 3.19],
] as const satisfies readonly (readonly [Member, number, number])[]

const departure: Route = {
  keys: [
    [10.5, 2.38, 2.66, 0.35, 0.55],
    [13.1, 3.71, 4.05, 0, 0],
    [13.83, 3.71, 4.05, 0, 0],
    [17.9, 5.78, 7.53, 0, 0],
  ],
  contacts: [
    10.5, 11.07, 11.66, 12.22, 12.76, 13.12, 13.86, 14.44, 15.03, 15.59, 16.16, 16.74, 17.31, 17.9,
  ],
  heading: [0.62, 0.55],
  rush: [90, 91, 92, 93],
}

function accentSheera(t: number) {
  return smoothstep(t, 12.72, 13.16) * (1 - smoothstep(t, 13.5, 14.02))
}

function takePlaces({ troupe }: Stage) {
  return witnesses.map(([who, x, z], index) => {
    const { cast } = troupe[who]
    const from = cast.model.root.position.clone()
    const begin = 0.58 + index * 0.15
    const end = begin + 4.58
    const yaw = Math.atan2(0.45 - x, -0.31 - z)
    const route: Route = {
      keys: [
        [begin, from.x, from.z, 0, 0],
        [end, x, z, 0, 0],
      ],
      contacts: Array.from({ length: 10 }, (_, step) => begin + ((end - begin) * step) / 9),
      heading: [Math.PI, yaw],
      rush: [90, 91, 92, 93],
    }
    return { who, route, yaw }
  })
}

function frame(camera: THREE.PerspectiveCamera, stage: Stage, t: number) {
  if (t < 0.67) {
    camera.position.set(2.82, 1.22, -1.93)
    camera.lookAt(0.14, 1.16, -1.2)
    return 32
  }
  if (t < 10.36) {
    const slide = smoothstep(t, 0.67, 10.36)
    camera.position.set(3.43 - 0.68 * slide, 1.98, -5.82 + 0.35 * slide)
    camera.lookAt(0.28, 1.06, 1.23)
    return 39
  }
  if (t < 17.85) {
    const ease = smoothstep(t, 10.36, 17.85)
    const sheera = stage.troupe.sheera.cast.model.root.position
    camera.position.set(0.58 + 0.36 * ease, 1.95 + 0.11 * ease, -4.48 + 0.45 * ease)
    camera.lookAt(lerp(0.34, sheera.x, 0.27), 1.02, lerp(1.64, sheera.z, 0.22))
    return 40
  }
  if (t < 21.3 || (t >= 28.95 && t < 33.63)) {
    const slide = t < 21.3 ? 0 : smoothstep(t, 28.95, 34.66)
    camera.position.set(2.56 - slide * 0.32, 1.43, -4.04 - 0.09 * slide)
    camera.lookAt(0.01, 1.14, -0.08)
    return 36
  }
  if (t < 28.95) {
    const drift = smoothstep(t, 21.3, 28.95)
    camera.position.set(0.66 + 0.45 * drift, 0.41 + 0.17 * drift, 4.8)
    camera.lookAt(3.27, 1.17 + 0.65 * drift, -0.43)
    return 41
  }
  if (t < 35.17) {
    camera.position.set(2.94, 1.52, -0.8)
    camera.lookAt(-0.62, 1.34, -1.6)
    return 36
  }
  const drift = smoothstep(t, 35.17, 50)
  camera.position.set(2.01 + 0.26 * drift, 1.28 + 0.24 * drift, -2.48 - 1.48 * drift)
  camera.lookAt(0.36, 1.3 - 0.23 * drift, -0.29 + 0.94 * drift)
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
    who,
    yaw: troupe[who].cast.model.root.rotation.y,
  }))

  function play(time: number, voice: Voice) {
    const t = time - 870
    const cemetery = t >= 21.3 && t < 28.95
    stage.graves.visible = stage.tree.visible = stage.mound.visible = cemetery
    sky.copy(cemetery ? woodsLight : grey).lerp(blue, 0.4 * smoothstep(t, 0, 15))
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
        : lerp(Math.PI, yaw, smoothstep(t, 2.8 + i * 0.12, route.keys[1][0]))
      if (t > route.keys[1][0] && !leaving) stillFeet(cast, model.root.rotation.y)
      rig.head.rotation.x += 0.048 + 0.1 * weight + 0.14 * turnAway
      rig.head.rotation.z += 0.068 * Math.sin(i * 2.4) * weight
      if (leaving) rig.head.rotation.y -= 0.35 * accentSheera(t)
      model.root.visible = !cemetery && (who !== 'sheera' || t < 18.1)
      express(actor, time, {
        eye: 0.85 + 0.14 * weight,
        brow: -0.29 - 0.25 * weight,
        gazeY: -0.19 - 0.36 * turnAway,
        frown: 0.37 + 0.16 * turnAway,
        tears: who === 'paku' ? 0.56 : 0.14,
      })
    }

    for (const [index, { who, yaw }] of leads.entries()) {
      const actor = troupe[who]
      const { cast } = actor
      const { model, rig } = cast
      const opening = (smoothstep(t, 0.4, 3) - smoothstep(t, 7.7, 9.6)) * Number(who === 'sharl')
      const target = [-3.71, 0.44, -2.72][index]
      model.root.rotation.y = lerp(yaw, target, smoothstep(t, 0.67, 4.2))
      model.animate(time, 'idle', {
        motion() {
          rig.head.rotation.x += index === 0 ? 0.19 * weight - 0.14 * resolve : 0.05 + 0.1 * weight
          rig.head.rotation.y += index === 0 ? -0.3 * (1 - listen) : 0.18 * listen
          rig.head.rotation.z += (index === 0 ? -0.11 : 0.04) * weight
          rig.torso.rotation.x += index === 0 ? 0.062 * weight : 0
          rig.arms[0].rotation.z -= 0.34 * opening
          rig.arms[1].rotation.z += 0.37 * opening
          model.joints.elbows[1].rotation.x -= 0.44 * opening
        },
      })
      settleOn(model.root, model.joints.feet)
      stillFeet(cast, model.root.rotation.y)
      model.root.visible = !cemetery
      express(actor, time, {
        jaw: voice[[2, 3, 1][index]] ?? 0,
        eye: 0.87 + 0.15 * weight,
        brow: -0.33 - 0.17 * weight,
        frown: 0.29 + 0.27 * weight,
        gazeY: -0.12 - 0.27 * weight + 0.25 * resolve,
        mouthPress: 0.22 + 0.26 * weight,
        tears: index === 0 ? 0.2 + 0.25 * weight : 0.16,
      })
    }
    stage.fist.pose('fist', 0.55 * resolve)
  }

  return {
    stage,
    camera: (camera: THREE.PerspectiveCamera, time: number) => frame(camera, stage, time - 870),
    play,
    scene: () => scene,
    feed(renderer: THREE.WebGLRenderer, time: number) {
      const t = time - 870
      renderer.toneMappingExposure =
        t >= 21.3 && t < 28.95 ? 1.03 : 0.91 - 0.13 * smoothstep(t, 10.36, 20.0)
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
