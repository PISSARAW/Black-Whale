import { Group, Mesh, Vector3 } from 'three'
import { placements, type Point, type Rect } from './walking'

// World-space faces are indexed once. A query only visits the cell under the
// walker, including faces within the radius of the body across cell boundaries.
const radius = 0.245
const cell = (value: number) => Math.floor(value * 1.5)
const key = (x: number, z: number) => x + 2048 * z
const everywhere: Rect = [-Infinity, Infinity, -Infinity, Infinity]
interface Face {
  a: Vector3
  b: Vector3
  c: Vector3
  bounds: Rect
  low: number
  high: number
  slope: number
}
type Grid = Map<number, Face[]>

function insert(grid: Grid, face: Face) {
  const {
    a,
    b,
    c,
    bounds: [left, right, north, south],
  } = face
  const x0 = Math.max(left, Math.min(a.x, b.x, c.x))
  const x1 = Math.min(right, Math.max(a.x, b.x, c.x))
  const z0 = Math.max(north, Math.min(a.z, b.z, c.z))
  const z1 = Math.min(south, Math.max(a.z, b.z, c.z))
  if (x0 > x1 || z0 > z1) return
  for (let x = cell(x0 - radius); x <= cell(x1 + radius); x++) {
    for (let z = cell(z0 - radius); z <= cell(z1 + radius); z++) {
      const index = key(x, z)
      let bucket = grid.get(index)
      if (!bucket) grid.set(index, (bucket = []))
      bucket.push(face)
    }
  }
}

function indexMesh(grid: Grid, mesh: Mesh, bounds: Rect) {
  const {
    index,
    attributes: { position },
  } = mesh.geometry
  const count = index?.count ?? position.count
  const read = (i: number, v: Vector3) =>
    v.fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(mesh.matrixWorld)
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3(),
    normal = new Vector3(),
    edge = new Vector3()
  for (let i = 0; i < count; i += 3) {
    read(i, a)
    read(i + 1, b)
    read(i + 2, c)
    const low = Math.min(a.y, b.y, c.y)
    // Crowns and distant roof details cannot be reached on foot.
    if (low > 16 || (bounds === placements.foret.bounds && low > 6)) continue
    normal.subVectors(b, a).cross(edge.subVectors(c, a)).normalize()
    insert(grid, {
      a: a.clone(),
      b: b.clone(),
      c: c.clone(),
      bounds,
      low,
      high: Math.max(a.y, b.y, c.y),
      slope: normal.y,
    })
  }
}

function build(group: Group) {
  group.updateMatrixWorld(true)
  const grid: Grid = new Map()
  for (const root of group.children) {
    if (root.userData.sceneryOnly) continue
    const bounds = placements[root.name]?.bounds ?? everywhere
    root.traverse((o) => {
      if ((o as Mesh).isMesh && o.parent?.name !== 'search-forest-verge-and-leaf-litter')
        indexMesh(grid, o as Mesh, bounds)
    })
  }
  return grid
}

// Clip a triangle to the octagonal footprint and the same sector cuts as the
// renderer. The remaining height interval detects thin rails and low ceilings
// even when the centre ray misses them. Reuse scratch space between queries.
const polygon = () => Array.from({ length: 18 }, () => new Vector3())
let input = polygon(),
  output = polygon()
let count = 0
function clip(nx: number, nz: number, limit: number) {
  let written = 0
  let prev = input[count - 1]
  let d = prev.x * nx + prev.z * nz - limit
  for (let i = 0; i < count; i++) {
    const v = input[i]
    const next = v.x * nx + v.z * nz - limit
    if (d > 0 !== next > 0) output[written++].lerpVectors(prev, v, d / (d - next))
    if (next <= 0) output[written++].copy(v)
    prev = v
    d = next
  }
  count = written
  const tmp = input
  input = output
  output = tmp
  return count > 0
}

function intersects(face: Face, p: Point) {
  const [left, right, north, south] = face.bounds
  input[0].copy(face.a)
  input[1].copy(face.b)
  input[2].copy(face.c)
  count = 3
  const diagonal = radius * Math.SQRT2
  return (
    clip(1, 0, Math.min(right, p.x + radius)) &&
    clip(-1, 0, Math.min(-left, -p.x + radius)) &&
    clip(0, 1, Math.min(south, p.z + radius)) &&
    clip(0, -1, Math.min(-north, -p.z + radius)) &&
    clip(1, 1, p.x + p.z + diagonal) &&
    clip(-1, 1, -p.x + p.z + diagonal) &&
    clip(1, -1, p.x - p.z + diagonal) &&
    clip(-1, -1, -p.x - p.z + diagonal)
  )
}

function heights() {
  let low = Infinity,
    high = -Infinity
  for (let i = 0; i < count; i++) {
    low = Math.min(low, input[i].y)
    high = Math.max(high, input[i].y)
  }
  return { low, high }
}

const empty: Face[] = []
export function createTerrain(group: Group) {
  const grid = build(group)
  function floor(p: Point, feet: number, step: number) {
    const limit = feet + step
    let ground = -Infinity,
      ceiling = Infinity
    for (const face of grid.get(key(cell(p.x), cell(p.z))) ?? empty) {
      if (face.low > limit + 1.79 || face.high < ground) continue
      if (!intersects(face, p)) continue
      const { low, high } = heights()
      if (high > limit) {
        ceiling = Math.min(ceiling, low)
      } else if (face.slope > 0.47) {
        ground = Math.max(ground, high)
      }
    }
    if (ceiling < Math.max(ground, feet) + 1.78) return null
    return Number.isFinite(ground) ? ground : null
  }
  // Sweep the head through the entire rise, including thin overhead surfaces.
  function canRise(p: Point, from: number, to: number) {
    const head = from + 1.78
    for (const face of grid.get(key(cell(p.x), cell(p.z))) ?? empty) {
      if (face.high < head || face.low >= to + 1.78) continue
      if (intersects(face, p) && heights().low < to + 1.78) return false
    }
    return true
  }
  function obstructed(p: Point & { y: number }) {
    for (const face of grid.get(key(cell(p.x), cell(p.z))) ?? empty) {
      if (face.high < p.y - 0.13 || face.low > p.y + 0.13) continue
      if (!intersects(face, p)) continue
      const { low, high } = heights()
      if (high >= p.y - 0.13 && low <= p.y + 0.13) return true
    }
    return false
  }
  return { floor, canRise, obstructed }
}
export type Terrain = ReturnType<typeof createTerrain>
