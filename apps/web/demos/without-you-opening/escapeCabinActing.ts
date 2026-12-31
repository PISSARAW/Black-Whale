import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { ease, face, type Performer } from './cast'
import { claspHands } from './escapeReturnStaging'
import { arc, walk, type MouthAt } from './passage'
import { touch } from './wormMotion'
import type { magicalDoor } from './wormSet'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
type Twins = { kacho: Performer; fugetsu: Performer }
type Door = ReturnType<typeof magicalDoor>

function reset(who: Performer, t: number) {
  who.update(t)
  for (const hand of humanJointSlots(who.rig).hands) {
    hand.rotation.set(0, 0, 0)
    humanHandRig(hand)?.pose('relaxed')
  }
}

function bodies(t: number, { kacho, fugetsu }: Twins) {
  const facesSister = ease(2.62, 4.51, t)
  const startles = arc(t, [9.83, 10.24, 12.79, 14.89])
  const recoils = ease(11.92, 13.43, t)
  const steadies = ease(14.48, 15.55, t)
  const toDoor = ease(16.24, 17.67, t)
  const kneel = ease(16.8, 18.19, t)
  const closesGap = arc(t, [5.27, 6.37, 8.65, 10.01])
  const reachesWall = arc(t, [17.02, 17.55, 18.28, 19.38])
  const makesRoom = ease(18.77, 19.59, t)
  const rock = 0.036 * Math.sin(t * 1.94)
  kacho.root.position.set(
    -0.64 + 0.15 * closesGap + 0.64 * steadies + 0.37 * toDoor,
    0.045,
    -1.62 + 0.27 * steadies + 0.42 * toDoor,
  )
  kacho.root.rotation.y = -2.59 - 2.54 * facesSister + 0.75 * steadies + 0.1 * toDoor
  fugetsu.root.position.set(
    0.46 - 0.13 * closesGap + 0.26 * recoils + 0.66 * toDoor + 0.2 * reachesWall,
    0.045,
    -1.64 + 0.14 * recoils + 1.29 * toDoor + 0.24 * makesRoom,
  )
  fugetsu.root.rotation.y = -0.71 - 0.35 * facesSister - 0.57 * recoils + 2.92 * toDoor
  reset(kacho, t + 62.5)
  reset(fugetsu, t + 53.2)
  walk(kacho, 0.58 * steadies + 0.4 * toDoor, arc(t, [14.4, 14.68, 17.5, 18.15]) * 0.58)
  walk(fugetsu, 1.28 * toDoor, arc(t, [16.22, 16.65, 17.5, 18.13]) * 0.7)
  kacho.rig.figure.rotation.z += rock - 0.067 * steadies
  kacho.rig.figure.rotation.x += 0.09 + 0.11 * steadies
  fugetsu.rig.figure.rotation.z += rock - 0.09 * recoils * (1 - toDoor)
  fugetsu.rig.figure.rotation.x += 0.1 * recoils + 0.26 * kneel
  fugetsu.rig.figure.position.y -= 0.51 * kneel + 0.05 * recoils
  fugetsu.rig.legs.forEach((leg, index) => {
    leg.rotation.x -= (index ? 0.88 : 1.08) * kneel
    fugetsu.rig.knees[index].rotation.x += (index ? 1.55 : 1.69) * kneel
  })
  const checksLight = arc(t, [12.44, 13.35, 13.89, 14.86])
  kacho.head.rotation.y +=
    -0.26 * (1 - facesSister) + 0.29 * facesSister * (1 - steadies) + 0.84 * checksLight
  kacho.head.rotation.x += 0.04 + 0.21 * startles + 0.12 * toDoor
  fugetsu.head.rotation.y -= 0.08 + 0.52 * arc(t, [9.35, 10.13, 12.34, 14.51])
  fugetsu.head.rotation.x += 0.2 * kneel - 0.13 * recoils
}

function firstContacts(t: number, { kacho, fugetsu }: Twins) {
  const brace = arc(t, [2.54, 2.83, 5.12, 5.92])
  touch(kacho, 1, {
    point: v(-0.743, 0.8, -1.32),
    amount: 0.97 * brace,
    fingers: v(-0.81, -0.08, -0.49),
    palm: v(0.06, -0.99, 0.04),
    pole: v(-1.01, 0.89, -1.56),
    pose: 'book',
  })
  const links = arc(t, [5.6, 6.31, 8.82, 9.66])
  const takes = ease(5.9, 6.57, t)
  const squeeze = arc(t, [6.52, 6.98, 7.31, 7.68])
  const release = ease(8.17, 8.92, t)
  const centre = v(
    -0.05 + 0.045 * release,
    1.016 + 0.022 * squeeze - 0.031 * release,
    -1.37 - 0.037 * release,
  )
  if (links > 0) {
    claspHands(
      { who: kacho, hand: 1 },
      { who: fugetsu, hand: 0 },
      {
        center: centre,
        squeeze: 0.16 + 0.62 * takes + 0.16 * squeeze - 0.72 * release,
        separation: 0.097 * (1 - takes) + 0.11 * release,
        reaches: links,
      },
    )
  }
}

function holdShoulders(t: number, { kacho, fugetsu }: Twins) {
  const hold = arc(t, [14.38, 14.97, 16.32, 17.3])
  for (const index of [0, 1]) {
    const side = index ? 1 : -1
    const upperArm = fugetsu.rig.arms[1 - index]!.getWorldPosition(v())
    touch(kacho, index, {
      point: upperArm.add(v(-0.055, -0.054, 0.02 * side)),
      amount: (0.96 - 0.12 * index) * hold,
      fingers: v(0.48, -0.73, 0.23 * side),
      palm: v(0.88, -0.19, -0.2 * side),
      pole: kacho.root.localToWorld(v(0.48 * side, 0.88, 0.06)),
      pose: 'book',
    })
  }
}

function openDoor(t: number, fugetsu: Performer, door: Door) {
  const rise = ease(17.38, 18.06, t)
  const open = ease(18.32, 19.98, t)
  door.door.visible = t > 17.44
  door.door.scale.setScalar(0.77 + 0.05 * rise)
  door.door.position.y = 0.035 + 0.564 * door.door.scale.y
  door.leaf.rotation.y = 1.54 * open
  const plants = arc(t, [16.92, 17.3, 17.62, 18.05])
  touch(fugetsu, 1, {
    point: v(2.18, 0.79, -0.52),
    amount: 0.99 * plants,
    fingers: v(0.04, 0.99, -0.08),
    palm: v(1, 0.05, 0),
    pole: v(1.53, 0.66, -0.12),
    pose: 'book',
  })
  const reaches = arc(t, [17.71, 18.24, 18.93, 19.48])
  const orientation = door.leaf.getWorldQuaternion(new THREE.Quaternion())
  const at = door.handle
    .getWorldPosition(v())
    .add(v(-0.018, -0.022, 0.037).applyQuaternion(orientation))
  touch(fugetsu, 1, {
    point: at,
    amount: 0.99 * reaches,
    fingers: v(0.26, 0.86, -0.3).applyQuaternion(orientation),
    palm: v(0.06, 0.18, -1).applyQuaternion(orientation),
    pole: v(1.55 - 0.14 * open, 0.63, -0.1),
    pose: 'book',
  })
}

export function escapeCabinAct(t: number, stage: { twins: Twins; door: Door }, mouthAt: MouthAt) {
  const { twins, door } = stage
  bodies(t, twins)
  firstContacts(t, twins)
  holdShoulders(t, twins)
  openDoor(t, twins.fugetsu, door)
  const joy = arc(t, [3.35, 5.08, 8.38, 10.05])
  const glanceAtHands = arc(t, [5.82, 6.22, 6.72, 7.17])
  const meetsEyes = arc(t, [6.72, 7.38, 8.18, 8.71])
  const dread = ease(9.12, 10.42, t)
  const catchesMovement = arc(t, [8.73, 9.26, 10.04, 10.93])
  const followsKacho = ease(10.43, 11.68, t)
  twins.kacho.head.rotation.y += 0.18 * catchesMovement
  twins.kacho.head.rotation.x -= 0.1 * catchesMovement
  twins.fugetsu.head.rotation.y -= 0.17 * followsKacho * (1 - ease(12.65, 14.15, t))
  const urgent = ease(12.82, 15.01, t)
  twins.kacho.head.rotation.x += 0.075 * glanceAtHands - 0.054 * meetsEyes
  twins.fugetsu.head.rotation.x += 0.12 * glanceAtHands - 0.08 * meetsEyes
  face(twins.kacho, {
    t: t + 0.2,
    smile: (0.42 * joy + 0.15 * meetsEyes) * (1 - dread),
    look: -0.23 + 0.55 * dread,
    mouth: mouthAt('kacho'),
    details: {
      brow: 0.12 + 0.43 * dread,
      lift: 0.006 * catchesMovement,
      eye: 0.99 + 0.22 * catchesMovement,
      frown: 0.32 * urgent,
      mouthPress: 0.12 + 0.25 * urgent,
      sweat: 0.47 * dread,
    },
  })
  face(twins.fugetsu, {
    t: t + 1.01,
    smile: (0.7 * joy + 0.13 * meetsEyes) * (1 - followsKacho),
    look: -0.24 - 0.22 * dread,
    mouth: mouthAt('fugetsu'),
    details: {
      brow: 0.09 + 0.43 * followsKacho,
      eye: 1 + 0.21 * followsKacho,
      frown: 0.29 * followsKacho,
      mouthPress: 0.1 + 0.16 * followsKacho,
    },
  })
}
