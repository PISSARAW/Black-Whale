import * as T from 'three'
import { theShip } from '$lib/tour/blueprint'
import { DINING_HALL_SPACE } from '$lib/tour/diningHallView'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { flat, receiveLight } from './stage'
import type { Point } from '../../src/lib/scenery/princes/shots'

const structures = theShip().plans.get('tier-5')!.structures
const palette = [0x6d574a, 0x7d6461, 0x63767b, 0x8a8167, 0x39464d, 0x74776b, 0x6b5266, 0x4e5e55]
const shirtColours = [0xd3c0aa, 0x938597, 0xc3b89e, 0x7b9899, 0x8d7465]
const smooth = T.MathUtils.smoothstep

interface Place {
  id: string
  at: Point
  heading: number
  tableHeight: number
  order: number
}

function places(origin: Point): Place[] {
  const ordinaryTables = structures.filter(
    (part) =>
      part.spaceId === DINING_HALL_SPACE &&
      part.id.startsWith(`${DINING_HALL_SPACE}-table-`) &&
      part.kind === 'table',
  )
  return ordinaryTables.flatMap((table, tableIndex) => {
    const benches = structures.filter(
      (seat) => seat.kind === 'seat' && seat.id.startsWith(`${table.id}-bench-`),
    )
    return benches.flatMap((bench, benchIndex) => {
      const alongX = bench.size[0] > bench.size[1]
      const axis = alongX ? 0 : 1
      const length = bench.size[axis]
      const count = Math.floor(length / 1.05)
      return Array.from({ length: count }, (_seat, index): Place => {
        const at = [...bench.at]
        const order = tableIndex * 17 + benchIndex * 7 + index
        at[axis] += length * ((index + 0.5) / count - 0.5) + 0.071 * Math.sin(order * 17.1)
        return {
          id: `refectory-passenger-${bench.id}-${index}`,
          at: [at[0] - origin[0], bench.base + bench.height, at[1] - origin[2]],
          heading: Math.atan2(table.at[0] - bench.at[0], table.at[1] - bench.at[1]),
          tableHeight: table.base + table.height,
          order,
        }
      }).filter(({ order }) => order % 9 !== 5)
    })
  })
}

function material(color: number, opacity: number) {
  return opacity < 1 ? new T.MeshBasicMaterial({ color, opacity, transparent: true }) : flat(color)
}

const plateShape = new T.CylinderGeometry(0.113, 0.099, 0.024, 10)
const foodShape = new T.SphereGeometry(0.071, 8, 5)
const cupShape = new T.CylinderGeometry(0.046, 0.039, 0.098, 8)
const spoonShape = new T.BoxGeometry(0.012, 0.103, 0.011)

function meal(scene: T.Object3D, order: number) {
  const plate = new T.Group()
  plate.add(new T.Mesh(plateShape, material(order % 2 ? 0xb9a797 : 0x898c8b, 1)))
  const food = new T.Mesh(foodShape, material(order % 3 ? 0x906f4e : 0x8a8047, 1))
  food.scale.set(0.9, 0.28, 1)
  food.position.y = 0.017
  plate.add(food)
  const cup = order % 4 === 1
  const utensil = new T.Mesh(cup ? cupShape : spoonShape, flat(cup ? 0xb8a085 : 0xb4a69d))
  const bowl = new T.Mesh(foodShape, material(0xa89881, 1))
  bowl.position.y = 0.054
  bowl.scale.set(0.19, 0.31, 0.11)
  if (!cup) utensil.add(bowl)
  scene.add(plate, utensil)
  return { plate, utensil, cup }
}

function passenger(scene: T.Object3D, place: Place) {
  const {
    id,
    at: [x, seat, z],
    heading,
    order,
  } = place
  const seen: HumanLook = {
    id,
    kind: 'avatar',
    spaceId: DINING_HALL_SPACE,
    tierId: 'tier-5',
    at: [x, z],
    y: 0,
    stage: 0,
    size: 0.42,
    colour: 0x91887a,
    hidden: false,
    human: { role: 'witness', pose: 'seated' },
  }
  const profile = {
    ...humanProfile(seen),
    jacket: palette[order % palette.length],
    shirt: shirtColours[(order * 3) % shirtColours.length],
    hair: [0x342820, 0x5e4430, 0x252327, 0x7a684e, 0x67605d][(order * 3) % 5],
    expression: 'neutral' as const,
  }
  const model = buildHumanFigure({ THREE: T, seen, profile, glow: material })
  const { root } = model
  root.position.set(x, 0, z)
  root.rotation.y = heading
  scene.add(root)
  const rig = humanAnimationRig(model.turns)!
  model.animate(0, 'seated')
  const hip = rig.legs[0].getWorldPosition(new T.Vector3()).y
  const y = seat - hip + 0.084 * rig.figure.scale.y
  root.position.y = y
  const end = root.getObjectByName('hand-right')!
  const hinge = root.getObjectByName('elbow-right')!
  const mouth = root.getObjectByName('face-mouth') ?? rig.head
  const { plate, utensil, cup } = meal(scene, order)
  plate.position.copy(root.localToWorld(new T.Vector3(0.048, place.tableHeight - y + 0.013, 0.56)))
  const pole = root.localToWorld(new T.Vector3(0.52, 0.65, 0.22))
  const tray = root.localToWorld(new T.Vector3(0.14, place.tableHeight - y + 0.077, 0.51))
  const change = new T.Vector3()
  const atMouth = new T.Vector3()
  return (time: number) => {
    const clock = time * (0.53 + 0.05 * (order % 5)) + order * 0.713
    const phase = clock - Math.floor(clock)
    const bite = smooth(phase, 0.11, 0.44) * (1 - smooth(phase, 0.61, 0.89))
    const lean = 0.17 * smooth(phase, 0.12, 0.42)
    model.animate(time + order * 0.63, 'seated', {
      motion(pose) {
        pose.figure.rotation.x += 0.07 + 0.12 * lean
        pose.head.rotation.x += lean + 0.055 * Math.sin(phase * 2 * Math.PI)
        pose.head.rotation.y += 0.15 * Math.sin(clock * 2.8 + order)
        pose.arms[0].rotation.x += 0.2
        pose.arms[0].rotation.z -= 0.17
      },
    })
    mouth.getWorldPosition(atMouth)
    atMouth.y -= 0.04
    atMouth.x += 0.048 * Math.cos(heading) + 0.055 * Math.sin(heading)
    atMouth.z += 0.055 * Math.cos(heading) - 0.048 * Math.sin(heading)
    change.copy(tray).lerp(atMouth, bite)
    reachHumanLimb({ root: rig.arms[1], hinge, end }, change, { pole })
    end.getWorldPosition(utensil.position)
    utensil.position.y += cup ? 0.024 : 0.04
    utensil.rotation.set(cup ? bite * 0.44 : 0.66 - 0.52 * bite, heading, 0.14, 'YXZ')
  }
}

export function refectoryDiners(scene: T.Scene, origin: Point) {
  const group = new T.Group()
  group.name = 'tier-5-diners'
  scene.add(group)
  const animate = places(origin).map((place) => passenger(group, place))
  receiveLight(group)
  return (time: number) => animate.forEach((eat) => eat(time))
}
