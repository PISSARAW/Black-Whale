import * as T from 'three'
import { actor, box, flat, receiveLight } from '../stage'
import {
  amber,
  cast,
  dream,
  ease,
  framed,
  hand,
  light,
  metal,
  motes,
  oval,
  ring,
  room,
  tube,
} from './sets'
import type { Point } from '../../../src/lib/scenery/princes/shots'
import { chalkMatch } from './majority'

function cradle(scene: T.Scene, at: Point) {
  const cot = new T.Group()
  const cloth = metal(0xe4d6c6, 0.02)
  const hood = new T.Group()
  const folded = metal(0xb69b87, 0.04)
  for (let pleat = 0; pleat < 4; pleat++) {
    hood.add(
      oval([-0.16, 0.652 + 0.018 * pleat, -0.216], [0.226 - 0.023 * pleat, 0.031, 0.045], folded),
    )
  }
  cot.add(
    oval([0, 0.54, 0], [0.44, 0.125, 0.31], cloth),
    oval([0, 0.63, 0], [0.36, 0.033, 0.23], metal(0xb6977c, 0)),
    hood,
  )
  const trim = ring(0.35, [0, 0.64, 0], { floor: true })
  trim.scale.x = 1.24
  trim.scale.y = 0.87
  cot.add(
    trim,
    box([0.07, 0.42, 0.07], [-0.25, 0.25, 0], 0x725336),
    box([0.07, 0.42, 0.07], [0.25, 0.25, 0], 0x725336),
  )
  const baby = actor(scene, { id: 'prince-woble', position: [0, 0, 0], pose: 'held' })
  receiveLight(baby.root)
  baby.root.rotation.z = 0.32
  baby.root.rotation.x = -0.22
  baby.root.scale.multiplyScalar(0.66)
  cot.add(baby.root)
  cot.position.set(...at)
  scene.add(cot)
  const rest = cot.worldToLocal(baby.head.getWorldPosition(new T.Vector3()))
  baby.root.position.set(-0.219, 0.721, 0.031).sub(rest)
  return { cot, baby }
}

export function branchDrawing(
  scene: T.Scene,
  options: { at: Point; dark?: boolean; land?: boolean },
) {
  const relative: Point[][] = [
    [
      [0, 0, 0],
      [0, 0, -0.32],
      [0.03, 0, -0.7],
      [0.03, 0, -1.23],
    ],
    [
      [0, 0, -0.3],
      [-0.31, 0, -0.58],
      [-0.66, 0, -0.76],
      [-0.98, 0, -0.8],
    ],
    [
      [0.01, 0, -0.4],
      [0.3, 0, -0.6],
      [0.67, 0, -0.73],
      [1.02, 0, -0.85],
    ],
    [
      [0.03, 0, -0.74],
      [-0.25, 0, -0.93],
      [-0.53, 0, -1.08],
      [-0.61, 0, -1.44],
    ],
    [
      [0.03, 0, -0.86],
      [0.27, 0, -1.02],
      [0.51, 0, -1.19],
      [0.62, 0, -1.43],
    ],
    [
      [0.03, 0, -1.18],
      [-0.1, 0, -1.37],
      [-0.19, 0, -1.51],
      [-0.21, 0, -1.69],
    ],
  ]
  const color = options.dark ? 0x17121c : 0xe3ad62
  const limbs = relative.map((points) => {
    const coordinates = points.map(([x, y, z]): Point =>
      options.land === false
        ? [x + options.at[0], -z + options.at[1], y + options.at[2]]
        : [x + options.at[0], y + options.at[1], z + options.at[2]],
    )
    const limb = tube(coordinates, { radius: options.dark ? 0.035 : 0.014, material: flat(color) })
    const last = coordinates.at(-1)!
    const wick = oval(last, [0.034, 0.063, 0.034], flat(amber))
    scene.add(limb, wick)
    return { limb, wick }
  })
  return (time: number) =>
    limbs.forEach(({ limb, wick }, i) => {
      const extent = options.dark ? 1 : ease(time, i * 0.27, 1.15 + i * 0.39)
      limb.geometry.setDrawRange(0, 3 * Math.floor((limb.geometry.index!.count * extent) / 3))
      wick.visible = options.dark ? time < 1.05 + i * 0.27 : extent > 0.99
    })
}

function chalkGenealogy(scene: T.Scene) {
  const { left, right, z, color } = chalkMatch
  const ink = new T.Color(color)
  const golden = new T.Color(0xe8a95b)
  const material = new T.MeshBasicMaterial({ color })
  const atFloor = 0.018
  const segments: { route: Point[]; start: number; end: number }[] = [
    {
      route: [
        [right, atFloor, z],
        [0.43, atFloor, 0.06],
        [0.22, atFloor, -0.18],
        [0.12, atFloor, -0.67],
      ],
      start: 0.1,
      end: 1.04,
    },
    {
      route: [
        [0.26, atFloor, -0.16],
        [-0.11, atFloor, -0.065],
        [-0.42, atFloor, -0.12],
        [-0.8, atFloor, -0.28],
      ],
      start: 0.53,
      end: 1.53,
    },
    {
      route: [
        [0.38, atFloor, 0.01],
        [0.69, atFloor, -0.045],
        [0.83, atFloor, -0.18],
        [1.13, atFloor, -0.32],
      ],
      start: 0.56,
      end: 1.52,
    },
    {
      route: [
        [0.11, atFloor, -0.55],
        [-0.08, atFloor, -0.59],
        [-0.49, atFloor, -0.75],
        [-0.52, atFloor, -1.05],
      ],
      start: 1.02,
      end: 2.08,
    },
    {
      route: [
        [0.12, atFloor, -0.57],
        [0.31, atFloor, -0.66],
        [0.61, atFloor, -0.78],
        [0.67, atFloor, -1.05],
      ],
      start: 1.13,
      end: 2.63,
    },
  ]
  const seed = box([right - left, 0.006, 0.02], [(left + right) / 2, 0.012, z], color)
  const paths = segments.map(({ route }) => tube(route, { radius: 0.012, material }))
  const tips = [-0.52, 0.67].map((x) =>
    ring(0.17, [x, 0.025, -1.05], { floor: true, thickness: 0.012, color: 0xe9a957 }),
  )
  scene.add(seed, ...paths, ...tips)
  return (t: number) => {
    const glow = ease(t, 0.16, 1.2)
    material.color.copy(ink).lerp(golden, glow)
    seed.material.color.copy(ink).lerp(golden, glow)
    paths.forEach((path, index) => {
      const { start, end } = segments[index]
      const extent = ease(t, start, end)
      path.geometry.setDrawRange(0, 3 * Math.floor((path.geometry.index!.count * extent) / 3))
    })
    tips.forEach((tip, index) => {
      const seal = ease(t, 2.22 + index * 0.13, 2.81 + index * 0.13)
      tip.visible = seal > 0.01
      tip.scale.setScalar(0.25 + 0.75 * seal)
    })
  }
}

export function oitoBranch() {
  const { scene, key } = dream(0xebbc87, 0x171421)
  key.intensity = 1.44
  room(scene, { floor: 0x5b4746, wall: 0x493640, z: -2.76 })
  const window = ring(0.39, [1.34, 1.78, -2.62], { thickness: 0.046 })
  scene.add(window, oval([1.34, 1.78, -2.64], [0.383, 0.383, 0.017], flat(0x536986)))
  const woble = cradle(scene, [-0.49, 0, -1.05])
  const twin = cradle(scene, [0.69, 0, -1.05])
  const marker = ring(0.084, [0, 0.56, 0.303], { color: 0xc49961, thickness: 0.011 })
  woble.cot.add(marker, box([0.091, 0.01, 0.011], [0, 0.56, 0.309], 0xc49961))
  const shade = light(scene, [-0.46, 1.18, -0.2], 0xf3c582)
  shade.intensity = 0
  twin.cot.rotation.y = 0.16
  const oito = cast(scene, 'queen-oito', { at: [-1.2, 0, -1.53], yaw: 0.94 })
  const track = chalkGenealogy(scene)
  const dust = motes(scene)
  const glow = light(scene, [0.12, 1.06, -0.53], 0xffb779)
  return framed(
    scene,
    {
      marks: [chalkMatch.at, [0.25, 2.82, 1.87], [0.37, 2.58, 2.18], [-0.07, 1.99, 2.02]],
      aims: [chalkMatch.aim, [0.12, 0.24, -0.31], [-0.38, 1.04, -0.91], [-0.43, 1.09, -1.03]],
      lens: 41,
    },
    (t) => {
      const lean = ease(t, 0.72, 3.18)
      oito.play(t)
      oito.rig.torso.rotation.x += 0.21 * lean
      oito.rig.torso.rotation.z -= 0.1 * lean
      const lookBetween = ease(t, 1.88, 2.15) - ease(t, 2.34, 3.04)
      const eyesBetween = ease(t, 1.69, 1.97) - ease(t, 2.23, 2.7)
      oito.rig.head.rotation.y += 0.27 * lookBetween
      oito.rig.head.rotation.x += 0.29 * lean
      oito.face(t, { eye: 0.87, gaze: 0.021 * eyesBetween, gazeY: -0.018 * lean })
      shade.intensity = 1.64 * ease(t, 2.45, 3.75)
      woble.baby.update(t * 0.53)
      twin.baby.update(t * 0.51 + 0.21)
      woble.cot.rotation.z = 0.017 * Math.sin(t * 1.6)
      twin.cot.rotation.z = -0.017 * Math.sin(t * 1.6 + 0.38)
      const rim = woble.cot.localToWorld(new T.Vector3(-0.348, 0.739, -0.041))
      hand(oito, 1, {
        to: rim.toArray(),
        weight: 0.05 + 0.95 * lean,
        pose: 'relaxed',
      })
      glow.intensity = 2.3 + 5.4 * ease(t, 1.66, 3.54)
      track(t)
      dust(t * 0.7)
    },
  )
}

export function oitoVigil() {
  const { scene, key } = dream(0xb7bed1, 0x151525)
  key.intensity = 0.62
  room(scene, { floor: 0x302a31, wall: 0x383344, z: -2.12 })
  const watched = cradle(scene, [-0.5, 0, -0.75])
  watched.cot.add(
    ring(0.084, [0, 0.56, 0.303], { color: 0xc49961, thickness: 0.011 }),
    box([0.091, 0.01, 0.011], [0, 0.56, 0.309], 0xc49961),
  )
  const opening: Point = [0.19, 1.31, -1.99]
  scene.add(
    oval(opening, [0.38, 0.38, 0.012], flat(0x64849d)),
    ring(0.382, [opening[0], opening[1], opening[2] + 0.014], {
      color: 0x79675c,
      thickness: 0.025,
    }),
  )
  const shadow = oval([0, 0, 0], [0.077, 0.31, 0.012], flat(0x334557))
  scene.add(shadow)
  const queen = cast(scene, 'queen-oito', { at: [-1.12, 0, -1.31], yaw: 0.94 })
  light(scene, [-0.56, 1.08, -0.21], 0xd8a27a).intensity = 3.4
  return framed(
    scene,
    {
      marks: [
        [-0.18, 1.37, 1.67],
        [-0.05, 1.39, 1.53],
      ],
      aims: [
        [-0.31, 1.06, -0.95],
        [-0.09, 1.19, -1.01],
      ],
      lens: 40,
    },
    (time) => {
      const notice = ease(time, 0.08, 0.62)
      watched.baby.update(time * 0.51)
      queen.play(time, 'idle', (rig) => {
        rig.torso.rotation.x += 0.19
        rig.head.rotation.y += 0.42 * notice
      })
      queen.face(time, { eye: 0.87, gaze: 0.022 * notice, brow: 0.14 })
      hand(queen, 1, {
        to: [-0.72 + 0.11 * notice, 0.69 + 0.043 * notice, -0.58],
        pose: 'relaxed',
      })
      shadow.position.set(-0.02 + 0.37 * notice, 1.29, -1.97)
    },
  )
}
