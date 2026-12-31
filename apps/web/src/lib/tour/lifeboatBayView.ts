import type * as Three from 'three'
import { BanquetDetailBuilder, type Point3 } from './banquetDetailBuilder'
import { floorOf, type TierPlan } from './blueprint'
import { dressRoundHatch } from './podCabinEquipment'
import type { Structure, WallSegment } from '@black-whale/scene-kit/tour/types'

export const LIFEBOAT_BAY = 'tier-1-lifeboats-port'
export const LIFEBOAT_LANDING = 'tier-1-route-b-landing'
const HULL_X = 133
const LAUNCH_Z = -32.25
const HALF_OPENING = 1.76
const STEEL = 0x69747a

export function buildLaunchPod(THREE: typeof Three, placement: Structure) {
  const root = new THREE.Group()
  root.name = placement.id + '-launch-pod'
  const [length, width] = placement.size
  const radius = width * 0.55
  const into = new BanquetDetailBuilder(THREE)
  const body = new THREE.SphereGeometry(1, 40, 20).scale(length * 0.5, 1.27, radius)
  into.add(body, { at: [0, 1.58, 0], colour: 0xd8d0c1 })
  const alongHull = [-length * 0.32, length * 0.32]
  for (const x of alongHull) {
    const profile = Math.sqrt(1 - (x / (length / 2)) ** 2)
    into.add(new THREE.TorusGeometry(1, 0.018, 5, 36).scale(radius * profile, 1.27 * profile, 1), {
      at: [x, 1.58, 0],
      rotation: [0, Math.PI / 2, 0],
      colour: 0x83837e,
    })
  }
  root.add(into.finish('capsule-hull'))
  const supports = new BanquetDetailBuilder(THREE)
  for (const x of [-length * 0.24, length * 0.25]) {
    supports.box([0.86, 0.32, 2.3], { at: [x, 0.16, 0], colour: 0x4e535a })
    for (const side of [-1, 1]) {
      supports.box([0.8, 0.44, 0.18], {
        at: [x, 0.36, side * 0.81],
        rotation: [side * 0.29, 0, 0],
        colour: 0x747175,
      })
      supports.box([0.21, 0.065, 0.19], { at: [x, 0.032, side * 1.09], colour: 0x8d8172 })
    }
  }
  const cradle = supports.finish('launch-cradle')
  root.add(cradle)
  const hatchAt = [-1.94, radius * 0.96] as const
  const fixed = new BanquetDetailBuilder(THREE)
  dressRoundHatch({ into: fixed, floor: 0.13, at: hatchAt })
  const closed = fixed.finish('closed-pod-hatch')
  root.add(closed)
  return { root, cradle, closed, hatchAt }
}

function hullOpening(wall: WallSegment): WallSegment[] {
  if (
    wall.spaceId !== LIFEBOAT_BAY ||
    wall.structureId ||
    wall.start[0] !== HULL_X ||
    wall.end[0] !== HULL_X
  )
    return [wall]
  const lo = LAUNCH_Z - HALF_OPENING
  const hi = LAUNCH_Z + HALF_OPENING
  const ascending = wall.start[1] < wall.end[1]
  const from = Math.min(wall.start[1], wall.end[1])
  const to = Math.max(wall.start[1], wall.end[1])
  if (to <= lo || from >= hi) return [wall]
  return [
    [from, lo],
    [hi, to],
  ]
    .filter(([a, b]) => a < b)
    .map(([a, b]) => ({
      ...wall,
      start: [HULL_X, ascending ? a : b],
      end: [HULL_X, ascending ? b : a],
    }))
}

/** The launch mouth is cut in the rendered shell. The collision hull still bounds the playable bay. */
export function lifeboatBaySurfacePlan(plan: TierPlan, reveal: boolean): TierPlan {
  if (
    reveal ||
    !plan.structures.some((item) => item.spaceId === LIFEBOAT_BAY && item.kind === 'lifeboat')
  ) {
    return plan
  }
  return {
    ...plan,
    walls: plan.walls.flatMap(hullOpening),
    structures: plan.structures.filter((item) => item.spaceId !== LIFEBOAT_BAY),
  }
}

function launchFrame(into: BanquetDetailBuilder, floor: number) {
  for (const side of [-1, 1]) {
    const z = LAUNCH_Z + side * HALF_OPENING
    into.box([0.47, 3.53, 0.22], { at: [HULL_X - 0.06, floor + 1.765, z], colour: STEEL })
    into.box([0.055, 0.3, 0.16], {
      at: [HULL_X - 0.32, floor + 3.06, z],
      colour: 0xffbc62,
      glow: true,
    })
    into.box([8.25, 0.07, 0.095], {
      at: [HULL_X - 4.17, floor + 0.055, LAUNCH_Z + side * 0.86],
      colour: STEEL,
    })
  }
  into.box([0.45, 1.02, HALF_OPENING * 2 + 0.22], {
    at: [HULL_X - 0.09, floor + 3.97, LAUNCH_Z],
    colour: STEEL,
  })
  into.box([1.05, 0.09, 3.35], { at: [HULL_X - 0.18, floor + 0.025, LAUNCH_Z], colour: 0x555b60 })
  // A local background for the launch silhouette. It remains outside the walked hull.
  into.box([0.1, 2.15, 13.0], {
    at: [HULL_X + 5, floor + 2.58, LAUNCH_Z],
    colour: 0x535c71,
    glow: true,
  })
  into.box([0.11, 2.8, 13.0], {
    at: [HULL_X + 5, floor + 0.12, LAUNCH_Z],
    colour: 0x263b4a,
    glow: true,
  })
  for (let line = 0; line < 9; line++) {
    into.box([0.018, 0.012, 2.1 + line * 0.29], {
      at: [HULL_X + 4.93, floor - 0.82 + line * 0.235, LAUNCH_Z + Math.sin(line * 2.28) * 1.18],
      colour: line % 2 ? 0x3b5363 : 0x304957,
      glow: true,
    })
  }
}

function launchConsole(into: BanquetDetailBuilder, placement: Structure, floor: number) {
  const [x, z] = placement.at
  into.box([placement.size[0], 0.84, 0.53], { at: [x, floor + 0.44, z], colour: 0x5a6065 })
  into.box([placement.size[0] - 0.02, 0.17, 0.58], {
    at: [x, floor + 0.97, z],
    rotation: [-0.25, 0, 0],
    colour: 0x3b454e,
  })
  for (const offset of [-1.46, 0, 1.46]) {
    into.box([0.6, 0.18, 0.24], {
      at: [x + offset, floor + 1.1, z + 0.12],
      rotation: [-0.29, 0, 0],
      colour: 0x222c32,
    })
    into.box([0.49, 0.11, 0.02], {
      at: [x + offset, floor + 1.11, z - 0.012],
      colour: 0x81a29a,
      glow: true,
    })
  }
  into.cylinder(
    { radius: 0.085, height: 0.035 },
    { at: [x + 2.25, floor + 1.08, z], colour: 0xc25044 },
  )
}

function stairRail(into: BanquetDetailBuilder, treads: Structure[], floor: number) {
  const first = treads[0]
  const last = treads.at(-1)!
  const dz = last.at[1] - first.at[1]
  const rise = last.height - first.height
  for (const side of [-1, 1]) {
    const x = first.at[0] + side * (first.size[0] / 2 + 0.04)
    treads
      .filter((_, index) => index % 3 === 0)
      .forEach((tread) => {
        into.box([0.042, 0.92, 0.042], {
          at: [x, floor + tread.height + 0.45, tread.at[1]],
          colour: STEEL,
        })
      })
    const center: Point3 = [
      x,
      floor + 0.91 + (first.height + last.height) / 2,
      first.at[1] + dz / 2,
    ]
    into.box([0.057, 0.048, Math.hypot(dz, rise) + first.size[1]], {
      at: center,
      rotation: [-Math.atan(rise / dz), 0, 0],
      colour: 0x9c8b74,
    })
  }
}

function stairThreshold(into: BanquetDetailBuilder, floor: number, top: Structure) {
  const [x, z] = top.at
  const y = floor + top.height
  const wall = z - 0.34
  into.box([1.86, 2.19, 0.072], { at: [x, y + 1.095, wall], colour: 0x44494f })
  for (const side of [-1, 1]) {
    into.box([0.084, 2.27, 0.124], {
      at: [x + side * 0.96, y + 1.12, wall + 0.022],
      colour: 0x9d927d,
    })
    into.box([0.25, 0.34, 0.037], {
      at: [x + side * 0.45, y + 1.57, wall + 0.046],
      colour: 0x2a3236,
    })
  }
  into.box([0.042, 2.17, 0.021], { at: [x, y + 1.09, wall + 0.048], colour: 0x2a2c33 })
  into.box([2.04, 0.088, 0.119], { at: [x, y + 2.26, wall + 0.022], colour: 0x9d927d })
  into.box([0.6, 0.11, 0.058], { at: [x, y + 2.45, wall + 0.08], colour: 0xc88c55, glow: true })
}

function dressLanding(into: BanquetDetailBuilder, treads: Structure[], floor: number) {
  if (!treads.length) return
  stairRail(into, treads, floor)
  stairThreshold(into, floor, treads.at(-1)!)
  for (const step of treads) {
    into.box([step.size[0], 0.018, 0.04], {
      at: [step.at[0], floor + step.height + 0.006, step.at[1] + step.size[1] / 2 - 0.024],
      colour: 0xb1a087,
    })
  }
}

export function buildLifeboatBayDetails(options: {
  THREE: typeof Three
  plan: TierPlan
  spaceId: string
  reveal: boolean
}): Three.Group | null {
  const { THREE, plan, spaceId, reveal } = options
  if (reveal || ![LIFEBOAT_BAY, LIFEBOAT_LANDING].includes(spaceId)) return null
  const space = plan.spaces.find(({ id }) => id === spaceId)
  if (!space) return null
  const floor = floorOf(space, plan.tier)
  const structures = plan.structures.filter((item) => item.spaceId === spaceId)
  const into = new BanquetDetailBuilder(THREE)
  if (spaceId === LIFEBOAT_LANDING) {
    dressLanding(
      into,
      structures.filter((item) => item.id.includes('-lifeboat-step-')),
      floor,
    )
    return into.finish('escape-stair-details')
  }
  const pods = structures.filter(({ kind }) => kind === 'lifeboat')
  if (!pods.length) return null
  launchFrame(into, floor)
  const console = structures.find(({ kind }) => kind === 'counter')
  if (console) launchConsole(into, console, floor)
  const root = into.finish('lifeboat-launch-bay')
  for (const placement of pods) {
    const { root: pod } = buildLaunchPod(THREE, placement)
    pod.position.set(placement.at[0], floor + placement.base, placement.at[1])
    pod.rotation.y = (-placement.rotation * Math.PI) / 180
    root.add(pod)
  }
  return root
}
