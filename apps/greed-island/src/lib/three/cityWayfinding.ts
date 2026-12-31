import * as THREE from 'three'
import { avenuePoint, cityAvenues } from '../cityAvenues'
import { cityAt } from '../cityMap'
import { cityTrails } from '@black-whale/island-kit/cityTrails'
import { aspect, bunzenGateCenter, type Point } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { trailJunctions } from '../trailJunctions'
import { distance, walkable } from '../terrain'
import { townPlans } from '../urbanPlans'
import { box } from '@black-whale/island-kit/three/props'
import { worldPoint } from './terrainSurface'

type Junction = ReturnType<typeof trailJunctions>[number]
type Direction = { x: number; z: number }
type Choice = { town: string; turn: number }
type TrailPanel = { heading: string; choices: Choice[] }
type Exit = { point: Point; facing: Direction; town: string; destinations: Set<string> }

const timber = new THREE.MeshStandardMaterial({ color: '#634631', roughness: 0.93 })
const boardWidth = 2.9

function towards(point: Point, target: Point): Direction {
  const x = target.x - point.x
  const z = (target.y - point.y) / aspect
  const length = Math.hypot(x, z)
  return length ? { x: x / length, z: z / length } : { x: 0, z: 1 }
}

function opposite({ x, z }: Direction) {
  return { x: -x, z: -z }
}

function turnFrom(facing: Direction, outgoing: Direction) {
  const side = facing.z * outgoing.x - facing.x * outgoing.z
  const forward = -facing.x * outgoing.x - facing.z * outgoing.z
  return Math.atan2(side, forward)
}

function exitsAt(node: Junction, facing: Direction, incoming?: Point) {
  const choices = new Map<string, Choice>()
  for (const { point, towns } of node.edges.values()) {
    if (point === incoming) continue
    const turn = turnFrom(facing, towards(node.point, point))
    for (const town of towns) {
      const current = choices.get(town)
      if (!current || Math.abs(turn) < Math.abs(current.turn)) choices.set(town, { town, turn })
    }
  }
  return [...choices.values()].sort((a, b) => a.turn - b.turn)
}

function drawArrow(ctx: CanvasRenderingContext2D, row: number, turn: number) {
  const step = Math.PI / 4
  ctx.save()
  ctx.translate(550, row)
  ctx.rotate(Math.round(turn / step) * step)
  ctx.beginPath()
  ctx.moveTo(0, -23)
  ctx.lineTo(19, -4)
  ctx.lineTo(6, -4)
  ctx.lineTo(6, 21)
  ctx.lineTo(-6, 21)
  ctx.lineTo(-6, -4)
  ctx.lineTo(-19, -4)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function drawPanel(canvas: HTMLCanvasElement, { heading, choices }: TrailPanel) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = '#234a3d'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#e7ca92'
  ctx.lineWidth = 4
  ctx.strokeRect(9, 9, canvas.width - 18, canvas.height - 18)
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#e7ca92'
  ctx.font = '650 29px system-ui, sans-serif'
  ctx.fillText(heading, 28, 36, 560)
  choices.forEach(({ town, turn }, index) => {
    const top = 60 + index * 64
    ctx.strokeStyle = '#8fae93'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(26, top)
    ctx.lineTo(586, top)
    ctx.stroke()
    ctx.fillStyle = '#fff5db'
    ctx.font = '700 43px system-ui, sans-serif'
    ctx.fillText(townPlans[town].name, 29, top + 32, 465)
    drawArrow(ctx, top + 32, turn)
  })
}

function boardFace(panel: TrailPanel, height: number, reverse = false) {
  const canvas = document.createElement('canvas')
  canvas.width = 612
  canvas.height = 76 + panel.choices.length * 64
  drawPanel(canvas, panel)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(boardWidth - 0.035, height - 0.035),
    new THREE.MeshBasicMaterial({ map }),
  )
  face.name = panel.choices.map(({ town }) => townPlans[town].name).join(' · ')
  face.rotation.y = reverse ? Math.PI : 0
  face.position.z = reverse ? -0.066 : 0.066
  return face
}

function squareFurnitureAt(point: Point) {
  return cityAvenues().some((avenue) => {
    if (distance(point, avenue.yard) > 5) return false
    return [-1, 1].some(
      (side) =>
        distance(point, avenuePoint(avenue, avenue.span - 0.8, side * 2.4)) < 1 ||
        distance(point, avenuePoint(avenue, avenue.span + 0.4, side * 2.8)) < 0.7,
    )
  })
}

function roadside(point: Point, { x, z }: Direction) {
  const positions = [
    [1.82, 0.6],
    [-1.82, 0.6],
    [2.4, 1.6],
    [-2.4, 1.6],
    [1.32, 1.8],
    [-1.32, 1.8],
  ]
  return (
    positions
      .map(([side, ahead]) => offset(point, z * side + x * ahead, -x * side + z * ahead))
      .find((candidate) => walkable(candidate, false) && !squareFurnitureAt(candidate)) ??
    offset(point, x * 1.1, z * 1.1)
  )
}

function signpost(
  node: Pick<Junction, 'point' | 'town'>,
  facing: Direction,
  { front, back, kind }: { front: TrailPanel; back?: TrailPanel; kind: string },
) {
  const height = 0.32 + Math.max(front.choices.length, back?.choices.length ?? 0) * 0.305
  const clearance = kind === 'embranchement' ? 1.35 : 1.94
  const center = clearance + height / 2
  const group = new THREE.Group()
  group.name = 'Panneau · ' + front.heading
  group.position.copy(worldPoint(roadside(node.point, facing)))
  group.rotation.y = Math.atan2(facing.x, facing.z)
  group.add(
    box([0.17, center, 0.18], timber, [0, center / 2, 0]),
    box([boardWidth, height, 0.125], timber, [0, center, 0]),
  )
  const frontFace = boardFace(front, height)
  frontFace.position.y = center
  group.add(frontFace)
  if (back) {
    const backFace = boardFace(back, height, true)
    backFace.position.y = center
    group.add(backFace)
  }
  group.userData.trailWayfinding = {
    junction: node.point,
    town: node.town,
    facing,
    front,
    back,
    kind,
  }
  return group
}

function addTownSigns(scene: THREE.Group, node: Junction, town: string) {
  const avenue = cityAvenues().find((avenue) => avenue.town === town)
  const facing = towards(node.point, avenue?.gate ?? townPlans[town].center)
  const heading = townPlans[town].name + ' · Sentiers'
  scene.add(
    signpost(node, facing, {
      kind: 'place',
      front: { heading, choices: exitsAt(node, facing) },
      back: { heading, choices: exitsAt(node, opposite(facing)) },
    }),
  )
}

function addJunctionSigns(scene: THREE.Group, node: Junction) {
  if (distance(node.point, bunzenGateCenter) < 4.2) return
  const approaches: Direction[] = []
  for (const { point } of node.edges.values()) {
    const facing = towards(node.point, point)
    if (approaches.some(({ x, z }) => x * facing.x + z * facing.z > 0.91)) continue
    const choices = exitsAt(node, facing, point)
    if (!choices.length) continue
    approaches.push(facing)
    scene.add(
      signpost(node, facing, {
        kind: 'embranchement',
        front: { heading: 'Sentiers', choices },
      }),
    )
  }
}

function cityExit(points: Point[], town: string) {
  for (let index = 1; index < points.length; index++) {
    const from = points[index - 1]
    const to = points[index]
    const steps = Math.ceil(distance(from, to) / 0.6)
    for (let step = 1; step <= steps; step++) {
      const progress = step / steps
      const point = {
        x: from.x + (to.x - from.x) * progress,
        y: from.y + (to.y - from.y) * progress,
      }
      if (cityAt(point, town) !== town) return { point, facing: opposite(towards(from, to)) }
    }
  }
}

function registerExit(exits: Exit[], towns: [string, string], points: Point[]) {
  const [town, destination] = towns
  const crossing = cityExit(points, town)
  if (!crossing) return
  const sameExit = exits.find(
    (exit) =>
      exit.town === town &&
      distance(exit.point, crossing.point) < 1.3 &&
      exit.facing.x * crossing.facing.x + exit.facing.z * crossing.facing.z > 0.94,
  )
  if (sameExit) sameExit.destinations.add(destination)
  else exits.push({ ...crossing, town, destinations: new Set([destination]) })
}

function addExitSigns(group: THREE.Group) {
  const exits: Exit[] = []
  for (const { from, to, points } of Object.values(cityTrails)) {
    registerExit(exits, [from, to], points)
    registerExit(exits, [to, from], [...points].reverse())
  }
  for (const { point, facing, town, destinations } of exits) {
    const name = townPlans[town].name
    group.add(
      signpost({ point, town }, facing, {
        kind: 'sortie',
        front: {
          heading: name + ' · Sortie',
          choices: [...destinations].map((town) => ({ town, turn: 0 })),
        },
        back: { heading: 'Entrée de ville', choices: [{ town, turn: 0 }] },
      }),
    )
  }
}

export function addCityWayfinding(scene: THREE.Scene) {
  const group = new THREE.Group()
  group.name = 'Panneaux des liaisons interurbaines'
  for (const node of trailJunctions()) {
    if (node.town) addTownSigns(group, node, node.town)
    else addJunctionSigns(group, node)
  }
  addExitSigns(group)
  scene.add(group)
}
