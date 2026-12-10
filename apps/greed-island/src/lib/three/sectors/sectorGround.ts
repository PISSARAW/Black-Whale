import * as THREE from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { boardTerrain, type Board } from '../../sectorAtlas'
import { seededRandom } from '../terrainSurface'
import { nodePoint, paintSurface, type Ground, type Space } from './space'

const accents: Record<string, string> = {
  land: '#8fa576',
  water: '#4d8c9d',
  rock: '#887467',
}

function shapes(path: string) {
  const { paths } = new SVGLoader().parse(
    `<svg xmlns="http://www.w3.org/2000/svg"><path d="${path}"/></svg>`,
  )
  return paths
    .flatMap((source) => SVGLoader.createShapes(source))
    .map(
      (shape) =>
        new THREE.Shape(
          shape
            .getPoints(18)
            .map(({ x, y }) => new THREE.Vector2((x - 50) * 0.52, (y - 50) * 0.52)),
        ),
    )
}

function pathStrip(space: Space, [from, to, style]: [Ground, Ground, string]) {
  const length = Math.hypot(to.x - from.x, to.z - from.z)
  const angle = Math.atan2(to.x - from.x, to.z - from.z)
  if (style === 'solid') {
    const path = space.prop({
      color: '#b59a76',
      size: [1.32, 0.035, length],
      at: [(from.x + to.x) / 2, 0.015, (from.z + to.z) / 2],
    })
    path.rotation.y = angle
    return
  }
  const pace = style === 'dash' ? 1.8 : 2.3
  const mark = style === 'dash' ? '#b9a489' : '#94bab0'
  for (let d = 0.75; d < length - 0.5; d += pace) {
    const x = THREE.MathUtils.lerp(from.x, to.x, d / length)
    const z = THREE.MathUtils.lerp(from.z, to.z, d / length)
    space.prop({
      color: mark,
      size: [0.27, 0.035, style === 'dash' ? 0.58 : 0.25],
      at: [x, 0.035, z],
    }).rotation.y = angle
  }
}

function tree(space: Space, xz: Ground, size: number) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12 * size, 0.22 * size, size * 2.15, 7),
    space.surface('#69513c'),
  )
  trunk.position.set(xz.x, size * 1.075, xz.z)
  const leaves = new THREE.Mesh(
    new THREE.IcosahedronGeometry(size * 1.16, 0),
    space.surface('#577041'),
  )
  leaves.scale.y = 1.28
  leaves.position.set(xz.x, size * 2.1, xz.z)
  space.root.add(trunk, leaves)
}

function surroundings(space: Space, board: Board) {
  const rocky = ['ridge', 'tunnel', 'section'].includes(board.terrain)
  const wooded = ['plain', 'woods', 'river'].includes(board.terrain)
  if (!rocky && !wooded) return

  const random = seededRandom(
    Array.from(board.title).reduce((sum, char) => sum + char.charCodeAt(0), 0),
  )
  const nodes = board.nodes.map(nodePoint)
  const boulder = new THREE.DodecahedronGeometry(1, 0)
  for (let i = 0; i < 38; i++) {
    const point = { x: random() * 51 - 25.5, z: random() * 51 - 25.5 }
    if (nodes.some((target) => Math.hypot(target.x - point.x, target.z - point.z) < 6.4)) continue
    const size = 0.6 + random() * 1.35
    if (wooded) tree(space, point, size)
    else {
      const rock = new THREE.Mesh(boulder, space.surface('#9c8675'))
      rock.position.set(point.x, 0.45 * size, point.z)
      rock.scale.set(size, size * 1.15, size * 1.4)
      rock.rotation.y = random() * Math.PI
      space.root.add(rock)
    }
  }
}

export function paintGround(space: Space, board: Board) {
  const floor =
    board.terrain === 'town' ? '#a89a83' : board.terrain === 'single' ? '#8a9b71' : '#879460'
  space.prop({ color: floor, size: [58, 0.25, 58], at: [0, -0.143, 0] })
  for (const [form, path] of boardTerrain[board.terrain]) {
    const feature = form.split('-').at(-1)!
    for (const shape of shapes(path)) {
      const mesh = paintSurface(space, shape, accents[feature])
      mesh.position.y = feature === 'water' ? 0.008 : 0.002
    }
  }
  for (const [from, to, style] of board.edges) {
    pathStrip(space, [nodePoint(board.nodes[from]), nodePoint(board.nodes[to]), style])
  }
  surroundings(space, board)
}

export { tree }
