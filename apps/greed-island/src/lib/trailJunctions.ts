import { cityTrails } from '@black-whale/island-kit/cityTrails'
import { aspect, type Point } from '@black-whale/island-kit/geography'
import { distance } from './terrain'

type Trail = (typeof cityTrails)[keyof typeof cityTrails]
type Segment = { start: Point; end: Point; from: string; to: string }
type Edge = { point: Point; towns: Set<string> }
type Junction = { point: Point; edges: Map<string, Edge>; town?: string }

const epsilon = 0.00001
const pointKey = ({ x, y }: Point) => `${x.toFixed(3)},${y.toFixed(3)}`

function segmentsFor({ from, to, points }: Trail): Segment[] {
  return points.slice(1).map((end, index) => ({ start: points[index], end, from, to }))
}

function delta(from: Point, to: Point) {
  return { x: to.x - from.x, y: to.y - from.y }
}

function cross(a: Point, b: Point) {
  return a.x * b.y - a.y * b.x
}

function dot(a: Point, b: Point) {
  return a.x * b.x + a.y * b.y
}

function addInterior(positions: Set<number>, position: number) {
  if (position > epsilon && position < 1 - epsilon) positions.add(position)
}

function splitAtCrossing(positions: Set<number>, segment: Segment, other: Segment) {
  const axis = delta(segment.start, segment.end)
  const otherAxis = delta(other.start, other.end)
  const start = delta(segment.start, other.start)
  const denominator = cross(axis, otherAxis)
  if (Math.abs(denominator) > epsilon) {
    const otherProgress = cross(start, axis) / denominator
    if (otherProgress >= -epsilon && otherProgress <= 1 + epsilon)
      addInterior(positions, cross(start, otherAxis) / denominator)
  } else if (Math.abs(cross(start, axis)) < epsilon) {
    const length = dot(axis, axis)
    addInterior(positions, dot(start, axis) / length)
    addInterior(positions, dot(delta(segment.start, other.end), axis) / length)
  }
}

function pointOn({ start, end }: Segment, fraction: number): Point {
  return { x: start.x + (end.x - start.x) * fraction, y: start.y + (end.y - start.y) * fraction }
}

function nodeAt(nodes: Map<string, Junction>, point: Point) {
  const key = pointKey(point)
  const existing = nodes.get(key)
  if (existing) return existing
  const created: Junction = { point, edges: new Map() }
  nodes.set(key, created)
  return created
}

function connect(node: Junction, other: Junction, town: string) {
  const key = pointKey(other.point)
  const edge = node.edges.get(key)
  if (edge) edge.towns.add(town)
  else node.edges.set(key, { point: other.point, towns: new Set([town]) })
}

function addTrailSegment(segment: Segment, segments: Segment[], nodes: Map<string, Junction>) {
  const positions = new Set([0, 1])
  for (const other of segments) splitAtCrossing(positions, segment, other)
  let start = nodeAt(nodes, segment.start)
  for (const fraction of [...positions].sort((a, b) => a - b).slice(1)) {
    const end = nodeAt(nodes, pointOn(segment, fraction))
    if (start === end) continue
    connect(start, end, segment.to)
    connect(end, start, segment.from)
    start = end
  }
}

function sharpTurn(node: Junction) {
  if (node.edges.size !== 2) return false
  const [a, b] = Array.from(node.edges.values(), (edge) => edge.point)
  const first = distance(node.point, a)
  const second = distance(node.point, b)
  if (Math.min(first, second) < 0.95) return false
  const u = delta(node.point, a)
  const v = delta(node.point, b)
  return u.x * v.x + (u.y * v.y) / (aspect * aspect) > -0.81 * first * second
}

export function trailJunctions() {
  const nodes = new Map<string, Junction>()
  const trails = Object.values(cityTrails)
  const segments = trails.flatMap(segmentsFor)
  for (const segment of segments) addTrailSegment(segment, segments, nodes)

  for (const { from, to, points } of trails) {
    nodeAt(nodes, points[0]).town = from
    nodeAt(nodes, points[points.length - 1]).town = to
  }

  const decisions = [...nodes.values()].filter((node) => node.town || node.edges.size > 2)
  const signposts = [...decisions]
  for (const node of nodes.values()) {
    if (sharpTurn(node) && !signposts.some(({ point }) => distance(node.point, point) < 4))
      signposts.push(node)
  }
  return signposts
}
