import * as THREE from 'three'
import { addHumanHandRig, humanHandRig, smoothHumanHand } from '../../../src/lib/tour/humanHandRig'
import { settleOn } from '../../succession-opening/onirique/contact'
import { buildFounder, buildSupporting } from './cast/castModel'
import { foundersKuroro } from './cast/foundersKuroro'
import { foundersMachi } from './cast/foundersMachi'
import { foundersUvo } from './cast/foundersUvo'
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

function walk(keys: readonly Key[], yaw: number | readonly [number, number], step = .41): Route {
  const start = keys[0][0]
  const end = keys.at(-1)![0]
  return { keys, heading: typeof yaw === 'number' ? [0, yaw] : yaw, rush,
    contacts: Array.from({ length: Math.ceil((end - start) / step) + 1 }, (_, i) => start + i * step) }
}

function fromDoor({ x, initial, final, delay, yaw }: { x: number; initial: number; final: number; delay: number; yaw: number }) {
  return walk([
    [.11 + delay, x - .20, initial, .04, .82],
    [2.67 + delay, x - .05, (initial + final) * .54, .06, .94],
    [5.1 + delay, x, final, 0, 0],
  ], yaw)
}
const firstWalk = fromDoor({ x: -1.93, initial: -4.13, final: .32, delay: 0, yaw: 1.26 })
const approach = walk([
  [14.75, -1.93, .32, 0, 0], [15.62, -1.22, .39, .94, .08],
  [16.59, -.30, .42, .93, -.04], [17.42, .59, .38, 0, 0],
], [1.26, 1.42], .39)
const arriveAtClasp = walk([
  [43.47, .59, .38, 0, 0], [44.79, .91, .30, 0, 0],
], [1.42, 1.54], .43)
const franklinWalk = fromDoor({ x: -1.29, initial: -4.72, final: .87, delay: .21, yaw: -.76 })
const pakuWalk = fromDoor({ x: -2.58, initial: -4.32, final: .96, delay: .31, yaw: 1.04 })
const sheeraWalk = fromDoor({ x: -3.25, initial: -4.72, final: .87, delay: .47, yaw: 1.12 })
const salassaWalk = fromDoor({ x: -3.73, initial: -4.07, final: 1.14, delay: .25, yaw: 1.31 })
const salassaCutsIn = walk([
  [15.17, -3.73, 1.14, 0, 0], [16.14, -2.57, 1.49, 1.38, 0],
  [17.25, -1.04, 1.23, 1.31, -.33], [18.06, .24, .93, 0, 0],
], [1.31, -.72], .32)
const salassaStepsBack = walk([
  [25.73, .24, .93, 0, 0], [26.71, .06, 1.21, 0, 0],
], [.84, 1.29], .41)

const gather = {
  paku: walk([[47.03, -2.58, .96, 0, 0], [49.8, -1.52, .69, 0, 0]], [1.04, 1.36], .47),
  sheera: walk([[47.39, -3.25, .87, 0, 0], [49.95, -2.28, .96, 0, 0]], [1.12, 1.43], .52),
  franklin: walk([[47.25, -1.29, .87, 0, 0], [49.93, -.34, -.18, 0, 0]], [-.76, 1.05], .51),
  salassa: walk([[47.03, .06, 1.21, 0, 0], [49.72, .29, .96, 0, 0]], [1.29, 1.45], .64),
}

const talk = {
  franklin: [[.83, 1.17, 2.94, 3.30], [10.83, 11.32, 12.89, 13.41], [40.29, 40.72, 41.98, 42.30]],
  kuroro: [[3.06, 3.62, 6.08, 6.47], [13.13, 13.58, 15.92, 16.30], [29.05, 29.46, 31.31, 31.91]],
  uvo: [[26.15, 26.65, 28.84, 29.28], [31.68, 32.06, 34.20, 34.65], [43.66, 44.20, 48.48, 49.18]],
  salassa: [[17.27, 17.91, 21.24, 21.68], [22.47, 22.98, 25.28, 25.83]],
  nobunaga: [[34.5, 34.92, 35.76, 36.03]],
  feitan: [[35.89, 36.33, 37.08, 37.34]],
  phinks: [[37.16, 37.63, 38.48, 38.73]],
  sharl: [[38.54, 39.08, 40.12, 40.45]],
  machi: [[42.04, 42.52, 43.25, 43.60]],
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

function act(actor: Actor, t: number, cues: { jaw: number; energy: number; grin: number; strain?: number }) {
  const { jaw, energy, grin, strain = 0 } = cues
  const { rig, model } = actor.cast
  rig.figure.rotation.x += .059 * energy + .052 * strain
  rig.head.rotation.x += .092 * strain - .075 * energy
  rig.head.rotation.z += .092 * energy * Math.sin(t * 2.37)
  rig.arms[0].rotation.x -= .73 * energy
  rig.arms[0].rotation.z -= .20 * energy
  model.joints.elbows[0].rotation.x -= .67 * energy
  express(actor, 180 + t, { jaw, smile: grin, eye: .93 + .14 * energy - .10 * strain,
    brow: .38 * energy + .35 * strain, cheekRaise: .45 * grin, frown: .19 * strain })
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
  const defend = accent(t, [11.02, 11.60, 12.41, 13.49])
  const relief = smoothstep(t, 23.5, 26.19)
  a.kuroro.cast.rig.head.rotation.y += .68 * spot
  a.kuroro.cast.rig.torso.rotation.y += .23 * spot
  a.franklin.cast.rig.head.rotation.y += .68 * defend
  act(a.kuroro, t, { jaw: v[2] ?? 0, energy: speaking('kuroro', t) * .81,
    grin: .36 * (1 - smoothstep(t, 5.4, 7.1)) + .59 * relief, strain: (spot + defend) * .49 })
  act(a.franklin, t, { jaw: v[0] ?? 0, energy: speaking('franklin', t) * .72,
    grin: .34 + .28 * relief, strain: .5 * defend })
  act(a.paku, t, { jaw: 0, energy: .26 * speaking('kuroro', t), grin: .41 + .27 * relief })
  act(a.sheera, t, { jaw: 0, energy: .20 * relief, grin: .37 + .21 * relief })
  const imitation = accent(t, [17.23, 17.86, 20.80, 21.93])
  const reveal = accent(t, [22.54, 23.06, 25.21, 25.97])
  a.salassa.cast.rig.head.rotation.x -= .16 * imitation
  a.salassa.cast.rig.torso.rotation.y += .45 * imitation
  if (t < 25.73) a.salassa.cast.model.root.rotation.y += 1.56 * smoothstep(t, 21.67, 22.62)
  act(a.salassa, t, { jaw: Math.max(v[9] ?? 0, v[17] ?? 0), energy: speaking('salassa', t) * .81,
    grin: .55 - .40 * imitation + .22 * reveal, strain: .71 * imitation })
  reach(a.salassa.cast, { side: 1, weight: .93 * reveal,
    point: new THREE.Vector3(.69, 1.14, .67) })
  if (reveal > .01) humanHandRig(a.salassa.cast.model.joints.hands[1])?.pose('point', reveal)
}

function rightGroup(a: AfterCast, t: number, v: Voice) {
  const parts = [
    { id: 'uvo', x: 1.69, z: .11, yaw: -1.25, voice: 3 },
    { id: 'nobunaga', x: 2.66, z: -.51, yaw: -.71, voice: 15 },
    { id: 'phinks', x: 3.28, z: -.19, yaw: -.94, voice: 4 },
    { id: 'feitan', x: 2.10, z: -.99, yaw: -.56, voice: 16 },
    { id: 'machi', x: 1.38, z: -1.10, yaw: -.28, voice: 12 },
    { id: 'sharl', x: 2.71, z: -1.55, yaw: -.63, voice: 1 },
  ] as const
  const relief = smoothstep(t, 22.30, 26.11)
  const surprise = accent(t, [18.09, 18.91, 21.77, 23.66])
  for (const { id, x, z, yaw, voice } of parts) {
    const actor = a[id]
    stand(actor, { t, x: id === 'uvo' ? x - .24 * smoothstep(t, 43.62, 44.80) : x, z, yaw })
    const energy = speaking(id, t)
    const { rig, model } = actor.cast
    const tension = id === 'uvo' ? .92 * (1 - relief) : .22 * (1 - relief)
    act(actor, t, { jaw: v[voice] ?? 0, energy: id === 'machi' ? .20 * energy : energy, grin: id === 'machi' ? .05 : .18 + .52 * relief, strain: tension })
    rig.head.rotation.x -= surprise * (id === 'uvo' ? .21 : .08)
    rig.head.rotation.y += .31 * surprise
    if (id === 'uvo' && t < 26.14) {
      for (const side of [0, 1]) {
        const signed = side ? 1 : -1
        rig.arms[side].rotation.set(-.74, 0, signed * .28)
        model.joints.elbows[side].rotation.set(-1.19, signed * .43, signed * -.21)
        reach(actor.cast, { side, weight: .94 * (1 - relief),
          point: rig.torso.localToWorld(new THREE.Vector3(-signed * .138, .144 - .074 * side, .226)) })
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
    1.135, 1.10 + .017 * accept + .03 * shake * Math.sin((t - 46.72) * 9.5), .304,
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
    cast.rig.torso.rotation.x += (id === 'uvo' ? .079 : .033) * weight
    const end = cast.model.joints.hands[1]
    const alongFingers = new THREE.Vector3(direction, -.13 + .18 * (1 - accept), -.08 * direction).normalize()
    const palmOut = new THREE.Vector3(.08, .20 * direction, direction).normalize()
    const acrossPalm = alongFingers.clone().negate().cross(palmOut).normalize()
    palmOut.copy(acrossPalm).cross(alongFingers.clone().negate())
    const wrist = clasp.clone()
      .addScaledVector(alongFingers, id === 'uvo' ? -.034 : -.028)
      .addScaledVector(palmOut, -.024)
    reach(cast, { side: 1, point: wrist, weight })
    const basis = new THREE.Matrix4().makeBasis(acrossPalm, alongFingers.negate(), palmOut)
    const worldPalm = new THREE.Quaternion().setFromRotationMatrix(basis)
    end.quaternion.slerp(end.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(worldPalm), weight)
    hands[id].pose('fist', curl * .58)
    if (id === 'uvo') {
      cast.rig.arms[0].rotation.set(-.13, 0, -.17)
      cast.model.joints.elbows[0].rotation.set(-.24, 0, 0)
    }
  }
}

function buildAfterCast(court: ReturnType<typeof prepareCourtyard>): AfterCast {
  const addBoy = (name: string) => addInvitationActor(court.scene,
    buildFounder([...foundersKuroro, ...foundersUvo, ...foundersMachi].find(({ id }) => name === id)!, 'child'))
  const sheera = addInvitationActor(court.scene,
    buildSupporting(namedSupporting.find(({ id }) => id === 'sheila')!))
  return { kuroro: court.kuroro, uvo: court.uvo, salassa: court.salassa, phinks: court.phinks,
    feitan: court.feitan, paku: addBoy('pakunoda'), sharl: addBoy('shalnark'), sheera,
    franklin: addBoy('franklin-bordeau'), nobunaga: addBoy('nobunaga-hazama'), machi: addBoy('machi-komacine') }
}

export function prepareAfterScreening() {
  const court = prepareCourtyard()
  const actors = buildAfterCast(court)
  const hands = makeClasp(actors)
  addHumanHandRig({ THREE, root: actors.salassa.cast.model.root, profile: actors.salassa.cast.profile, side: 'right' })
  court.tray.visible = false
  court.lisores.cast.model.root.visible = false
  court.visitors.forEach(({ actor }) => { actor.cast.model.root.visible = false })
  const extras = court.crowd.map(({ cast }, index) => {
    const side = index % 2 ? 1 : -1
    const x = side * (3.65 + .44 * (index % 4))
    const z = -4.68 - .53 * Math.floor(index / 2)
    return { cast, route: walk([[.3 + .24 * index, x, z, side * .15, .99],
      [6.38 + .29 * index, x + side * 2.76, z + 4.7, side * .45, .60]], side * .87, .37) }
  })
  return {
    camera: (camera: THREE.PerspectiveCamera, time: number) => afterScreeningCamera(camera, actors, time - 420),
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
