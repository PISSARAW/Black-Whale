import * as THREE from 'three'
import { humanJointSlots } from '../../src/lib/tour/humanAnimation'
import { humanHandRig } from '../../src/lib/tour/humanHandRig'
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
  const kneel = ease(16.80, 18.19, t)
  const closesGap = arc(t, [5.27, 6.37, 8.65, 10.01])
  const reachesWall = arc(t, [17.02, 17.55, 18.28, 19.38])
  const makesRoom = ease(18.77, 19.59, t)
  const rock = .036 * Math.sin(t * 1.94)
  kacho.root.position.set(-.64 + .15 * closesGap + .64 * steadies + .37 * toDoor, .045, -1.62 + .27 * steadies + .42 * toDoor)
  kacho.root.rotation.y = -2.59 - 2.54 * facesSister + .75 * steadies + .10 * toDoor
  fugetsu.root.position.set(.46 - .13 * closesGap + .26 * recoils + .66 * toDoor + .20 * reachesWall, .045, -1.64 + .14 * recoils + 1.29 * toDoor + .24 * makesRoom)
  fugetsu.root.rotation.y = -.71 - .35 * facesSister - .57 * recoils + 2.92 * toDoor
  reset(kacho, t + 62.5)
  reset(fugetsu, t + 53.2)
  walk(kacho, .58 * steadies + .4 * toDoor, arc(t, [14.40, 14.68, 17.5, 18.15]) * .58)
  walk(fugetsu, 1.28 * toDoor, arc(t, [16.22, 16.65, 17.50, 18.13]) * .70)
  kacho.rig.figure.rotation.z += rock - .067 * steadies
  kacho.rig.figure.rotation.x += .09 + .11 * steadies
  fugetsu.rig.figure.rotation.z += rock - .09 * recoils * (1 - toDoor)
  fugetsu.rig.figure.rotation.x += .10 * recoils + .26 * kneel
  fugetsu.rig.figure.position.y -= .51 * kneel + .05 * recoils
  fugetsu.rig.legs.forEach((leg, index) => {
    leg.rotation.x -= (index ? .88 : 1.08) * kneel
    fugetsu.rig.knees[index].rotation.x += (index ? 1.55 : 1.69) * kneel
  })
  const checksLight = arc(t, [12.44, 13.35, 13.89, 14.86])
  kacho.head.rotation.y += -.26 * (1 - facesSister) + .29 * facesSister * (1 - steadies) + .84 * checksLight
  kacho.head.rotation.x += .04 + .21 * startles + .12 * toDoor
  fugetsu.head.rotation.y -= .08 + .52 * arc(t, [9.35, 10.13, 12.34, 14.51])
  fugetsu.head.rotation.x += .20 * kneel - .13 * recoils
}

function firstContacts(t: number, { kacho, fugetsu }: Twins) {
  const brace = arc(t, [2.54, 2.83, 5.12, 5.92])
  touch(kacho, 1, {
    point: v(-.743, .80, -1.32),
    amount: .97 * brace,
    fingers: v(-.81, -.08, -.49),
    palm: v(.06, -.99, .04),
    pole: v(-1.01, .89, -1.56),
    pose: 'book',
  })
  const links = arc(t, [5.60, 6.31, 8.82, 9.66])
  const takes = ease(5.90, 6.57, t)
  const squeeze = arc(t, [6.52, 6.98, 7.31, 7.68])
  const release = ease(8.17, 8.92, t)
  const centre = v(-.05 + .045 * release, 1.016 + .022 * squeeze - .031 * release, -1.37 - .037 * release)
  if (links > 0) {
    claspHands({ who: kacho, hand: 1 }, { who: fugetsu, hand: 0 }, centre,
      .16 + .62 * takes + .16 * squeeze - .72 * release, .097 * (1 - takes) + .11 * release, links)
  }
}

function holdShoulders(t: number, { kacho, fugetsu }: Twins) {
  const hold = arc(t, [14.38, 14.97, 16.32, 17.30])
  for (const index of [0, 1]) {
    const side = index ? 1 : -1
    const upperArm = fugetsu.rig.arms[1 - index]!.getWorldPosition(v())
    touch(kacho, index, {
      point: upperArm.add(v(-.055, -.054, .020 * side)),
      amount: (.96 - .12 * index) * hold,
      fingers: v(.48, -.73, .23 * side),
      palm: v(.88, -.19, -.20 * side),
      pole: kacho.root.localToWorld(v(.48 * side, .88, .06)),
      pose: 'book',
    })
  }
}

function openDoor(t: number, fugetsu: Performer, door: Door) {
  const rise = ease(17.38, 18.06, t)
  const open = ease(18.32, 19.98, t)
  door.door.visible = t > 17.44
  door.door.scale.setScalar(.77 + .05 * rise)
  door.door.position.y = .035 + .564 * door.door.scale.y
  door.leaf.rotation.y = 1.54 * open
  const plants = arc(t, [16.92, 17.30, 17.62, 18.05])
  touch(fugetsu, 1, {
    point: v(2.18, .79, -.52),
    amount: .99 * plants,
    fingers: v(.04, .99, -.08),
    palm: v(1, .05, 0),
    pole: v(1.53, .66, -.12),
    pose: 'book',
  })
  const reaches = arc(t, [17.71, 18.24, 18.93, 19.48])
  const orientation = door.leaf.getWorldQuaternion(new THREE.Quaternion())
  const at = door.handle.getWorldPosition(v()).add(v(-.018, -.022, .037).applyQuaternion(orientation))
  touch(fugetsu, 1, {
    point: at,
    amount: .99 * reaches,
    fingers: v(.26, .86, -.3).applyQuaternion(orientation),
    palm: v(.06, .18, -1).applyQuaternion(orientation),
    pole: v(1.55 - .14 * open, .63, -.10),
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
  twins.kacho.head.rotation.y += .18 * catchesMovement
  twins.kacho.head.rotation.x -= .10 * catchesMovement
  twins.fugetsu.head.rotation.y -= .17 * followsKacho * (1 - ease(12.65, 14.15, t))
  const urgent = ease(12.82, 15.01, t)
  twins.kacho.head.rotation.x += .075 * glanceAtHands - .054 * meetsEyes
  twins.fugetsu.head.rotation.x += .12 * glanceAtHands - .08 * meetsEyes
  face(twins.kacho, {
    t: t + .2,
    smile: (.42 * joy + .15 * meetsEyes) * (1 - dread),
    look: -.23 + .55 * dread,
    mouth: mouthAt('kacho'),
    details: { brow: .12 + .43 * dread, lift: .006 * catchesMovement, eye: .99 + .22 * catchesMovement,
      frown: .32 * urgent, mouthPress: .12 + .25 * urgent, sweat: .47 * dread },
  })
  face(twins.fugetsu, {
    t: t + 1.01,
    smile: (.70 * joy + .13 * meetsEyes) * (1 - followsKacho),
    look: -.24 - .22 * dread,
    mouth: mouthAt('fugetsu'),
    details: { brow: .09 + .43 * followsKacho, eye: 1 + .21 * followsKacho,
      frown: .29 * followsKacho, mouthPress: .10 + .16 * followsKacho },
  })
}
