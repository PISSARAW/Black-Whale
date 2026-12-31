import * as T from 'three'
import { attachment, makePerformer, placePerformer, type Performer } from './actors'
import { contactShadow, placeShadow } from './lighting'
import { makeProp, placeProp } from './props'
import { smooth } from './motion'
import type { Action, Aura, Point, Shot } from '../../src/lib/scenery/arena/types'

type Mark = [number, number, number, number]
type Beat = [number, Action, number, number?, number?]
const marks: Mark[] = [
  [0, 1.57, 0.01, -1.42],
  [43, 1.49, 0.02, -1.45],
  [72, 1.28, 0.04, -1.33],
  [102, 0.68, 0.02, -0.68],
  [128, 0.63, 0.02, -0.28],
  [149, 0.22, 0.035, 0.07],
  [181, -0.43, 0.1, 0.46],
  [200, -0.98, 0.04, 0.39],
  [230, -0.86, 0.02, -0.1],
  [261, -0.44, 0.02, -0.27],
  [290, -0.53, 0.02, -0.64],
  [318, -0.79, 0.065, -1.03],
  [344, -0.63, 0.04, -1.54],
  [372, -0.18, 0.02, -1.84],
  [404, 0.26, 0.02, -1.64],
  [429, 0.42, 0.06, -1.27],
  [469, 0.91, 0.02, -1.16],
  [501, 1.02, 0.02, -1.63],
  [537, 1.4, 0.03, -1.73],
  [575, 1.57, 0.02, -1.42],
]
const beats: Beat[] = [
  [0, 'guard', 0.55],
  [43, 'crouch', 0.54, -0.2, -1],
  [70, 'step', 1.03, -0.7, -0.5],
  [92, 'crouch', 1.25, -0.28, 1],
  [113, 'punch', 1.23, -0.94, 0.24],
  [139, 'step', 1.1, -1, 0.3],
  [163, 'kick', 1.0, -0.72, 0.68],
  [198, 'guard', 0.82, -0.88, -0.52],
  [221, 'stagger', 0.8, 0.78, 0.36],
  [252, 'crouch', 0.87, 0.8, -0.56],
  [276, 'reach', 1.1, -0.31, -0.95],
  [306, 'jump', 0.51, -0.8, -0.52],
  [332, 'punch', 1.22, 0.53, -0.86],
  [359, 'guard', 0.46, 0.21, -1],
  [386, 'pull', 0.83, -0.52, -0.72],
  [419, 'swing', 1.23, -0.99, 0.1],
  [481, 'stagger', 0.82, -0.73, 0.39],
  [512, 'pull', 1.12, -0.91, -0.4],
  [547, 'guard', 0.77, -0.99, -0.13],
  [576, 'guard', 0.77, -0.99, -0.13],
]

export const contacts = [
  [121, -0.83, 0.24, 2.28, 0.5],
  [175, -0.74, 0.73, 1.92, 1.23],
  [193, -0.97, -0.52, 1.04, -0.42],
  [235, 0.83, 0.38, -0.44, 1.75],
  [291, -0.47, -0.93, -1.54, -1.36],
  [344, 0.58, -0.96, 1.1, -1.2],
  [439, -1.48, 0.68, -2.4, 1.05],
  [455, -1.88, -0.41, -2.2, -0.91],
  [468, -2.19, -1.01, -2.56, -0.48],
  [502, -1.55, 0.55, -1.28, 1.46],
  [523, -1.13, -0.51, -1.76, -1.03],
  [542, -1.81, -0.47, -2.09, -0.88],
]

export function markAt(frame: number): Point {
  const i = Math.max(
    0,
    marks.findLastIndex(([n]) => n <= frame),
  )
  const [start, x, y, z] = marks[i]
  const [end, nx, ny, nz] = marks[Math.min(marks.length - 1, i + 1)]
  const t = smooth((frame - start) / Math.max(1, end - start))
  return [T.MathUtils.lerp(x, nx, t), T.MathUtils.lerp(y, ny, t), T.MathUtils.lerp(z, nz, t)]
}

function heroAt(hero: Performer, frame: number, shot: Shot) {
  const index = beats.findLastIndex(([start]) => start <= frame)
  const [start, action, power, tx = -0.98, tz = -0.16] = beats[index]
  const progress = (frame - start) / Math.max(1, (beats[index + 1]?.[0] ?? 600) - start)
  const [x, y, z] = markAt(frame)
  const aura: Aura = frame > 408 && frame < 492 ? 'ryu' : frame > 221 && frame < 261 ? 'ten' : 'ken'
  const jump = action === 'jump' ? 0.34 * Math.sin(progress * Math.PI) : 0
  hero.cue = {
    role: 'hisoka',
    at: [x, y + jump, z],
    face: [x + tx, 1.35, z + tz],
    action: action === 'jump' ? 'crouch' : action,
    power,
    aura,
  }
  placePerformer(hero, { progress, seconds: frame / 24 }, shot)
  const rig = hero.model.rig
  const pull = smooth((frame - 386) / 30) * (1 - smooth((frame - 489) / 43))
  const recover = smooth((frame - 508) / 31)
  rig.arms[0].rotation.x = -0.49 - pull * 0.65 - recover * 0.18
  rig.arms[0].rotation.z = -0.2 - pull * 0.82 - recover * 0.2
  hero.model.joints.elbows[0].rotation.x = -1.03 + pull * 0.58
  rig.torso.rotation.z += 0.043 * Math.sin(frame / 8.1)
  hero.root.updateMatrixWorld(true)
}

function opponentAt(actor: Performer, options: { frame: number; index: number; shot: Shot }) {
  const { frame, index, shot } = options
  const [impact, x, z, dx, dz] = contacts[index]
  const center = markAt(impact)
  const inTime = impact - 31 - (index % 3) * 7
  const advance = smooth((frame - inTime) / (impact - inTime))
  const fly = smooth((frame - impact) / 31)
  const air = Math.sin(Math.PI * fly) * (0.21 + (index % 3) * 0.09)
  actor.root.visible = frame >= inTime - 10
  if (!actor.root.visible) return
  const gap = 1 + 2.1 * (1 - advance)
  actor.cue = {
    role: 'puppet',
    at: [center[0] + x * gap + dx * fly, 0.02 + air + 0.16 * fly, center[2] + z * gap + dz * fly],
    face: center,
    action: frame >= impact ? 'fall' : frame >= impact - 8 ? 'reach' : 'step',
    power: frame >= impact && index % 2 ? -0.97 : 0.97,
  }
  placePerformer(
    actor,
    { progress: frame >= impact ? fly : advance, seconds: frame / 24 + index * 0.219 },
    shot,
  )
}

function carrierAt(
  actor: Performer,
  options: { frame: number; index: number; hand: T.Vector3; shot: Shot },
) {
  const { frame, index, hand, shot } = options
  const lift = smooth((frame - 398) / 57) * (1 - smooth((frame - 512) / 52))
  const a = 0.93 + smooth((frame - 405) / 146) * Math.PI * 1.37 - index * 0.115
  const r = 0.94 + index * 0.67
  actor.cue = {
    role: 'puppet',
    at: [hand.x - Math.sin(a) * r, 0.12 + lift * (1.23 + index * 0.15), hand.z + Math.cos(a) * r],
    face: [hand.x, 1, hand.z],
    action: 'lie',
  }
  placePerformer(actor, { progress: 0.42, seconds: frame / 24 }, shot)
  actor.model.rig.figure.rotation.x = -0.32 + 0.52 * lift
  actor.model.rig.figure.rotation.z = 1.51 - 0.37 * lift
  actor.root.updateMatrixWorld(true)
}

export function buildCombat() {
  const root = new T.Group()
  const hero = makePerformer({ role: 'hisoka', at: [0, 0, 0] }, 0)
  const threat = contacts.map((_, i) => makePerformer({ role: 'puppet', at: [0, 0, 0] }, i + 1))
  const chain = Array.from({ length: 5 }, (_, i) =>
    makePerformer({ role: 'puppet', at: [0, 0, 0] }, i + 8),
  )
  const people = [hero, ...threat, ...chain]
  const shadows = people.map(contactShadow)
  const head = makeProp({ kind: 'head', at: [0, 0, 0], actor: 0, hand: 'left' })
  const strands = chain.map(() => makeProp({ kind: 'gum', at: [0, 0, 0] }))
  root.add(...people.map((x) => x.root), ...shadows, head.object, ...strands.map((x) => x.object))
  function pose(frame: number, shot: Shot) {
    heroAt(hero, frame, shot)
    const hand = attachment(hero, { hand: 'left', progress: 0.1 })
    threat.forEach((actor, index) => opponentAt(actor, { frame, index, shot }))
    chain.forEach((actor, index) => carrierAt(actor, { frame, index, hand, shot }))
    people.forEach((actor, index) => {
      shadows[index].visible = actor.root.visible
      if (actor.root.visible) placeShadow(shadows[index], actor.root, shot)
    })
    placeProp(head, people, 0.42)
    head.object.scale.setScalar(0.95)
    head.object.rotation.y = hero.root.rotation.y + 0.28
    let anchor: Point = [hand.x, hand.y, hand.z]
    chain.forEach((actor, index) => {
      const [x, y, z] = actor.root.position.toArray()
      const tip: Point = [x, y + 0.35, z]
      strands[index].cue.at = anchor
      strands[index].cue.tip = tip
      placeProp(strands[index], people, 0.42)
      anchor = tip
    })
  }
  return { root, hero, pose }
}
