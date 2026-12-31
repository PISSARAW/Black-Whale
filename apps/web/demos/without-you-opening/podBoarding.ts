import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { ease, face, performer, type Performer } from './cast'
import { earpieces } from './concertIntro'
import { arc, progress, walk } from './passage'
import { hatchY, hatchZ, podCabinStage } from './podFarewellSet'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
type Twins = { kacho: Performer; fugetsu: Performer }

function stepOverSill(t: number, who: Performer, landingSide: number) {
  const { feet, knees } = humanJointSlots(who.rig)
  for (const [i, foot] of feet.entries()) {
    if (!foot) continue
    const side = i ? 1 : -1
    const isLead = side * landingSide > 0
    const local = t - (isLead ? 0 : 0.54)
    const plants = arc(local, [11.74, 12.11, 14.25, 14.55])
    if (plants < 0.001) continue
    const lift = ease(11.86, 12.36, local)
    const clears = ease(12.34, 12.9, local)
    const lowerStep = ease(12.94, 13.43, local)
    const deck = ease(13.55, 14.09, local)
    const toAisle = deck * (landingSide > 0 ? 0.46 : 0.34)
    const ankle = v(
      0.09 * side + landingSide * (0.064 * lowerStep + toAisle),
      0.31 + 0.71 * lift - 0.422 * lowerStep - 0.503 * deck,
      -2.93 + 0.53 * clears + 0.23 * lowerStep + 0.38 * deck,
    )
    const knee = knees[i]!
    const pole = ankle.clone().add(v(0.021 * side, 0.1, 0.57))
    reachHumanLimb({ root: who.rig.legs[i]!, hinge: knee, end: foot }, ankle, {
      weight: Math.min(1, 1.18 * plants),
      pole,
    })
    foot.rotation.x = -(who.rig.legs[i]!.rotation.x + knee.rotation.x)
  }
}

function stepThrough(t: number, who: Performer, later: number) {
  const local = t - later
  const landingSide = later ? 1 : -1
  const moves = progress(local, [11.61, 14.28, 0.38])
  const sill = arc(local, [11.68, 12.4, 12.99, 14.11])
  const duck = arc(local, [11.67, 12.27, 13.3, 14.18])
  const turns = ease(14.04, 14.63, local)
  who.root.position.set(
    (later ? 0.24 * (1 - ease(11.25, 12.02, local)) : 0) +
      (later ? 0.63 : -0.37) * ease(13.3, 14.5, local),
    0.68 * sill,
    -3.11 - (later ? 0.36 * (1 - ease(11.22, 12.01, local)) : 0) + (later ? 1.35 : 1.27) * moves,
  )
  who.root.rotation.y = (later ? -0.39 : -2.73) * turns
  who.update(t + 52.8 + later)
  walk(who, 1.41 * moves, 0.52 * arc(local, [11.58, 11.96, 13.82, 14.35]))
  who.rig.figure.position.y -= 0.36 * duck
  const hip = who.rig.legs[0]!.getWorldPosition(v()).lerp(
    who.rig.legs[1]!.getWorldPosition(v()),
    0.5,
  )
  who.rig.figure.rotation.x += 0.67 * duck
  const pitchedHip = who.rig.legs[0]!.getWorldPosition(v()).lerp(
    who.rig.legs[1]!.getWorldPosition(v()),
    0.5,
  )
  who.rig.figure.position.add(who.root.worldToLocal(hip).sub(who.root.worldToLocal(pitchedHip)))
  who.rig.figure.rotation.y += (later ? -0.09 : 0.09) * duck
  who.head.rotation.x -= 0.22 * duck
  stepOverSill(local, who, landingSide)
  face(who, {
    t: t + 11.26 + later,
    details: { brow: 0.22 + 0.24 * duck, mouthPress: 0.11 + 0.08 * duck },
  })
}

function bracing(t: number, who: Performer, later: number) {
  const local = t - later
  const holds = arc(local, [11.76, 12.34, 13.17, 13.62])
  touch(who, 1, {
    point: v(0.41, hatchY - 0.19, hatchZ + 0.081),
    amount: 0.99 * holds,
    fingers: v(-0.18, 0.72, -0.22),
    palm: v(0.88, -0.14, -0.38),
    pole: who.root.localToWorld(v(0.43, 0.91, -0.14)),
    pose: 'book',
  })
}

function reachesBack(t: number, { kacho, fugetsu }: Twins) {
  const waits = arc(t, [13.57, 14.44, 15.7, 16.52])
  const links = arc(t, [14.16, 14.79, 15.64, 16.46])
  const centre = v(
    -0.069 + 0.23 * ease(15.28, 16.2, t),
    1.105 + 0.11 * ease(14.79, 16.2, t),
    -2.26 + 0.25 * ease(15.16, 16.09, t),
  )
  const poses = [
    {
      who: kacho,
      amount: waits,
      point: centre.clone().add(v(-0.026, 0.011, 0.017)),
      fingers: v(0.47, -0.08, -0.79),
      palm: v(0.34, -0.72, -0.35),
    },
    {
      who: fugetsu,
      amount: links,
      point: centre.clone().add(v(0.029, -0.011, -0.022)),
      fingers: v(-0.37, 0.14, 0.75),
      palm: v(-0.18, 0.64, -0.41),
    },
  ]
  for (const { who, amount, point, fingers, palm } of poses) {
    touch(who, 0, {
      point,
      amount: 0.98 * amount,
      fingers,
      palm,
      pole: who.root.localToWorld(v(-0.43, 0.83, -0.02)),
      pose: 'book',
    })
  }
}

function acts(t: number, { twins, keeney }: ReturnType<typeof podBoardingStage>) {
  const { kacho, fugetsu } = twins
  stepThrough(t, kacho, 0)
  stepThrough(t, fugetsu, 2.48)
  bracing(t, kacho, 0)
  bracing(t, fugetsu, 2.48)
  reachesBack(t, twins)
  const farewell = ease(16.21, 17.42, t)
  const givesRoom = ease(16.22, 17.42, t)
  fugetsu.root.position.x += 0.26 * givesRoom
  fugetsu.root.rotation.y -= 2.07 * farewell
  fugetsu.head.rotation.y -= 0.32 * farewell
  const watchesStep = arc(t, [13.44, 13.94, 15.43, 16.77])
  fugetsu.head.rotation.x += 0.17 * watchesStep
  const checksSister = arc(t, [13.21, 14.1, 15.4, 16.32])
  kacho.head.rotation.y -= 0.32 * checksSister
  fugetsu.head.rotation.x -= 0.1 * farewell
  kacho.head.rotation.y += 0.22 * farewell
  kacho.root.position.x -= 0.44 * ease(16.75, 17.74, t)
  kacho.root.position.z += 0.6 * givesRoom
  const clearsHatch = arc(t, [16.42, 16.72, 17.17, 17.37])
  if (clearsHatch > 0) walk(kacho, 0.8 * givesRoom, clearsHatch)
  keeney.update(t + 67.3)
  keeney.head.rotation.x -= 0.15
  keeney.head.rotation.y += 0.1 * farewell
  face(keeney, { t: t + 19.88, smile: 0.055, details: { brow: 0.23, mouthPress: 0.1 } })
}

export function podBoardingStage() {
  const cabin = podCabinStage()
  const kacho = performer({
    id: 'prince-kacho',
    position: [0, 0, -3.11],
    royalCostume: 'twins-banquet',
  })
  const fugetsu = performer({
    id: 'prince-fugetsu',
    position: [0, 0, -3.11],
    royalCostume: 'twins-banquet',
  })
  const keeney = performer({ id: 'keeney', position: [-0.31, 0.13, -3.69], heading: 0.08 })
  for (const who of [kacho, fugetsu, keeney])
    earpieces(who).forEach((piece) => (piece.visible = true))
  cabin.scene.add(kacho.root, fugetsu.root, keeney.root)
  return { cabin, twins: { kacho, fugetsu }, keeney }
}

export function poseBoarding(t: number, stage: ReturnType<typeof podBoardingStage>) {
  stage.cabin.pose(t)
  acts(t, stage)
}

export function boardingFrame(t: number, camera: THREE.PerspectiveCamera) {
  camera.up.set(0, 1, 0)
  if (t < 16.75) {
    const drift = ease(11.5, 16.75, t)
    const showsStep = arc(t, [15.35, 15.7, 16.38, 16.67])
    camera.position.set(1.4 - 0.12 * drift, 1.04 + 0.12 * drift, -0.3 + 0.11 * drift)
    camera.lookAt(-0.134, 1.16 - 0.13 * showsStep, -2.3 + 0.2 * drift)
    camera.fov = 58
  } else {
    const drift = ease(16.75, 20, t)
    camera.position.set(0.04 - 0.14 * drift, 1.46, -0.49 - 0.46 * drift)
    camera.lookAt(0.07 - 0.075 * drift, hatchY + 0.025, hatchZ)
    camera.fov = 52 - 4 * drift
  }
  camera.updateProjectionMatrix()
}
