import * as T from 'three'
import { buildHumanFigure, type HumanLook } from '$film/tour/humanFigure'
import { humanAnimationRig } from '$film/tour/humanAnimation'
import { humanProfile, type HumanProfile } from '$film/tour/humanProfiles'
import { makeShalnarkHandset, makeTroupeFigure } from './chapter357/troupeModels'
import { flat } from '../../src/lib/scenery/arena/set'
import { box, interior, sign, type Build } from './tourArchitecture'
import { panel, streetBroadcast } from './tourBroadcast'
import { visitor } from './tourGallery'
import { bothHands, contactShadow, hand, seated, upperBody, wrist } from './tourWitnessPose'
import { coverJoints } from './tourJointFinishes'
import type { Point } from '../../src/lib/scenery/arena/types'

export function portrait(
  set: Build,
  placement: { id: string; at: Point; turn: number; look?: Partial<HumanProfile> },
) {
  const { id, at, turn } = placement
  const seen: HumanLook = {
    id,
    kind: 'combatant',
    spaceId: 'heavens-arena',
    tierId: 'gallery',
    at: [0, 0],
    y: 0,
    size: 1,
    colour: 0x817681,
    stage: 0,
    hidden: false,
    human: { identity: id, role: 'witness', pose: 'idle', aura: 'none' },
  }
  const actor = buildHumanFigure({
    THREE: T,
    glow: flat,
    seen,
    profile: { ...humanProfile(seen), ...placement.look },
  })
  actor.root.position.set(...at)
  actor.root.rotation.y = turn
  set.root.add(actor.root)
  return humanAnimationRig(actor.turns)!
}

export function dogmanStreet(set: Build, texture: T.Texture) {
  streetBroadcast(set, texture, false)
  const crowd = [
    { at: [-1.49, 0, 0.81] as Point, turn: 2.08, variant: 1, woman: true },
    { at: [-2.71, 0, 0.49] as Point, turn: 1.85, variant: 2 },
    { at: [1.55, 0, -0.67] as Point, turn: 2.08, variant: 3 },
  ]
  for (const [i, spot] of crowd.entries()) {
    const viewer = visitor(set, spot)
    set.move.push((t) => {
      viewer.rig.head.rotation.set(-0.12 - 0.06 * t, 0.062 * Math.sin(i + t * 2.7), 0)
    })
  }
  const dogman = portrait(set, { id: 'dogman', at: [0.38, 0, 0.18], turn: 2.22 })
  contactShadow(set, dogman)
  set.move.push((t) => {
    dogman.head.rotation.set(-0.08 + 0.06 * t, -0.19 + 0.078 * Math.sin(t * 2.7), 0.018)
    dogman.torso.rotation.y = -0.065 * Math.sin(t * Math.PI)
    bothHands(dogman, [-0.315, 0.96, 0.095], [0.315, 0.96, 0.095])
  })
}

export function troupeMonitor(set: Build, texture: T.Texture) {
  interior(set, 8)
  box(set, [3.5, 2.97, 0.16], { at: [1.62, 1.48, -3.73], color: 0x505054 })
  box(set, [2.52, 0.83, 0.44], { at: [0.81, 0.415, -3.46], color: 0x38383c })
  panel(set, texture, { at: [0.81, 1.54, -3.24], width: 2.3, frame: true })
  const placements = [
    { id: 'machi', at: [-0.98, 0, 0.14], turn: 2.69 },
    { id: 'shalnark', at: [-0.71, 0, -0.91], turn: 2.52 },
    { id: 'kortopi', at: [-0.37, 0, -1.84], turn: 2.5 },
  ] as const
  for (const [i, { id, at, turn }] of placements.entries()) {
    const actor = makeTroupeFigure(id)
    actor.root.position.set(...at)
    actor.root.rotation.y = turn
    set.root.add(actor.root)
    if (id === 'machi') {
      seated(set, actor.rig, { seat: 0x544953, legs: 0x3e373e, size: 0.56 })
      coverJoints(actor.rig, {
        knee: { colour: 0xf0dfc9, radius: 0.074 },
        elbow: { colour: 0xf0dfc9, radius: 0.053 },
      })
    }
    if (id === 'shalnark') {
      const phone = makeShalnarkHandset()
      phone.scale.multiplyScalar(0.47)
      phone.position.set(0.007, -0.021, 0.038)
      phone.rotation.x = -0.58
      hand(actor.rig, 1).add(phone)
      coverJoints(actor.rig, { elbow: { colour: 0xf0c59f, radius: 0.052 } })
    }
    contactShadow(set, actor.rig)
    const lean = upperBody(actor.rig)
    set.move.push((t) => {
      actor.rig.head.rotation.set(
        -0.065 + 0.055 * Math.sin(t * 3 + i),
        -0.2 + 0.09 * t,
        0.018 * Math.sin(i + t),
      )
      actor.rig.torso.rotation.x =
        -0.019 + 0.039 * T.MathUtils.smoothstep(t, 0.19 + i * 0.07, 0.76 + i * 0.07)
      if (id === 'machi') bothHands(actor.rig, [-0.14, 0.94, 0.33], [0.14, 0.963, 0.32])
      if (id === 'shalnark') wrist(actor.rig, 1, [0.19, 1.18 + 0.16 * t, 0.268])
      if (id === 'kortopi') {
        lean(0.1)
        bothHands(actor.rig, [-0.07, 1.1, 0.22], [0.06, 1.14, 0.22])
      }
    })
  }
}

export function wangArchive(set: Build, texture: T.Texture) {
  box(set, [8, 0.11, 7.2], { at: [0, -0.06, -0.56], color: 0x4f4d50 })
  box(set, [8, 3.54, 0.15], { at: [0, 1.77, -3.28], color: 0x525058 })
  box(set, [0.14, 3.54, 7.2], { at: [-3.45, 1.77, -0.56], color: 0x403e42 })
  box(set, [0.14, 3.54, 7.2], { at: [3.49, 1.77, -0.56], color: 0x454246 })
  box(set, [3.4, 0.13, 1.06], { at: [0.72, 0.84, -1.98], color: 0x5b4f4e })
  box(set, [0.17, 0.77, 0.94], { at: [-0.81, 0.39, -1.98], color: 0x3e3739 })
  box(set, [0.17, 0.77, 0.94], { at: [2.25, 0.39, -1.98], color: 0x3e3739 })
  box(set, [0.52, 0.065, 0.3], { at: [0.92, 0.94, -2.18], color: 0x313135 })
  const hatch = new T.Mesh(new T.RingGeometry(0.29, 0.352, 32), flat(0x74707b))
  hatch.position.set(-1.88, 1.97, -3.17)
  set.root.add(hatch)
  const port = new T.Mesh(new T.CircleGeometry(0.282, 32), flat(0x35384b))
  port.position.set(-1.88, 1.97, -3.175)
  set.root.add(port)
  sign(set, [-1.88, 2.38, -3.154], { text: 'BLACK WHALE', width: 1.05 })
  for (const x of [-2.26, -1.48, 2.47])
    box(set, [0.024, 2.87, 0.053], { at: [x, 1.43, -3.17], color: 0x696167 })
  panel(set, texture, { at: [0.92, 1.52, -2.07], width: 1.75, frame: true })
  const wang = portrait(set, { id: 'keni-wang', at: [-0.63, 0, -0.4], turn: 2.34 })
  seated(set, wang, { seat: 0x514950, legs: 0x343038, size: 0.59, back: true })
  contactShadow(set, wang)
  const remote = new T.Mesh(new T.BoxGeometry(0.046, 0.145, 0.026), flat(0x34323a))
  remote.position.set(0.016, -0.053, 0.035)
  hand(wang, 1).add(remote)
  set.move.push((t) => {
    const scan = T.MathUtils.smoothstep(t, 0.25, 0.67)
    wang.head.rotation.set(0.08 - 0.16 * scan, 0.07 + 0.21 * scan, -0.035)
    bothHands(wang, [-0.145, 0.97, 0.3], [0.13, 1.08 + 0.093 * scan, 0.3 + 0.073 * scan])
  })
}
