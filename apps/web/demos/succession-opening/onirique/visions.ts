import * as T from 'three'
import { createVisitHatsuModel } from '@black-whale/clash/visitHatsuModel'
import { openSea } from '$lib/voyage/water'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { escapePodAtSea } from '../../without-you-opening/launchBaySet'
import { box, flat, receiveLight, type CameraMark } from '../stage'
import { cast, dream, ease, framed, hand, light, metal, mix, oval, ring } from './sets'

function mirror(scene: T.Scene) {
  const x = 0.65,
    y = 1.65,
    z = -0.47
  const rim = ring(0.63, [x, y, z], { thickness: 0.025 })
  rim.scale.y = 1.25
  const opaque = new T.Mesh(new T.PlaneGeometry(7, 4.2), metal(0x302637))
  opaque.position.set(0, 1.9, z - 0.96)
  const mask = new T.Shape()
  mask.moveTo(-2.2, -1.7)
  mask.lineTo(1.7, -1.7)
  mask.lineTo(1.7, 1.42)
  mask.lineTo(-2.2, 1.42)
  mask.closePath()
  const hole = new T.Path()
  hole.absellipse(0, 0, 0.62, 0.78, 0, Math.PI * 2, true)
  mask.holes.push(hole)
  const surround = new T.Mesh(new T.ShapeGeometry(mask, 54), metal(0x412d3d, 0.06))
  surround.position.set(x, y, z - 0.013)
  const glass = new T.Mesh(
    new T.CircleGeometry(0.622, 64),
    new T.MeshBasicMaterial({
      color: 0x667895,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    }),
  )
  glass.scale.y = 1.25
  glass.position.set(x, y, z - 0.004)
  scene.add(opaque, surround, rim, glass)
}

export function camillaMirror() {
  const { scene, key } = dream(0xedc691, 0x1e1522)
  key.intensity = 1.3
  mirror(scene)
  scene.add(box([8, 0.09, 7], [0, -0.045, 0.2], 0x38303a))
  const camilla = cast(scene, 'prince-camilla', { at: [-0.4, 0, 0.38], yaw: 2.22 })
  const double = cast(scene, 'prince-camilla', { at: [0.67, 0.04, -0.77], yaw: -0.19 })
  const cat = createVisitHatsuModel(T, { model: 'cats-name', anchor: 'floor' })
  cat.fit({ height: 1.55, width: 1.23 })
  receiveLight(cat.root)
  scene.add(cat.root)
  const glimmer = light(scene, [0.7, 1.86, -0.19], 0x91b3da)
  const gaze = new T.Vector3()
  return framed(
    scene,
    {
      marks: [
        [-0.66, 1.62, 2.38],
        [-0.65, 1.62, 2.24],
        [-0.19, 1.64, 1.93],
        [0.07, 1.66, 1.61],
        [0.28, 1.68, 1.48],
      ],
      aims: [
        [0.08, 1.6, -0.04],
        [0.06, 1.62, -0.09],
        [0.43, 1.65, -0.42],
        [0.61, 1.69, -0.74],
        [0.65, 1.73, -0.84],
      ],
      lens: 34,
      follow(mark, progress) {
        const cross = ease(progress, 0.25, 0.66)
        mark.aim.lerp(gaze.clone().add(new T.Vector3(0, -0.09, 0)), 0.72 * cross)
        return mark
      },
    },
    (t) => {
      const blink = ease(t, 0.56, 0.94)
      const turn = ease(t, 0.92, 1.56)
      const leave = ease(t, 3.96, 4.48)
      const wake = ease(t, 3.45, 3.7)
      const loom = ease(t, 3.52, 4.25)
      camilla.root.position.set(-0.4 - 2.95 * leave, 0, 0.38 + 0.39 * leave)
      camilla.root.rotation.y = mix(2.22, 4.88, turn)
      camilla.play(t * 0.32, 'idle')
      const looks = ease(t, 0.21, 0.86) * (1 - ease(t, 1.09, 1.63))
      camilla.rig.torso.rotation.z -= 0.06 * ease(t, 0.81, 1.16)
      camilla.rig.head.rotation.y -= 0.2 * (1 - turn) + 0.12 * looks
      camilla.rig.head.rotation.x += 0.1 * blink
      camilla.face(t, { eye: 0.79 - 0.73 * blink * (1 - turn), brow: 0.043, gaze: -0.009 * looks })
      double.play(Math.max(0, t - 0.14) * 0.32)
      double.rig.head.rotation.x += 0.19 - 0.24 * wake
      double.rig.head.rotation.z -= 0.09 * (1 - wake)
      double.face(t, { eye: 0.015 + 0.91 * wake, brow: -0.27 * wake, mouthPress: 0.15 })
      double.rig.head.getWorldPosition(gaze)
      cat.root.visible = t > 3.42
      cat.root.position.set(0.58 + 0.29 * loom, 0.99 + 0.52 * loom, -1.76)
      cat.root.rotation.set(0.061 - 0.14 * loom, 0.21 - 0.35 * loom, -0.082 * loom)
      glimmer.intensity = 1.38 + 2.9 * wake + 1.25 * loom
    },
  )
}

function fingertip(model: ReturnType<typeof cast>, side: 0 | 1) {
  const wrist = model.joints.hands[side]
  const finger = humanHandRig(wrist)?.fingers[1].distal
  return (
    finger?.localToWorld(new T.Vector3(0, -0.013, 0)) ?? wrist.getWorldPosition(new T.Vector3())
  )
}

function followSisters(
  mark: CameraMark,
  gesture: { reach: T.Vector3; echo: T.Vector3; progress: number },
) {
  const { reach, echo, progress } = gesture
  const dive = ease(progress, 0.05, 0.43)
  const release = ease(progress, 0.48, 0.79)
  const hold = ease(progress, 0.78, 1)
  const point = reach.clone().lerp(echo, 0.39 + 0.61 * release)
  point.y += 0.1 * (1 - release)
  const near = point
    .clone()
    .add(new T.Vector3(0.26 - 0.47 * release, 0.8 - 0.45 * release, 1.74 - 0.49 * release))
  near.x += 0.19 * Math.sin(progress * Math.PI)
  near.y += 0.17 * hold
  return {
    at: mark.at.lerp(near, dive),
    aim: mark.aim.lerp(point, dive).add(new T.Vector3(0.16 * hold, 0.13 * hold, 0)),
    up: new T.Vector3(-0.052 * Math.sin(Math.PI * progress), 1, 0).normalize(),
  }
}

export function sistersReflection() {
  const { scene, key } = dream(0x94b7e5, 0x102231)
  key.intensity = 1.36
  scene.fog = new T.FogExp2(0x172d47, 0.025)
  const time = { value: 0 }
  const sea = openSea(time, {
    span: 110,
    segments: 140,
    waveScale: { value: 0.068 },
    wakeScale: { value: 0 },
    daylight: { value: 0 },
  })
  const pod = escapePodAtSea()
  pod.scale.setScalar(0.54)
  pod.rotation.y = -0.14
  const fugetsu = cast(scene, 'prince-fugetsu', { at: [-0.79, 0.34, -0.03], yaw: 0.86 })
  const reflection = cast(scene, 'prince-kacho', { at: [0.52, 0.83, 0.48], yaw: -0.67 })
  reflection.root.scale.y *= -0.55
  const waterline = new T.Plane(new T.Vector3(0, -1, 0), 0.05)
  reflection.root.traverse((node) => {
    if (!(node instanceof T.Mesh) || Array.isArray(node.material)) return
    const m = node.material.clone()
    if ('color' in m && m.color instanceof T.Color) m.color.lerp(new T.Color(0x526fa1), 0.68)
    m.transparent = true
    m.opacity = 0.69
    m.clippingPlanes = [waterline]
    m.depthTest = false
    m.depthWrite = false
    node.material = m
    node.renderOrder = 10
  })
  const hatch = new T.Group()
  const flange = ring(0.37, [0, 0, 0], { thickness: 0.033, color: 0x62697c })
  const seal = new T.Mesh(new T.CircleGeometry(0.358, 48), flat(0x1d2534))
  seal.position.z = -0.021
  hatch.add(flange, seal)
  hatch.rotation.x = -0.35
  fugetsu.rig.legs.forEach((leg) => (leg.visible = false))
  const moon = oval([8, 5.75, -31], [0.82, 0.82, 0.16], flat(0xc8d7e8))
  const wake = ring(0.47, [0.09, 0.042, 0.28], { color: 0x7d9ec2, floor: true, thickness: 0.009 })
  scene.add(sea, pod, moon, wake, hatch)
  const reach = new T.Vector3()
  const echo = new T.Vector3()
  const contact = ring(0.067, [0, 0.052, 0], { floor: true, color: 0x9caec7, thickness: 0.003 })
  scene.add(contact)
  return framed(
    scene,
    {
      marks: [
        [0.87, 2.0, 4.47],
        [0.27, 1.73, 4.12],
        [0.43, 1.19, 3.41],
      ],
      aims: [
        [-0.44, 0.77, -0.13],
        [-0.27, 0.61, 0.15],
        [0.18, 0.13, 0.18],
      ],
      lens: 39,
      follow: (mark, progress) => followSisters(mark, { reach, echo, progress }),
    },
    (t) => {
      time.value = t * 0.6
      const leave = ease(t, 2.69, 5.27)
      const offered = ease(t, 0.33, 2.18)
      const slip = ease(t, 2.82, 4.12)
      const answer = ease(t, 0.93, 2.63)
      const bob = 0.052 * Math.sin(t * 2.35)
      pod.position.set(-1.86 - 2.37 * leave, -0.52 + bob, -0.7)
      hatch.position.set(-1.0 - 2.37 * leave, 0.54 + bob, 0.28)
      fugetsu.root.position.set(-1.06 - 2.37 * leave, -0.21 + bob, 0.41)
      fugetsu.play(t, 'seated', (rig) => {
        rig.figure.rotation.z = -0.27 - 0.47 * offered + 0.36 * slip
        rig.figure.rotation.x = 0.18 * offered - 0.15 * slip
        rig.legs.forEach((leg, i) => {
          leg.rotation.x = -1.14 + i * 0.12
          rig.knees[i].rotation.x = 1.58
        })
      })
      fugetsu.rig.head.rotation.x += 0.17 + 0.32 * offered
      hand(fugetsu, 1, {
        to: [
          -0.64 + 0.71 * offered - 0.19 * slip - 2.37 * leave,
          0.76 - 0.42 * offered + 0.19 * slip + bob,
          0.67 + 0.16 * offered,
        ],
        pose: 'relaxed',
      })
      reach.copy(fingertip(fugetsu, 1))
      reflection.play(t * 0.65)
      reflection.root.rotation.z = 0.13 * Math.sin(t * 2.34)
      reflection.rig.head.rotation.x += 0.27
      hand(reflection, 0, {
        to: [0.29 - 0.42 * answer, -0.29 + 0.23 * answer, 0.77 + 0.07 * answer],
        weight: 0.34 + 0.66 * answer,
        pose: 'relaxed',
      })
      echo.copy(fingertip(reflection, 0))
      const ripple = ease(t, 2.16, 3.47)
      contact.position.set(0.5 * (reach.x + echo.x), 0.052, 0.5 * (reach.z + echo.z))
      contact.scale.setScalar(0.07 + 3.9 * ripple)
      contact.visible = t >= 2.16 && t < 3.64
      wake.scale.setScalar(0.61 + 2.78 * ease(t, 0, 1.95))
      wake.visible = t < 1.6
    },
  )
}
