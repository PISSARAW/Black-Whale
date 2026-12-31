import * as T from 'three'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { contactPatch } from './contact'
import { box, cameraTrack, stage } from '../stage'
import { cast, dream, ease, light, mix } from './sets'
import { corridor } from './passages'
import { crownOutline, lockOrder, thresholdDoors } from './closing'

export function fistBottom(wrist: T.Object3D) {
  wrist.updateWorldMatrix(true, true)
  let bottom = Infinity
  const point = new T.Vector3()
  wrist.traverseVisible((part) => {
    if (!(part instanceof T.Mesh)) return
    const paints = Array.isArray(part.material) ? part.material : [part.material]
    if (paints.every((paint) => !paint.visible)) return
    const vertices = part.geometry.getAttribute('position')
    for (let i = 0; i < vertices.count; i++) {
      part.getVertexPosition(i, point).applyMatrix4(part.matrixWorld)
      bottom = Math.min(bottom, point.y)
    }
  })
  return bottom
}

function bulkheads(scene: T.Scene) {
  const brass = new T.Color(0xf4b679)
  const alert = new T.Color(0xfe2935)
  return lockOrder.map(({ z, start, seal }) => {
    const leaves = [-1, 1].map((sign) => {
      const door = new T.Group()
      door.position.z = z
      door.add(
        box([1.62, 2.61, 0.14], [0, 1.305, 0], 0x4c3b48),
        box([0.045, 2.59, 0.019], [-sign * 0.77, 1.305, -0.074], 0x9b6b68),
        box([1.55, 0.077, 0.035], [0, 0.66, -0.079], 0x725158),
        box([1.55, 0.057, 0.035], [0, 1.95, -0.079], 0x634756),
      )
      scene.add(door)
      return { door, sign }
    })
    scene.add(box([3.68, 0.21, 0.22], [0, 2.72, z], 0x745351))
    const strip = box([0.94, 0.102, 0.058], [0, 2.67, z - 0.155], 0xf3b778)
    const lamp = light(scene, [0, 2.5, z - 0.53], 0xf3b778)
    const slit = new T.Mesh(
      new T.PlaneGeometry(0.038, 1.81),
      new T.MeshBasicMaterial({
        color: 0x7bb5db,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    )
    slit.position.set(0, 1.42, z - 0.112)
    scene.add(strip, slit)
    return (t: number) => {
      const shut = ease(t, start, seal)
      const red = ease(t, start - 0.13, start + 0.2)
      leaves.forEach(({ door, sign }) => {
        door.position.x = sign * mix(2.07, 0.813, shut)
      })
      slit.scale.x = 2.25 * (1 - shut) + 0.02
      slit.material.opacity = 0.43 * ease(t, start - 0.54, start - 0.12) * (1 - shut)
      strip.material.emissive.copy(brass).lerp(alert, red)
      strip.material.emissiveIntensity = 0.55 + 0.72 * red
      lamp.color.copy(brass).lerp(alert, red)
      lamp.intensity = 4.1 + 4.4 * red
    }
  })
}

function footstepsSmoke(
  scene: T.Scene,
  steps: readonly { end: number; x: number; z: number; side: number }[],
) {
  const mask = document.createElement('canvas')
  mask.width = mask.height = 96
  const paint = mask.getContext('2d')!
  for (const [x, y, radius, alpha] of [
    [35, 54, 25, 0.54],
    [54, 47, 29, 0.57],
    [63, 39, 20, 0.44],
    [43, 29, 16, 0.29],
  ]) {
    const plume = paint.createRadialGradient(x, y, 0, x, y, radius)
    plume.addColorStop(0, `rgba(255,255,255,${alpha})`)
    plume.addColorStop(0.48, `rgba(255,255,255,${alpha * 0.5})`)
    plume.addColorStop(1, 'rgba(255,255,255,0)')
    paint.fillStyle = plume
    paint.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }
  const map = new T.CanvasTexture(mask)
  const plumes = steps.flatMap((step) =>
    [0, 1, 2].map((wisp) => {
      const material = new T.SpriteMaterial({
        map,
        color: 0xe6c6b8,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
      const plume = new T.Sprite(material)
      plume.center.set(0.48, 0.28)
      scene.add(plume)
      return { step, plume, wisp }
    }),
  )
  return (time: number) => {
    for (const { step, plume, wisp } of plumes) {
      const elapsed = time - step.end + 1 / 24 - wisp * 0.044
      const life = elapsed / (0.53 + 0.045 * wisp)
      plume.visible = life > 0 && life < 1
      if (!plume.visible) continue
      const side = step.side === 0 ? -1 : 1
      plume.position.set(
        step.x + side * (0.019 + life * (0.11 + 0.044 * wisp)),
        0.023 + life * (0.075 + 0.04 * wisp),
        step.z - 0.051 - life * (0.095 + 0.035 * wisp),
      )
      plume.scale.set(0.145 + life * 0.34, 0.103 + life * 0.255, 1)
      plume.material.rotation = side * (0.17 + 0.34 * life) + wisp * 0.32
      plume.material.opacity = 0.46 * ease(life, 0, 0.17) * (1 - ease(life, 0.19, 1))
    }
  }
}

export function benjaminLockdown() {
  const { scene, key } = dream(0xe2ac77, 0x2d1922)
  key.intensity = 1.17
  const lamps = corridor(scene, { wall: 0x514050, light: 0xdca072 })
  const doors = bulkheads(scene)
  const enter = thresholdDoors(scene)
  const prince = cast(scene, 'prince-benjamin', { at: [-0.32, 0, -0.89] })
  const guards = [-1, 1].flatMap((side) =>
    Array.from({ length: 4 }, (_, index) => {
      const guard = cast(scene, index % 2 ? 'babimyna' : 'royal-army-soldier', {
        at: [side * 1.61, 0, -0.83 - index * 0.92],
        yaw: -side * 1.53,
        guard: true,
      })
      return { guard, side, index }
    }),
  )
  const shadow = contactPatch(scene, { width: 0.79, depth: 0.7, alpha: 0.57 })
  const boots = prince.joints.feet.map((foot) => foot.getWorldQuaternion(new T.Quaternion()))
  const steps = [
    { start: 0.21, end: 0.91, side: 0, x: -0.41, z: -0.44 },
    { start: 1.02, end: 1.71, side: 1, x: -0.11, z: 0.01 },
    { start: 1.89, end: 2.67, side: 0, x: -0.48, z: 0.46 },
    { start: 2.79, end: 3.42, side: 1, x: -0.21, z: 0.63 },
    { start: 3.88, end: 4.41, side: 0, x: -0.91, z: 0.52 },
    { start: 4.45, end: 4.95, side: 1, x: -0.89, z: 0.19 },
  ]
  const smoke = footstepsSmoke(scene, steps.slice(0, 4))
  const bevel = crownOutline([0, 1.21, -0.94], 1.21)
  bevel.visible = false
  scene.add(bevel)
  const cue = light(scene, [0, 2.08, -0.72], 0xf29367)
  const faceLight = light(scene, [-0.41, 1.93, 1.76], 0xf6c29d)
  faceLight.intensity = 4.2
  const approach = cameraTrack(
    [
      [0, 1.66, 3.48],
      [-0.09, 1.58, 2.71],
      [-0.1, 1.57, 2.53],
      [-0.03, 1.57, 2.83],
      [0.25, 1.56, 3.58],
    ],
    [
      [0, 1.04, -0.81],
      [-0.24, 1.02, -0.65],
      [-0.23, 1.04, -0.56],
      [-0.18, 1.46, -0.42],
      [0, 1.47, -0.96],
    ],
  )
  const shot = stage(
    scene,
    {
      camera: [0, 1.63, 3.48],
      target: [0, 1.61, 2.46],
      lens: 50,
      track(progress) {
        const mark = approach(progress)
        const walk = ease(progress, 0.21, 0.37) * (1 - ease(progress, 0.63, 0.77))
        mark.aim.y -= 0.12 * walk
        mark.at.z += 0.31 * walk
        return mark
      },
    },
    (t) => {
      enter(t)
      smoke(t)
      shot.lens = mix(52, 41, ease(t, 3.78, 4.93))
      const plants = [new T.Vector3(-0.43, 0.05, -0.87), new T.Vector3(-0.17, 0.05, -1.02)]
      let lift = 0
      for (const { start, end, side, x, z } of steps) {
        const travel = ease(t, start, end)
        const swing = 0.112 * Math.sin(Math.PI * travel)
        plants[side].lerp(new T.Vector3(x, 0.05 + swing, z), travel)
        lift = Math.max(lift, swing)
      }
      const center = plants[0].clone().lerp(plants[1], 0.5)
      const stop = ease(t, 3.17, 3.6)
      const turn = ease(t, 3.79, 4.6)
      const notice = ease(t, 3.42, 3.93)
      prince.root.position.set(center.x, -0.032 - 0.09 * lift, center.z - 0.051)
      prince.root.rotation.y = -0.49 * turn
      prince.play(t, 'idle', (rig) => {
        const swing = (plants[0].z - plants[1].z) * (1 - 0.55 * stop)
        rig.torso.rotation.y += 0.42 * swing
        rig.figure.rotation.x += 0.075 + 0.33 * lift
        rig.arms[0].rotation.x += 0.65 * swing
        rig.arms[1].rotation.x -= 0.65 * swing
        rig.head.rotation.y -= 0.18 * ease(t, 1.04, 2.06) + 0.23 * notice
        rig.head.rotation.x -= 0.11 * stop
      })
      prince.face(t, { eye: 0.91, gaze: -0.021 * notice, brow: 0.18 + 0.23 * stop })
      prince.joints.feet.forEach((foot, index) => {
        reachHumanLimb(
          { root: prince.rig.legs[index], hinge: prince.rig.knees[index], end: foot },
          plants[index],
          { pole: plants[index].clone().add(new T.Vector3(-0.1 * turn, 0.45, 0.46)) },
        )
        const upright = new T.Quaternion().setFromAxisAngle(
          new T.Vector3(0, 1, 0),
          prince.root.rotation.y,
        )
        foot.quaternion.copy(
          foot
            .parent!.getWorldQuaternion(new T.Quaternion())
            .invert()
            .multiply(upright)
            .multiply(boots[index]),
        )
      })
      shadow.position.set(center.x, 0.014, center.z)
      guards.forEach(({ guard, side, index }) => {
        const attention = ease(t, 0.42 + index * 0.74 + 0.16 * side, 1.37 + index * 0.74)
        guard.play(t * 0.31 + index * 0.17)
        guard.rig.head.rotation.y += side * 0.31 * attention
        guard.rig.torso.rotation.y += side * 0.11 * attention
      })
      lamps.forEach((lamp) => {
        const z = lamp.position.z
        const delay = z > -1.6 ? 3.54 : z > -3.05 ? 2.24 : 1.07
        const trigger = ease(t, delay, delay + 0.3)
        lamp.material.emissive.setHex(0xdc985f).lerp(new T.Color(0xe33036), trigger)
        lamp.material.emissiveIntensity = 0.59 + 0.59 * trigger
      })
      doors.forEach((close) => close(t))
      bevel.visible = t > 4.21
      bevel.geometry.setDrawRange(
        0,
        3 * Math.floor((bevel.geometry.index!.count * ease(t, 4.21, 4.72)) / 3),
      )
      bevel.scale.setScalar(0.97 + 0.03 * ease(t, 4.67, 5.2))
      cue.intensity = 0.1 + 5.9 * ease(t, 4.58, 5.28)
    },
  )
  return shot
}
