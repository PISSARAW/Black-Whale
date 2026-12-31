import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { ease, face, type Performer } from './cast'
import { fps } from './escapeAftermathScore.json'
import type { MouthAt } from './passage'
import { embrace, fugetsuMotion, kachoMotion, reset } from './reunionActing'
import type { ReunionTunnel } from './reunionTunnel'
import { aimDown, touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const palmHeight = 0.139
export const reunionHandoff = 20 - 1 / fps
type Twins = ReunionTunnel['twins']

function turnToLeave(t: number, { kacho, fugetsu }: Twins) {
  const release = ease(0.31, 2.45, t)
  const nod = ease(6.61, 7.48, t)
  const turns = ease(7.07, 8.08, t)
  fugetsu.root.position.x += 0.16 * release + 0.12 * turns
  kacho.root.position.x -= 0.12 * release + 0.13 * turns
  fugetsu.root.position.z += 0.1 * release - 0.22 * turns
  kacho.root.position.z -= 0.12 * release - 0.71 * turns
  fugetsu.root.rotation.y += -0.42 * release + 2.08 * turns
  kacho.root.rotation.y -= 0.34 * turns
  fugetsu.head.rotation.x += 0.115 * release + 0.18 * nod
  fugetsu.head.rotation.y -= 0.21 * release - 0.39 * turns * (1 - turns)
  kacho.head.rotation.y -= 0.21 * release + 0.88 * ease(3.38, 4.08, t) * (1 - ease(5.8, 6.14, t))
  kacho.head.rotation.x -= 0.15 * release
  return release
}

function sleeve(t: number, { kacho, fugetsu }: Twins) {
  const elbow = humanJointSlots(kacho.rig).elbows[1].getWorldPosition(v())
  const shoulder = kacho.rig.arms[1]!.getWorldPosition(v())
  touch(fugetsu, 0, {
    point: shoulder.lerp(elbow, 0.66).add(v(0.033, 0.015, 0.075)),
    amount: 0.93 * ease(0.62, 1.54, t) * (1 - ease(3.1, 4.36, t)),
    fingers: v(-0.88, 0.39, -0.08),
    palm: v(-0.2, 0.06, -0.97),
    pole: v(0.64, 0.51, 0.93),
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
  face(fugetsu, {
    t: timeline + 0.36,
    mouth: mouthAt('fugetsu'),
    look: 0.06 - 0.2 * release,
    smile: 0.06,
    details: {
      eye: 0.24 + 0.69 * release,
      brow: 0.24 + 0.16 * release,
      frown: 0.08,
      mouthPress: 0.18 + 0.07 * release,
      tears: 0.69 * (1 - 0.39 * release),
    },
  })
  face(kacho, {
    t: timeline + 2.21,
    mouth: mouthAt('kacho'),
    smile: 0.39 - 0.39 * release,
    details: {
      eye: 0.27 + 0.66 * release,
      brow: 0.27 + 0.04 * release,
      mouthPress: 0.1 + 0.08 * release,
    },
  })
}

function footing(travel: number, phase: number, stride: number) {
  const steps = travel / stride + phase
  const cycle = Math.floor(steps)
  const lift = ease(0.56, 1, steps - cycle)
  return { at: (cycle - phase + 0.61 + lift) * stride, lift: Math.sin(Math.PI * lift) }
}

function floorGrip(
  who: Performer,
  mark: { lane: number; z: number; travel: number; offset: number },
  amount: number,
) {
  const { knees, feet } = humanJointSlots(who.rig)
  for (const i of [0, 1]) {
    const s = i ? 1 : -1
    const hand = footing(mark.travel, i * 0.5 + mark.offset, 0.66)
    const knee = footing(mark.travel, i * 0.5 + 0.24 + mark.offset, 0.66)
    aimDown(who.rig.legs[i]!, knees[i]!, {
      to: v(mark.lane + 0.126 * s, 0.12 + 0.088 * knee.lift, mark.z - 0.22 + knee.at),
      weight: amount,
    })
    const kneePoint = knees[i]!.getWorldPosition(v())
    aimDown(knees[i]!, feet[i]!, { to: kneePoint.add(v(0.024 * s, -0.022, -0.36)), weight: amount })
    touch(who, i, {
      point: v(mark.lane + 0.171 * s, palmHeight + 0.096 * hand.lift, mark.z + 0.31 + hand.at),
      amount: 0.99 * amount,
      fingers: v(0.12 * s, -0.035, 1),
      palm: v(0, -0.99, 0.04),
      pole: v(mark.lane + 0.28 * s, 0.29, mark.z + 0.54 + hand.at),
      pose: 'relaxed',
    })
  }
}

function crawl(t: number, who: Performer, path: { lane: number; lead: number; offset: number }) {
  const pace = ease(7.25, 8.2, t)
  const makesRoom = ease(8.8, 10.66, t)
  const distance = Math.max(0, t - 7.5)
  const travel =
    0.461 * distance + 0.036 * Math.sin(4.2 * distance + path.offset) + path.lead * (1 - makesRoom)
  const z = 1.21
  const sway = Math.sin((travel * Math.PI * 2) / 0.66)
  reset(who, t + 41 + path.offset)
  who.root.position.set(path.lane, 0.031, z + travel)
  who.root.rotation.y = -0.04 * sway + 0.031
  who.rig.figure.position.y += -0.061 + 0.205 * pace + 0.018 * sway * sway
  who.rig.figure.position.z -= 0.49 * pace
  who.rig.figure.rotation.x += 0.68 + 0.69 * pace
  who.rig.figure.rotation.z += 0.039 * sway
  who.head.rotation.x -= 0.57 + 0.54 * pace
  who.head.rotation.y += 0.16 * path.lane * makesRoom
  floorGrip(who, { lane: path.lane, z, travel, offset: path.offset }, 0.85 + 0.14 * pace)
  face(who, { t: t + 2.1, details: { brow: 0.26, frown: 0.088, mouthPress: 0.16 } })
}

export function crawlFromThreshold(t: number, { kacho, fugetsu }: Twins) {
  crawl(t, kacho, { lane: -0.3, lead: 0.38, offset: 0.13 })
  crawl(t, fugetsu, { lane: 0.3, lead: 0, offset: 0.42 })
}
