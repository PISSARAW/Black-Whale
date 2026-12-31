import { groundStride } from './physicalContact'
import * as THREE from 'three'
import { lockedShot } from './politicalCamera'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { ease, face, rising } from './cast'
import { arc, progress, walk, type MouthAt } from './passage'
import { reset } from './reunionActing'
import { touch } from './wormMotion'
import { lookingAt, shot, type Wing, v } from './justiceEnding'

export function twinsRoom(
  t: number,
  camera: THREE.PerspectiveCamera,
  { stage, mouthAt }: { stage: Wing; mouthAt: MouthAt },
) {
  const { kacho, fugetsu, kaiser, steiner, portal } = stage
  kaiser.root.visible = false
  steiner.root.visible = false
  reset(kacho, t)
  reset(fugetsu, t + 1.41)
  kacho.root.visible = true
  fugetsu.root.visible = t >= 54.25
  portal.door.visible = t >= 45 && t < 72
  portal.leaf.rotation.y = 1.72

  const enters = progress(t, [38.32, 43.62, 1.14])
  const checks = ease(44.01, 49.12, t)
  const listensAtDoor = arc(t, [48.54, 49.94, 51.21, 53.71])
  const sees = ease(54.24, 56.42, t)
  const goesToBed = progress(t, [97.0, 102.8, 1.28])
  const sits = ease(102.68, 104.12, t)
  const turnsOnBed = ease(104.6, 105.85, t)
  const collapse = ease(105.02, 105.64, t)
  const guides = arc(t, [102.36, 103.18, 105.58, 106.9])
  const excited = arc(t, [60.1, 62.2, 93, 97.9])
  const promise = arc(t, [84.6, 86.1, 89.82, 93.9])
  const trusts = arc(t, [87.45, 88.52, 91.35, 93.1])
  const grasps = arc(t, [85.2, 86.31, 91.55, 93.66])
  const startle = arc(t, [85.68, 86.51, 87.62, 89.22])
  const fears = ease(89.1, 94.45, t)
  const catches = arc(t, [100.7, 102.08, 105.62, 107.21])
  const checksBreath = ease(106.4, 108.19, t)
  const emerges = ease(54.25, 57.14, t)

  kacho.root.position.set(
    2.89 - 1.6 * enters - 0.05 * checks + 0.24 * goesToBed,
    0,
    -3.62 + 1.67 * enters - 0.16 * checks + 2.3 * goesToBed,
  )
  kacho.root.rotation.y = -0.79 - 1.36 * checks + 0.89 * sees - 0.21 * goesToBed + 0.15 * catches
  walk(
    kacho,
    enters * 2.31 + goesToBed * 2.05,
    arc(t, [38.32, 39.1, 42.8, 43.65]) + arc(t, [97.0, 98.1, 102.5, 103.4]),
  )
  const approaching = arc(t, [38.32, 39.05, 42.64, 43.66])
  const checkingFloor = arc(t, [38.58, 39.22, 39.51, 40.41])
  kacho.rig.figure.rotation.x += 0.065 * approaching
  kacho.rig.torso.rotation.y -= 0.047 * checkingFloor
  kacho.head.rotation.x += 0.11 * checkingFloor
  groundStride(kacho)
  stage.shadeKacho()
  kacho.rig.figure.rotation.x +=
    0.23 * checks * (1 - sees) + 0.13 * guides + 0.12 * catches + 0.2 * collapse - 0.13 * startle
  kacho.head.rotation.x +=
    0.26 * checks - 0.19 * sees + 0.31 * collapse + 0.074 * trusts + 0.07 * checksBreath
  kacho.head.rotation.y += 0.29 * collapse - 0.13 * trusts + 0.07 * fears
  kacho.head.rotation.z += 0.05 * trusts - 0.065 * checksBreath
  kacho.head.rotation.x += 0.068 * listensAtDoor
  kacho.head.rotation.z -= 0.086 * listensAtDoor
  kacho.rig.figure.rotation.x += 0.032 * listensAtDoor
  kacho.rig.torso.position.y += 0.01 * arc(t, [88.0, 88.45, 88.77, 89.68])
  face(kacho, {
    t: t + 0.46,
    smile: 0.1 * sees * (1 - excited) * (1 - collapse) + 0.13 * trusts * (1 - fears),
    look: -0.07 + 0.27 * trusts - 0.31 * catches,
    mouth: mouthAt('kacho'),
    details: {
      brow: 0.48 + 0.19 * checks - 0.12 * sees + 0.22 * fears + 0.17 * collapse,
      eye: 0.99 + 0.21 * startle,
      lift: 0.007 * startle,
      sweat: 0.45 * fears,
      mouthPress: 0.13 + 0.2 * fears,
      frown: 0.04 + 0.28 * checksBreath,
      gazeY: -0.011 * catches,
    },
  })

  fugetsu.root.position.set(
    0.33 + 0.22 * emerges + 0.53 * goesToBed + 0.22 * grasps,
    0,
    -2.52 + 0.89 * emerges + 1.07 * goesToBed - 0.11 * grasps,
  )
  fugetsu.root.rotation.y =
    1.33 * emerges - 0.78 * goesToBed + 1.02 * sits + (Math.PI / 2) * turnsOnBed
  walk(
    fugetsu,
    1.1 * emerges + 0.75 * goesToBed,
    0.82 * arc(t, [54.44, 55.5, 56.8, 57.14]) + arc(t, [97.1, 97.9, 102.4, 103.3]),
  )
  fugetsu.rig.figure.rotation.x += 0.52 * (1 - emerges) + 0.1 * excited
  fugetsu.rig.figure.position.y -= 0.25 * (1 - emerges)
  fugetsu.rig.figure.rotation.z += 0.1 * (1 - emerges)
  fugetsu.head.rotation.x -= 0.38 * (1 - emerges) + 0.13 * excited
  fugetsu.head.rotation.y += 0.5 * ease(55.78, 57.85, t) * (1 - sits)
  fugetsu.head.rotation.y += 0.26 * promise + 0.16 * trusts
  fugetsu.head.rotation.x -= 0.055 * promise + 0.04 * trusts
  fugetsu.head.rotation.z += 0.035 * promise
  const weakens = ease(91.8, 105.1, t)
  fugetsu.head.rotation.z += 0.077 * Math.sin((t - 60) * 1.45) * excited + 0.1 * collapse
  fugetsu.head.rotation.x += 0.17 * weakens
  fugetsu.rig.torso.position.y -= 0.023 * weakens
  fugetsu.rig.arms[0].rotation.x -= (0.47 + 0.09 * Math.sin(t * 3.2)) * excited
  fugetsu.rig.arms[1].rotation.x -= (0.32 + 0.1 * Math.cos(t * 2.6)) * excited
  fugetsu.rig.arms[0].getObjectByName('elbow-left')!.rotation.x -= 0.54 * excited
  fugetsu.rig.arms[1].getObjectByName('elbow-right')!.rotation.x -= 0.53 * excited
  if (sits > 0) {
    rising(fugetsu, 1 - sits, [0, 1])
    const seatedPelvis = v(1.045, 0.56, -0.52)
    const lyingPelvis = v(0.42, 0.57, 0.115)
    const hips = fugetsu.rig.pelvis.getWorldPosition(v())
    seatedPelvis.lerp(lyingPelvis, turnsOnBed)
    const target = hips.clone().lerp(seatedPelvis, sits)
    fugetsu.rig.figure.rotation.x -= 1.545 * collapse
    fugetsu.rig.figure.rotation.z += 0.11 * collapse * (1 - collapse)
    fugetsu.head.rotation.x += 0.19 * collapse
    fugetsu.rig.legs.forEach((leg, i) => {
      const lifts = ease(104.05 + 0.22 * i, 105.72 + 0.18 * i, t)
      leg.rotation.x += (1.32 * lifts - 0.05 * collapse) * sits
      fugetsu.rig.knees[i].rotation.x -= 1.47 * lifts * sits
    })
    fugetsu.root.position.add(target.sub(fugetsu.rig.pelvis.getWorldPosition(v())))
    const { feet, knees } = humanJointSlots(fugetsu.rig)
    fugetsu.rig.legs.forEach((leg, i) => {
      const lift = ease(104.13 + 0.12 * i, 104.78 + 0.1 * i, t)
      const sweep = ease(104.72 + 0.1 * i, 106.18 + 0.1 * i, t)
      const foot = v(1.41, 0.062 + 0.48 * lift, -0.52 + (i ? 0.107 : -0.107))
      foot.lerp(v(0.42 + (i ? -0.1 : 0.1), 0.55, -0.63), sweep)
      reachHumanLimb({ root: leg, hinge: knees[i], end: feet[i] }, foot, {
        weight: 0.94 * ease(103.43, 104.06, t) * (1 - ease(106.1, 106.7, t)),
        pole: v(1.52 - 0.91 * sweep, 0.47 + 0.27 * lift, -0.5 - 0.14 * sweep + (i ? 0.1 : -0.1)),
      })
    })
    const brace = arc(t, [102.7, 103.58, 105.28, 105.82])
    touch(fugetsu, 0, {
      point: v(0.84, 0.535, -0.24),
      amount: 0.98 * brace,
      fingers: v(-0.55, -0.09, 0.83),
      palm: v(0, -0.99, 0),
      pole: v(0.9, 0.76, -0.3),
      pose: 'guard',
    })
  }
  const upperArm = fugetsu.rig.arms[1].localToWorld(v(0.044, -0.062, 0.033))
  touch(kacho, 0, {
    point: upperArm,
    amount: 0.985 * Math.max(guides, catches),
    fingers: v(-0.28, -0.56, -0.78),
    palm: v(-0.81, -0.1, 0.44),
    pole: v(1.43, 0.95, 0.41),
    pose: 'guard',
  })
  const nearKacho = kacho.rig.arms[1]!.getWorldPosition(v())
  const nearFugetsu = fugetsu.rig.arms[0]!.getWorldPosition(v())
  const reachAxis = nearKacho.clone().sub(nearFugetsu).setY(0).normalize()
  const gripPoint = nearKacho
    .clone()
    .lerp(nearFugetsu, 0.47)
    .add(v(0, -0.27, 0.14))
  touch(kacho, 1, {
    point: gripPoint,
    amount: 0.98 * grasps,
    fingers: reachAxis
      .clone()
      .negate()
      .add(v(0, -0.64, 0)),
    palm: v(0.12, -0.3, 0.95),
    pole: nearKacho.clone().add(v(0.11, -0.29, -0.06)),
    pose: 'relaxed',
  })
  const heldWrist = humanJointSlots(kacho.rig).hands[1]!.getWorldPosition(v())
  touch(fugetsu, 0, {
    point: heldWrist
      .clone()
      .addScaledVector(reachAxis, -0.05)
      .add(v(0, 0.018, 0.024)),
    amount: 0.99 * grasps,
    fingers: reachAxis.clone().add(v(0, -0.23, -0.27)),
    palm: v(-0.08, -0.28, -0.94),
    pole: nearFugetsu.clone().add(v(-0.15, -0.29, 0.061)),
    pose: 'book',
  })
  face(fugetsu, {
    t,
    smile: (0.64 * excited + 0.27 * promise + 0.13 * trusts) * (1 - 0.97 * collapse),
    look: 0.39 + 0.24 * promise + 0.2 * trusts - 0.39 * weakens,
    mouth: mouthAt('fugetsu'),
    details: {
      brow: 0.14 + 0.085 * excited - 0.24 * promise,
      eye: Math.max(0.03, 0.93 + 0.25 * promise - 0.15 * weakens - 1.06 * collapse),
      lift: 0.007 * promise,
      mouthPress: 0.03,
      mouthWidth: 0.42 * promise,
      teeth: 0.43 * promise,
      tears: 0.98 * promise,
      pallor: 0.31 * promise,
    },
  })
  for (const side of [-1, 1]) {
    const tear = fugetsu.head.getObjectByName(`expression-tear-${side}`) as THREE.Mesh | undefined
    if (!tear) continue
    const depth = Number(tear.userData.promiseDepth ?? tear.position.z)
    tear.userData.promiseDepth = depth
    tear.position.z = depth + 0.011
    tear.scale.set(1.38, 2.7 + 0.34 * promise, 0.65)
    ;(tear.material as THREE.MeshBasicMaterial).color.setHex(0x87b6da)
  }

  if (t < 45) shot(camera, v(3.27, 1.75, -0.63), { target: v(1.4, 1.04, -2.3), fov: 55 })
  else if (t < 54) {
    const investigates = ease(45.15, 53.47, t)
    const opening = portal.door.getWorldPosition(v()).add(v(0.18, 0.38, -0.025))
    const faceAndDoor = lookingAt(kacho, 0.25).lerp(opening, 0.43)
    shot(
      camera,
      v(-1.17 - 0.18 * investigates, 1.5 - 0.098 * investigates, -1.09 + 0.048 * investigates),
      { target: faceAndDoor, fov: 51.5 - 2.0 * investigates },
    )
  } else if (t < 61)
    shot(camera, v(2.08, 1.01, -0.78), {
      target: lookingAt(fugetsu, 0.12).lerp(lookingAt(kacho), 0.25),
      fov: 51,
    })
  else if (t < 72) {
    const p = ease(61, 71.9, t)
    const head = fugetsu.head.getWorldPosition(v())
    shot(camera, head.clone().add(v(1.11 - 0.14 * p, 0.025, 0.49 + 0.11 * p)), {
      target: head.add(v(0, -0.089, 0)),
      fov: 40,
    })
  } else if (t < 83)
    shot(camera, v(2.62, 1.54, -0.53), {
      target: lookingAt(fugetsu).lerp(lookingAt(kacho), 0.46),
      fov: 46,
    })
  else if (t >= 85.75 && t < 86.55) {
    const front = heldWrist.clone().lerp(fugetsu.head.getWorldPosition(v()), 0.065)
    shot(camera, front.clone().add(v(0.21, 0.22, 0.62)), { target: front, fov: 37 })
  } else if (t < 89.6)
    shot(camera, v(1.93 - 0.13 * ease(83, 89.6, t), 1.48, -1.82), {
      target: lookingAt(fugetsu, 0.045).lerp(lookingAt(kacho, 0.07), 0.12 * trusts),
      fov: 39,
    })
  else if (t < 94.15)
    shot(camera, v(0.52, 1.49, -0.74), { target: lookingAt(kacho, 0.055), fov: 37 })
  else if (t < 97)
    shot(camera, v(2.04, 1.55, -0.79), {
      target: lookingAt(kacho, 0.12).lerp(lookingAt(fugetsu, 0.14), 0.46),
      fov: 43,
    })
  else if (t < 102.6)
    lockedShot(camera, { from: [2.83, 1.61, 0.69], at: [0.64, 1.04, -0.74], fov: 48 })
  else if (t < 107.25)
    shot(camera, v(2.34 - 0.17 * checksBreath, 1.68, -1.52), {
      target: v(0.82, 1.02 - 0.19 * collapse, -0.18),
      fov: 51,
    })
  else {
    const quietens = ease(107.25, 110.8, t)
    shot(camera, v(1.07 - 0.1 * quietens, 1.39, 1.55), {
      target: lookingAt(kacho, 0.095),
      fov: 42 - 2 * quietens,
    })
  }
}
