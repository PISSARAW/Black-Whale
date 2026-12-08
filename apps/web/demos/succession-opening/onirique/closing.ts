import * as T from 'three'
import { openSea } from '$lib/voyage/water'
import { box, flat } from '../stage'
import {
  amber,
  cast,
  dream,
  ease,
  framed,
  hand,
  light,
  links,
  metal,
  mix,
  motes,
  ring,
  room,
  tube,
} from './sets'
import { fistBottom } from './closingLockdown'

export { benjaminLockdown } from './closingLockdown'

export function zodiacBriefing() {
  const { scene, key } = dream(0xa6cdd5, 0x151d27)
  key.intensity = 1.56
  room(scene, { floor: 0x272d37, wall: 0x30414d, z: -2.95 })
  const table = new T.Mesh(new T.CylinderGeometry(0.81, 0.8, 0.094, 64), metal(0x22414c, 0.68))
  table.position.set(0.13, 0.96, 0.08)
  scene.add(table)
  const dial = new T.Group()
  dial.add(ring(0.61, [0.13, 1.012, 0.08], { floor: true, thickness: 0.008 }))
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    const dash = box(
      [0.015, 0.009, 0.066],
      [0.13 + 0.55 * Math.sin(a), 1.013, 0.08 + 0.55 * Math.cos(a)],
      0xc29953,
    )
    dash.rotation.y = a
    dial.add(dash)
  }
  scene.add(dial)
  const leorio = cast(scene, 'leorio-paradinight', { at: [-0.84, 0, 0.24], yaw: 1.04 })
  const cheadle = cast(scene, 'cheadle-yorkshire', { at: [-0.12, 0, -0.87], yaw: 0.19 })
  const mizaistom = cast(scene, 'mizaistom-nana', { at: [0.67, 0, -1.07], yaw: -0.16 })
  const gel = cast(scene, 'gel', { at: [1.18, 0, -0.16], yaw: -0.64 })
  const impact: [number, number, number] = [-0.39, 1.007, 0.14]
  const impulse = ring(1, impact, { floor: true, thickness: 0.026, color: 0x85e2ff })
  scene.add(impulse)
  const contactLight = light(scene, [-0.39, 1.11, 0.14], 0x6fdcff)
  const strike = 32 / 24

  return framed(
    scene,
    {
      marks: [
        [0.31, 1.91, 2.26],
        [0.08, 1.73, 1.45],
        [-0.03, 1.49, 0.92],
      ],
      aims: [
        [-0.18, 1.46, 0],
        [-0.22, 1.35, 0.04],
        [-0.35, 1.06, 0.12],
      ],
      lens: 40,
    },
    (t) => {
      const prep = ease(t, 0.24, 0.92)
      const blow = ease(t, 1.04, strike)
      const recoil = ease(t, strike + 1 / 24, 1.6)
      const force = blow * (1 - 0.57 * recoil)
      leorio.play(t, 'idle', (figure) => {
        figure.torso.rotation.x += 0.34 * force
        figure.head.rotation.x += 0.16 * force
      })
      const wrist = leorio.joints.hands[1]
      const target: [number, number, number] = [
        mix(-0.49, impact[0], blow),
        mix(1.34 + 0.16 * prep, impact[1] + 0.117, blow) + 0.1 * recoil,
        mix(0.39, impact[2], blow),
      ]
      const weight = 0.45 + 0.55 * prep
      hand(leorio, 1, { to: target, weight, pose: 'fist' })
      if (blow > 0.92 && recoil < 0.2) {
        for (let pass = 0; pass < 3; pass++) {
          const bottom = fistBottom(wrist)
          if (!Number.isFinite(bottom)) break
          target[1] += impact[1] + 0.003 + 0.12 * recoil - bottom
          hand(leorio, 1, { to: target, pose: 'fist' })
        }
      }
      const pulse = ease(t, strike + 1 / 24, 1.57)
      impulse.visible = pulse > 0
      impulse.scale.setScalar(0.04 + 0.45 * pulse)
      contactLight.intensity = 14 * Math.sin(Math.PI * pulse * 0.72)
      for (const [actor, delay] of [
        [cheadle, 0.04],
        [mizaistom, 0.1],
        [gel, 0.15],
      ] as const) {
        actor.play(t)
        actor.rig.head.rotation.x += 0.19 * ease(t, strike + delay, 1.68 + delay)
      }
    },
  )
}

export function thresholdDoors(scene: T.Scene) {
  const opening = [-1, 1].map((sign) => {
    const leaf = new T.Group()
    leaf.position.set(sign * 0.92, 0, 2.45)
    leaf.add(
      box([1.826, 2.7, 0.14], [0, 1.35, 0], 0x3c3948),
      box([0.02, 2.62, 0.019], [-sign * 0.888, 1.35, 0.08], 0x685262),
      box([1.54, 0.031, 0.025], [0, 0.47, 0.08], 0x5f4853),
      box([1.54, 0.031, 0.025], [0, 2.23, 0.08], 0x5f4853),
    )
    for (const height of [0.6, 2.1]) {
      leaf.add(box([0.11, 0.13, 0.025], [-sign * 0.73, height, 0.087], 0xa5796b))
    }
    scene.add(leaf)
    return { leaf, sign }
  })
  return (time: number) => {
    const open = 0.16 + 0.84 * ease(time, 0, 0.82)
    opening.forEach(({ leaf, sign }) => {
      leaf.position.x = sign * mix(0.92, 2.66, open)
      leaf.visible = open < 0.999
    })
  }
}

export const lockOrder = [
  { z: -4.01, start: 1.19, seal: 1.79 },
  { z: -2.55, start: 2.38, seal: 3.13 },
  { z: -1.07, start: 3.66, seal: 4.5 },
]

export function crownOutline(at: [number, number, number], radius: number) {
  const points = Array.from({ length: 13 }, (_, i): [number, number, number] => {
    const y = [0, 0, 0.11, 0.44, 0.28, 0.59, 0.28, 0.44, 0.11, 0, 0, -0.04, 0][i]
    const path = [-0.51, -0.49, -0.43, -0.34, -0.17, 0, 0.17, 0.34, 0.43, 0.49, 0.51, 0, -0.51][i]
    return [at[0] + radius * path, at[1] + radius * y, at[2]]
  })
  return tube(points, { radius: 0.018, material: flat(amber) })
}

function ruinedCrown() {
  const crown = new T.Group()
  const brass = metal(0x996c39, 0.59)
  const rim = new T.Mesh(new T.CylinderGeometry(0.53, 0.48, 0.12, 64, 1, true), brass)
  brass.side = T.DoubleSide
  crown.add(rim, ring(0.49, [0, -0.052, 0], { floor: true, color: 0xd0a76e, thickness: 0.014 }))
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5
    const tooth = new T.Mesh(new T.ConeGeometry(0.126, 0.27 * (1 + (i % 3) * 0.2), 4), brass)
    tooth.position.set(0.489 * Math.sin(a), -0.19 - (i % 3) * 0.035, 0.489 * Math.cos(a))
    tooth.rotation.set(Math.PI, a, 0.15 * Math.sin(i * 5))
    if (i !== 3) crown.add(tooth)
  }
  return crown
}

export function crownBelow(
  options: { sinking?: boolean; releaseAt?: number; separateRisingLink?: boolean } = {},
) {
  const { scene, key, rim } = dream(0x8dbce3, 0x081725)
  scene.fog = new T.FogExp2(0x0b263e, 0.12)
  key.intensity = 1.83
  rim.color.setHex(0x638ac7)
  const clock = { value: 0 }
  const sea = openSea(clock, {
    span: 80,
    segments: 125,
    waveScale: { value: 0.061 },
    wakeScale: { value: 0 },
    daylight: { value: 0.003 },
  })
  const crown = ruinedCrown()
  crown.position.set(0, -1.38, -0.22)
  const filament = links(10)
  const rising = links(2)
  const cradle = tube(
    [
      [-0.93, -1.99, 0.1],
      [-0.67, -2.2, 0.17],
      [-0.27, -2.35, 0.19],
      [0.32, -2.33, 0.19],
      [0.68, -2.13, 0.14],
      [0.94, -1.9, 0.12],
    ],
    { radius: 0.013, material: flat(0xc69e67) },
  )
  const beam = light(scene, [-0.57, -0.36, 1.14], 0x91c1e9)
  beam.intensity = 8.2
  const fleckInk = new T.MeshBasicMaterial({
    color: 0xffcd86,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const fleck = new T.Mesh(new T.SphereGeometry(1, 16, 10), fleckInk)
  const warm = light(scene, [0.07, -0.95, 0.36], 0xe9b474)
  scene.add(sea, crown, filament.group, rising.group, cradle, fleck)
  const waterDust = motes(scene, 0x96aebe)
  const shot = framed(
    scene,
    {
      marks: [
        [0.38, 0.5, 2.79],
        [0.27, -1.02, 2.43],
        [0.11, -1.15, 2.43],
        [-0.31, -1.57, 2.71],
        [-0.25, -1.22, 2.99],
      ],
      aims: [
        [0, -0.29, 0],
        [0.05, -1.17, -0.2],
        [0.0, -1.38, -0.18],
        [0.04, -1.64, -0.11],
        [0.1, -1.24, -0.11],
      ],
      lens: 34,
      follow(mark, progress) {
        const notice = ease(progress, 0.35, 0.64) * (1 - ease(progress, 0.78, 0.96))
        const link = rising.group.children[0].position
        mark.aim.lerp(link, 0.71 * notice)
        mark.at.y += 0.24 * notice
        return mark
      },
    },
    (t) => {
      clock.value = t * 0.7
      sea.material.uniforms.submerged.value = ease(t, 0.52, 1.24)
      const glint = ease(t, 0, 0.19) * (1 - ease(t, 0.64, 1.18))
      const under = ease(t, 0.31, 0.95)
      fleck.position.set(0.13 - 0.18 * under, 0.062 - 0.91 * under, -0.37 + 0.57 * under)
      fleck.scale.set(0.2 - 0.11 * under, 0.012 + 0.004 * under, 0.047 - 0.023 * under)
      fleckInk.opacity = options.sinking ? 0 : 0.82 * glint
      warm.intensity = 0.2 + 5.9 * ease(t, 0.51, 0.89) * (1 - ease(t, 1.16, 2.07))
      crown.rotation.set(
        0.12 * Math.sin(t * 0.77),
        0.36 + t * 0.1,
        -0.18 + 0.07 * Math.sin(t * 0.69),
      )
      const releaseAt = options.releaseAt ?? 8.67
      const released = options.sinking ? ease(t, releaseAt, releaseAt + 1.7) : 0
      const descent = options.sinking ? 0.59 * ease(t, 0.69, 4.93) + 1.15 * released : 0
      crown.position.y = -1.38 - descent + 0.04 * Math.sin(t * 0.96)
      crown.rotation.z -= 0.28 * released
      crown.rotation.x += 0.23 * released
      filament.follow(new T.Vector3(0.37, crown.position.y + 0.02, 0.08), t * 0.62)
      const travel = options.sinking ? ease(t, 1.39, 5.19) : ease(t, 3.1, 7)
      rising.group.visible = !options.separateRisingLink && t >= (options.sinking ? 1.39 : 3.1)
      rising.follow(
        new T.Vector3(0.42 - 0.15 * travel, -1.66 + 1.41 * travel, 0.34 + 0.14 * travel),
        t * 0.83,
      )
      cradle.visible = !options.sinking && t > 2.48
      cradle.scale.x = 0.92 + 0.08 * Math.sin(t * 1.05) ** 2
      beam.intensity =
        7.65 + 0.65 * Math.sin(t * 2.1) + (options.sinking ? 5.1 * (1 - ease(t, 0.7, 1.66)) : 0)
      waterDust(t * 0.56)
    },
  )
  return { ...shot, crown }
}
