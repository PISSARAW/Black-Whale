import * as THREE from 'three'
import {
  addHumanHandRig,
  humanHandRig,
  smoothHumanHand,
} from '@black-whale/scene-kit/tour/humanHandRig'
import { settleOn } from '../../succession-opening/onirique/contact'
import { buildFounder, buildSupporting } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { foundersKuroro } from '../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { foundersMachi } from '../../../src/lib/scenery/meteor-city/cast/foundersMachi'
import { foundersUvo } from '../../../src/lib/scenery/meteor-city/cast/foundersUvo'
import { namedSupporting } from './cast/namedSupporting'
import { afterScreeningCamera, type AfterCast } from './openingAfterScreeningCamera'
import { accent, pacePaku } from './openingInvitationMotion'
import { addInvitationActor } from './openingInvitationStreet'
import { express, prepareCourtyard, reach, stillFeet } from './openingScreeningDay'

const { smoothstep } = THREE.MathUtils
type Actor = AfterCast['kuroro']
type Voice = readonly (number | undefined)[]
type Route = Parameters<typeof pacePaku>[2]['route']
type Key = Route['keys'][number]
const rush = [100, 101, 102, 103] as const

function walk(keys: readonly Key[], yaw: number | readonly [number, number], step = 0.41): Route {
  const start = keys[0][0]
  const end = keys.at(-1)![0]
  return {
    keys,
    heading: typeof yaw === 'number' ? [0, yaw] : yaw,
    rush,
    contacts: Array.from(
      { length: Math.ceil((end - start) / step) + 1 },
      (_, i) => start + i * step,
    ),
  }
}

function fromDoor({
  x,
  initial,
  final,
  delay,
  yaw,
}: {
  x: number
  initial: number
  final: number
  delay: number
  yaw: number
}) {
  return walk(
    [
      [0.11 + delay, x - 0.2, initial, 0.04, 0.82],
      [2.67 + delay, x - 0.05, (initial + final) * 0.54, 0.06, 0.94],
      [5.1 + delay, x, final, 0, 0],
    ],
    yaw,
  )
}
const firstWalk = fromDoor({ x: -1.93, initial: -4.13, final: 0.32, delay: 0, yaw: 1.26 })
const approach = walk(
  [
    [14.75, -1.93, 0.32, 0, 0],
    [15.62, -1.22, 0.39, 0.94, 0.08],
    [16.59, -0.3, 0.42, 0.93, -0.04],
    [17.42, 0.59, 0.38, 0, 0],
  ],
  [1.26, 1.42],
  0.39,
)
const arriveAtClasp = walk(
  [
    [43.47, 0.59, 0.38, 0, 0],
    [44.79, 0.91, 0.3, 0, 0],
  ],
  [1.42, 1.54],
  0.43,
)
const franklinWalk = fromDoor({ x: -1.29, initial: -4.72, final: 0.87, delay: 0.21, yaw: -0.76 })
const pakuWalk = fromDoor({ x: -2.58, initial: -4.32, final: 0.96, delay: 0.31, yaw: 1.04 })
const sheeraWalk = fromDoor({ x: -3.25, initial: -4.72, final: 0.87, delay: 0.47, yaw: 1.12 })
const salassaWalk = fromDoor({ x: -3.73, initial: -4.07, final: 1.14, delay: 0.25, yaw: 1.31 })
const salassaCutsIn = walk(
  [
    [15.17, -3.73, 1.14, 0, 0],
    [16.14, -2.57, 1.49, 1.38, 0],
    [17.25, -1.04, 1.23, 1.31, -0.33],
    [18.06, 0.24, 0.93, 0, 0],
  ],
  [1.31, -0.72],
  0.32,
)
const salassaStepsBack = walk(
  [
    [25.73, 0.24, 0.93, 0, 0],
    [26.71, 0.06, 1.21, 0, 0],
  ],
  [0.84, 1.29],
  0.41,
)

const gather = {
  paku: walk(
    [
      [47.03, -2.58, 0.96, 0, 0],
      [49.8, -1.52, 0.69, 0, 0],
    ],
    [1.04, 1.36],
    0.47,
  ),
  sheera: walk(
    [
      [47.39, -3.25, 0.87, 0, 0],
      [49.95, -2.28, 0.96, 0, 0],
    ],
    [1.12, 1.43],
    0.52,
  ),
  franklin: walk(
    [
      [47.25, -1.29, 0.87, 0, 0],
      [49.93, -0.34, -0.18, 0, 0],
    ],
    [-0.76, 1.05],
    0.51,
  ),
  salassa: walk(
    [
      [47.03, 0.06, 1.21, 0, 0],
      [49.72, 0.29, 0.96, 0, 0],
    ],
    [1.29, 1.45],
    0.64,
  ),
}

const talk = {
  franklin: [
    [0.83, 1.17, 2.94, 3.3],
    [10.83, 11.32, 12.89, 13.41],
    [40.29, 40.72, 41.98, 42.3],
  ],
  kuroro: [
    [3.06, 3.62, 6.08, 6.47],
    [13.13, 13.58, 15.92, 16.3],
    [29.05, 29.46, 31.31, 31.91],
  ],
  uvo: [
    [26.15, 26.65, 28.84, 29.28],
    [31.68, 32.06, 34.2, 34.65],
    [43.66, 44.2, 48.48, 49.18],
  ],
  salassa: [
    [17.27, 17.91, 21.24, 21.68],
    [22.47, 22.98, 25.28, 25.83],
  ],
  nobunaga: [[34.5, 34.92, 35.76, 36.03]],
  feitan: [[35.89, 36.33, 37.08, 37.34]],
  phinks: [[37.16, 37.63, 38.48, 38.73]],
  sharl: [[38.54, 39.08, 40.12, 40.45]],
  machi: [[42.04, 42.52, 43.25, 43.6]],
} satisfies Partial<Record<keyof AfterCast, number[][]>>

function speaking(who: keyof typeof talk, t: number) {
  return Math.max(...talk[who].map(([a, b, c, d]) => accent(t, [a, b, c, d])))
}

function stand(actor: Actor, { t, x, z, yaw }: { t: number; x: number; z: number; yaw: number }) {
  const { cast } = actor
  const { model } = cast
  model.root.position.set(x, 0, z)
  model.root.rotation.y = yaw
  model.animate(420 + t, 'idle')
  settleOn(model.root, model.joints.feet)
  stillFeet(cast, yaw)
}

function move(actor: Actor, t: number, route: Route) {
  pacePaku(actor.cast, t, { route, glance: 0, relaxedWalk: true })
}

function act(
  actor: Actor,
  t: number,
  cues: { jaw: number; energy: number; grin: number; strain?: number },
) {
  const { jaw, energy, grin, strain = 0 } = cues
  const { rig, model } = actor.cast
  rig.figure.rotation.x += 0.059 * energy + 0.052 * strain
  rig.head.rotation.x += 0.092 * strain - 0.075 * energy
  rig.head.rotation.z += 0.092 * energy * Math.sin(t * 2.37)
  rig.arms[0].rotation.x -= 0.73 * energy
  rig.arms[0].rotation.z -= 0.2 * energy
  model.joints.elbows[0].rotation.x -= 0.67 * energy
  express(actor, 180 + t, {
    jaw,
    smile: grin,
    eye: 0.93 + 0.14 * energy - 0.1 * strain,
    brow: 0.38 * energy + 0.35 * strain,
    cheekRaise: 0.45 * grin,
    frown: 0.19 * strain,
  })
}

function leftGroup(a: AfterCast, t: number, v: Voice) {
  move(a.kuroro, t, t > 43.47 ? arriveAtClasp : t > 14.75 ? approach : firstWalk)
  move(a.franklin, t, franklinWalk)
  move(a.paku, t, pakuWalk)
  move(a.sheera, t, sheeraWalk)
  move(a.salassa, t, t > 25.73 ? salassaStepsBack : t > 15.17 ? salassaCutsIn : salassaWalk)
  for (const id of ['paku', 'sheera', 'franklin', 'salassa'] as const) {
    if (t >= gather[id].keys[0][0]) move(a[id], t, gather[id])
  }
  const spot = accent(t, [6.25, 7.24, 8.24, 9.23])
  const defend = accent(t, [11.02, 11.6, 12.41, 13.49])
  const relief = smoothstep(t, 23.5, 26.19)
  a.kuroro.cast.rig.head.rotation.y += 0.68 * spot
  a.kuroro.cast.rig.torso.rotation.y += 0.23 * spot
  a.franklin.cast.rig.head.rotation.y += 0.68 * defend
  act(a.kuroro, t, {
    jaw: v[2] ?? 0,
    energy: speaking('kuroro', t) * 0.81,
    grin: 0.36 * (1 - smoothstep(t, 5.4, 7.1)) + 0.59 * relief,
    strain: (spot + defend) * 0.49,
  })
  act(a.franklin, t, {
    jaw: v[0] ?? 0,
    energy: speaking('franklin', t) * 0.72,
    grin: 0.34 + 0.28 * relief,
    strain: 0.5 * defend,
  })
  act(a.paku, t, { jaw: 0, energy: 0.26 * speaking('kuroro', t), grin: 0.41 + 0.27 * relief })
  act(a.sheera, t, { jaw: 0, energy: 0.2 * relief, grin: 0.37 + 0.21 * relief })
  const imitation = accent(t, [17.23, 17.86, 20.8, 21.93])
  const reveal = accent(t, [22.54, 23.06, 25.21, 25.97])
  a.salassa.cast.rig.head.rotation.x -= 0.16 * imitation
  a.salassa.cast.rig.torso.rotation.y += 0.45 * imitation
  if (t < 25.73) a.salassa.cast.model.root.rotation.y += 1.56 * smoothstep(t, 21.67, 22.62)
  act(a.salassa, t, {
    jaw: Math.max(v[9] ?? 0, v[17] ?? 0),
    energy: speaking('salassa', t) * 0.81,
    grin: 0.55 - 0.4 * imitation + 0.22 * reveal,
    strain: 0.71 * imitation,
  })
  reach(a.salassa.cast, {
    side: 1,
    weight: 0.93 * reveal,
    point: new THREE.Vector3(0.69, 1.14, 0.67),
  })
  if (reveal > 0.01) humanHandRig(a.salassa.cast.model.joints.hands[1])?.pose('point', reveal)
}

function rightGroup(a: AfterCast, t: number, v: Voice) {
  const parts = [
    { id: 'uvo', x: 1.69, z: 0.11, yaw: -1.25, voice: 3 },
    { id: 'nobunaga', x: 2.66, z: -0.51, yaw: -0.71, voice: 15 },
    { id: 'phinks', x: 3.28, z: -0.19, yaw: -0.94, voice: 4 },
    { id: 'feitan', x: 2.1, z: -0.99, yaw: -0.56, voice: 16 },
    { id: 'machi', x: 1.38, z: -1.1, yaw: -0.28, voice: 12 },
    { id: 'sharl', x: 2.71, z: -1.55, yaw: -0.63, voice: 1 },
  ] as const
  const relief = smoothstep(t, 22.3, 26.11)
  const surprise = accent(t, [18.09, 18.91, 21.77, 23.66])
  for (const { id, x, z, yaw, voice } of parts) {
    const actor = a[id]
    stand(actor, { t, x: id === 'uvo' ? x - 0.24 * smoothstep(t, 43.62, 44.8) : x, z, yaw })
    const energy = speaking(id, t)
    const { rig, model } = actor.cast
    const tension = id === 'uvo' ? 0.92 * (1 - relief) : 0.22 * (1 - relief)
    act(actor, t, {
      jaw: v[voice] ?? 0,
      energy: id === 'machi' ? 0.2 * energy : energy,
      grin: id === 'machi' ? 0.05 : 0.18 + 0.52 * relief,
      strain: tension,
    })
    rig.head.rotation.x -= surprise * (id === 'uvo' ? 0.21 : 0.08)
    rig.head.rotation.y += 0.31 * surprise
    if (id === 'uvo' && t < 26.14) {
      for (const side of [0, 1]) {
        const signed = side ? 1 : -1
        rig.arms[side].rotation.set(-0.74, 0, signed * 0.28)
        model.joints.elbows[side].rotation.set(-1.19, signed * 0.43, signed * -0.21)
        reach(actor.cast, {
          side,
          weight: 0.94 * (1 - relief),
          point: rig.torso.localToWorld(
            new THREE.Vector3(-signed * 0.138, 0.144 - 0.074 * side, 0.226),
          ),
        })
      }
    }
  }
}

function makeClasp(a: AfterCast) {
  const hand = (actor: Actor) => {
    const { model, profile } = actor.cast
    const grip = addHumanHandRig({ THREE, root: model.root, profile, side: 'right' })
    smoothHumanHand(THREE, model.joints.hands[1])
    return grip
  }
  return { kuroro: hand(a.kuroro), uvo: hand(a.uvo) }
}

function claspHands(a: AfterCast, hands: ReturnType<typeof makeClasp>, t: number) {
  const offer = smoothstep(t, 44.34, 45.64)
  const accept = smoothstep(t, 45.68, 46.72)
  const curl = smoothstep(t, 46.38, 46.88) * (1 - smoothstep(t, 48.33, 48.72))
  const release = 1 - smoothstep(t, 48.54, 49.25)
  const shake = accent(t, [46.72, 47.06, 47.63, 48.12])
  const clasp = new THREE.Vector3(
    1.135,
    1.1 + 0.017 * accept + 0.03 * shake * Math.sin((t - 46.72) * 9.5),
    0.304,
  )
  for (const [id, weight, direction] of [
    ['uvo', offer * release, -1],
    ['kuroro', accept * release, 1],
  ] as const) {
    if (weight <= 0) {
      hands[id].pose('relaxed')
      continue
    }
    const { cast } = a[id]
    cast.rig.torso.rotation.x += (id === 'uvo' ? 0.079 : 0.033) * weight
    const end = cast.model.joints.hands[1]
    const alongFingers = new THREE.Vector3(
      direction,
      -0.13 + 0.18 * (1 - accept),
      -0.08 * direction,
    ).normalize()
    const palmOut = new THREE.Vector3(0.08, 0.2 * direction, direction).normalize()
    const acrossPalm = alongFingers.clone().negate().cross(palmOut).normalize()
    palmOut.copy(acrossPalm).cross(alongFingers.clone().negate())
    const wrist = clasp
      .clone()
      .addScaledVector(alongFingers, id === 'uvo' ? -0.034 : -0.028)
      .addScaledVector(palmOut, -0.024)
    reach(cast, { side: 1, point: wrist, weight })
    const basis = new THREE.Matrix4().makeBasis(acrossPalm, alongFingers.negate(), palmOut)
    const worldPalm = new THREE.Quaternion().setFromRotationMatrix(basis)
    end.quaternion.slerp(
      end.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(worldPalm),
      weight,
    )
    hands[id].pose('fist', curl * 0.58)
    if (id === 'uvo') {
      cast.rig.arms[0].rotation.set(-0.13, 0, -0.17)
      cast.model.joints.elbows[0].rotation.set(-0.24, 0, 0)
    }
  }
}

function buildAfterCast(court: ReturnType<typeof prepareCourtyard>): AfterCast {
  const addBoy = (name: string) =>
    addInvitationActor(
      court.scene,
      buildFounder(
        [...foundersKuroro, ...foundersUvo, ...foundersMachi].find(({ id }) => name === id)!,
        'child',
      ),
    )
  const sheera = addInvitationActor(
    court.scene,
    buildSupporting(namedSupporting.find(({ id }) => id === 'sheila')!),
  )
  return {
    kuroro: court.kuroro,
    uvo: court.uvo,
    salassa: court.salassa,
    phinks: court.phinks,
    feitan: court.feitan,
    paku: addBoy('pakunoda'),
    sharl: addBoy('shalnark'),
    sheera,
    franklin: addBoy('franklin-bordeau'),
    nobunaga: addBoy('nobunaga-hazama'),
    machi: addBoy('machi-komacine'),
  }
}

export function prepareAfterScreening() {
  const court = prepareCourtyard()
  const actors = buildAfterCast(court)
  const hands = makeClasp(actors)
  addHumanHandRig({
    THREE,
    root: actors.salassa.cast.model.root,
    profile: actors.salassa.cast.profile,
    side: 'right',
  })
  court.tray.visible = false
  court.lisores.cast.model.root.visible = false
  court.visitors.forEach(({ actor }) => {
    actor.cast.model.root.visible = false
  })
  const extras = court.crowd.map(({ cast }, index) => {
    const side = index % 2 ? 1 : -1
    const x = side * (3.65 + 0.44 * (index % 4))
    const z = -4.68 - 0.53 * Math.floor(index / 2)
    return {
      cast,
      route: walk(
        [
          [0.3 + 0.24 * index, x, z, side * 0.15, 0.99],
          [6.38 + 0.29 * index, x + side * 2.76, z + 4.7, side * 0.45, 0.6],
        ],
        side * 0.87,
        0.37,
      ),
    }
  })
  return {
    camera: (camera: THREE.PerspectiveCamera, time: number) =>
      afterScreeningCamera(camera, actors, time - 420),
    scene: () => court.scene,
    play(time: number, voice: Voice) {
      const t = time - 420
      extras.forEach(({ cast, route }, index) => {
        cast.model.root.visible = t < 10.1 && index < 11
        if (cast.model.root.visible) pacePaku(cast, t, { route, glance: 0, relaxedWalk: true })
      })
      leftGroup(actors, t, voice)
      rightGroup(actors, t, voice)
      claspHands(actors, hands, t)
    },
  }
}
