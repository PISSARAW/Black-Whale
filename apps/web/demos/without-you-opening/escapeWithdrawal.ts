import * as THREE from 'three'
import { humanJointSlots } from '../../src/lib/tour/humanAnimation'
import { ease, face, type Performer } from './cast'
import { fps } from './escapeAftermathScore.json'
import type { MouthAt } from './passage'
import { embrace, fugetsuMotion, kachoMotion, reset } from './reunionActing'
import type { ReunionTunnel } from './reunionTunnel'
import { aimDown, touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const palmHeight = .139
export const reunionHandoff = 20 - 1 / fps
type Twins = ReunionTunnel['twins']

function turnToLeave(t: number, { kacho, fugetsu }: Twins) {
  const release = ease(.31, 2.45, t)
  const nod = ease(6.61, 7.48, t)
  const turns = ease(7.07, 8.08, t)
  fugetsu.root.position.x += .16 * release + .12 * turns
  kacho.root.position.x -= .12 * release + .13 * turns
  fugetsu.root.position.z += .10 * release - .22 * turns
  kacho.root.position.z -= .12 * release - .71 * turns
  fugetsu.root.rotation.y += -.42 * release + 2.08 * turns
  kacho.root.rotation.y -= .34 * turns
  fugetsu.head.rotation.x += .115 * release + .18 * nod
  fugetsu.head.rotation.y -= .21 * release - .39 * turns * (1 - turns)
  kacho.head.rotation.y -= .21 * release + .88 * ease(3.38, 4.08, t) * (1 - ease(5.80, 6.14, t))
  kacho.head.rotation.x -= .15 * release
  return release
}

function sleeve(t: number, { kacho, fugetsu }: Twins) {
  const elbow = humanJointSlots(kacho.rig).elbows[1].getWorldPosition(v())
  const shoulder = kacho.rig.arms[1]!.getWorldPosition(v())
  touch(fugetsu, 0, {
    point: shoulder.lerp(elbow, .66).add(v(.033, .015, .075)),
    amount: .93 * ease(.62, 1.54, t) * (1 - ease(3.10, 4.36, t)),
    fingers: v(-.88, .39, -.08),
    palm: v(-.20, .06, -.97),
    pole: v(.64, .51, .93),
    pose: 'book',
  })
}

export function poseWithdrawal(t: number, stage: ReunionTunnel, mouthAt: MouthAt) {
  const { kacho, fugetsu } = stage.twins
  const timeline = t + reunionHandoff
  fugetsuMotion(timeline, fugetsu)
  kachoMotion(timeline, kacho)
  const release = turnToLeave(t, stage.twins)
  embrace(timeline, stage.twins, release)
  sleeve(t, stage.twins)
  face(fugetsu, { t: timeline + .36, mouth: mouthAt('fugetsu'),
    look: .06 - .20 * release, smile: .06, details: { eye: .24 + .69 * release, brow: .24 + .16 * release, frown: .08, mouthPress: .18 + .07 * release, tears: .69 * (1 - .39 * release) },
  })
  face(kacho, { t: timeline + 2.21, mouth: mouthAt('kacho'), smile: .39 - .39 * release,
    details: { eye: .27 + .66 * release, brow: .27 + .04 * release, mouthPress: .10 + .08 * release },
  })
}

function footing(travel: number, phase: number, stride: number) {
  const steps = travel / stride + phase
  const cycle = Math.floor(steps)
  const lift = ease(.56, 1, steps - cycle)
  return { at: (cycle - phase + .61 + lift) * stride, lift: Math.sin(Math.PI * lift) }
}

function floorGrip(who: Performer, mark: { lane: number; z: number; travel: number; offset: number }, amount: number) {
  const { knees, feet } = humanJointSlots(who.rig)
  for (const i of [0, 1]) {
    const s = i ? 1 : -1
    const hand = footing(mark.travel, i * .50 + mark.offset, .66)
    const knee = footing(mark.travel, i * .50 + .24 + mark.offset, .66)
    aimDown(who.rig.legs[i]!, knees[i]!, {
      to: v(mark.lane + .126 * s, .120 + .088 * knee.lift, mark.z - .22 + knee.at),
      weight: amount,
    })
    const kneePoint = knees[i]!.getWorldPosition(v())
    aimDown(knees[i]!, feet[i]!, { to: kneePoint.add(v(.024 * s, -.022, -.36)), weight: amount })
    touch(who, i, {
      point: v(mark.lane + .171 * s, palmHeight + .096 * hand.lift, mark.z + .31 + hand.at),
      amount: .99 * amount,
      fingers: v(.12 * s, -.035, 1),
      palm: v(0, -.99, .04),
      pole: v(mark.lane + .28 * s, .29, mark.z + .54 + hand.at),
      pose: 'relaxed',
    })
  }
}

function crawl(t: number, who: Performer, path: { lane: number; lead: number; offset: number }) {
  const pace = ease(7.25, 8.2, t)
  const makesRoom = ease(8.8, 10.66, t)
  const distance = Math.max(0, t - 7.5)
  const travel = .461 * distance + .036 * Math.sin(4.2 * distance + path.offset) + path.lead * (1 - makesRoom)
  const z = 1.21
  const sway = Math.sin(travel * Math.PI * 2 / .66)
  reset(who, t + 41 + path.offset)
  who.root.position.set(path.lane, .031, z + travel)
  who.root.rotation.y = -.04 * sway + .031
  who.rig.figure.position.y += -.061 + .205 * pace + .018 * sway * sway
  who.rig.figure.position.z -= .49 * pace
  who.rig.figure.rotation.x += .68 + .69 * pace
  who.rig.figure.rotation.z += .039 * sway
  who.head.rotation.x -= .57 + .54 * pace
  who.head.rotation.y += .16 * path.lane * makesRoom
  floorGrip(who, { lane: path.lane, z, travel, offset: path.offset }, .85 + .14 * pace)
  face(who, { t: t + 2.1, details: { brow: .26, frown: .088, mouthPress: .16 } })
}

export function crawlFromThreshold(t: number, { kacho, fugetsu }: Twins) {
  crawl(t, kacho, { lane: -.30, lead: .38, offset: .13 })
  crawl(t, fugetsu, { lane: .30, lead: 0, offset: .42 })
}
