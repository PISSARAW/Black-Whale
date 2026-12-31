import * as T from 'three'
import { buildHumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import type { Person } from '../people'
import { disc, bead } from './salon'

type Buffers = { vertices: number[]; normals: number[]; colors: number[]; indices: number[] }

// Bake each of Ship's posed passenger rigs into one painted miniature. The
// shared geometries and materials stay untouched when the board is disposed.
function append(buffers: Buffers, mesh: T.Mesh, tint: T.Color) {
  const g = mesh.geometry
  const p = g.getAttribute('position'),
    n = g.getAttribute('normal')
  const normalMatrix = new T.Matrix3().getNormalMatrix(mesh.matrixWorld)
  const v = new T.Vector3()
  const offset = buffers.vertices.length / 3
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld)
    buffers.vertices.push(v.x, v.y, v.z)
    if (n) v.fromBufferAttribute(n, i).applyNormalMatrix(normalMatrix)
    else v.set(0, 1, 0)
    buffers.normals.push(v.x, v.y, v.z)
    buffers.colors.push(tint.r, tint.g, tint.b)
  }
  const mirrored = mesh.matrixWorld.determinant() < 0
  const index = (i: number) => offset + (g.index?.getX(i) ?? i)
  const count = g.index?.count ?? p.count
  for (let i = 0; i + 2 < count; i += 3) {
    buffers.indices.push(index(i), index(i + (mirrored ? 2 : 1)), index(i + (mirrored ? 1 : 2)))
  }
}

function passenger(id: string) {
  const rig = buildHumanFigure({
    THREE: T,
    glow: (color, opacity) => new T.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 }),
    seen: {
      kind: 'avatar',
      id,
      at: [0, 0],
      y: 0,
      stage: 0,
      spaceId: 'council',
      tierId: 'interior',
      size: 0.42,
      colour: 0x355868,
      hidden: false,
      human: {
        identity: id,
        role: 'witness',
        pose: id === 'prince-woble' ? 'held' : 'idle',
        aura: 'none',
      },
    },
  })
  rig.animate(0.8)
  rig.root.updateMatrixWorld(true)
  const data: Buffers = { vertices: [], normals: [], colors: [], indices: [] }
  rig.lod.near.traverseVisible((node) => {
    if (!(node instanceof T.Mesh)) return
    const mat = node.material
    if (!mat.color || mat.side === T.BackSide || mat.opacity < 0.65) return
    append(data, node, mat.color)
  })
  const geometry = new T.BufferGeometry()
  geometry.setIndex(data.indices)
  geometry.setAttribute('position', new T.Float32BufferAttribute(data.vertices, 3))
  geometry.setAttribute('normal', new T.Float32BufferAttribute(data.normals, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(data.colors, 3))
  geometry.computeBoundingBox()
  geometry.translate(0, -geometry.boundingBox!.min.y, 0)
  return geometry
}

function justice() {
  const group = new T.Group()
  const gold = new T.MeshStandardMaterial({ color: 0xf9cd89, metalness: 0.45, roughness: 0.27 })
  disc(group, [0.08, 1.47, 0.74], gold)
  disc(group, [0.22, 0.11, 0.08], gold)
  const beam = new T.Mesh(new T.BoxGeometry(1.05, 0.072, 0.076), gold)
  beam.position.y = 1.27
  group.add(beam)
  for (const sign of [-1, 1]) {
    const tray = new T.Mesh(new T.SphereGeometry(0.21, 24, 10, 0, Math.PI * 2, Math.PI / 2), gold)
    tray.scale.y = 0.5
    tray.position.set(sign * 0.44, 0.68, 0)
    group.add(tray)
    for (const side of [-1, 1]) {
      const stem = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.63), gold)
      stem.position.set(sign * 0.44 + 0.1 * side, 0.98, 0)
      stem.rotation.z = side * 0.33
      group.add(stem)
    }
  }
  return group
}

export function piece(person: Person, brass: T.Material) {
  const root = new T.Group()
  root.name = person.camp
  const enamel = new T.MeshStandardMaterial({ color: 0x121e2b, metalness: 0.21, roughness: 0.43 })
  const signal = new T.MeshBasicMaterial()
  disc(root, [0.509, 0.14, 0.08], enamel)
  disc(root, [0.457, 0.043, 0.163], brass)
  disc(root, [0.43, 0.032, 0.183], enamel).receiveShadow = true
  bead(root, [0.501, 0.023, 0.039], brass)
  bead(root, [0.492, 0.016, 0.119], signal)
  bead(root, [0.565, 0.009, 0.009], signal)
  const figure =
    person.camp === 'justice-bureau'
      ? justice()
      : new T.Mesh(
          passenger(person.id),
          new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.13, roughness: 0.41 }),
        )
  figure.scale.setScalar(0.91)
  figure.position.y = 0.2
  root.add(figure)
  root.traverse((obj) => {
    if (obj instanceof T.Mesh) obj.castShadow = true
  })
  return { root, signal, person, figure }
}
