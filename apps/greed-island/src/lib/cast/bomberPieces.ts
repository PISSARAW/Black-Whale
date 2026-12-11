import * as THREE from 'three'
import type { HumanFigure } from '$lib/tour/humanFigure'
import type { HumanProfile } from '$lib/tour/humanProfiles'
import { sculptGenthruHead } from './genthruHead'

type Vector = readonly [number, number, number]
type Paint = (color: number, opacity: number) => THREE.MeshBasicMaterial
type Pieces = { model: HumanFigure; paint: Paint; profile: HumanProfile; version: number }

function mesh(geometry: THREE.BufferGeometry, material: THREE.Material, position: Vector) {
  const part = new THREE.Mesh(geometry, material)
  part.position.set(...position)
  return part
}

function bar(options: { a: Vector; b: Vector; radius: number; material: THREE.Material }) {
  const { a, b, radius, material } = options
  const from = new THREE.Vector3(...a),
    to = new THREE.Vector3(...b)
  const delta = to.clone().sub(from)
  const part = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, delta.length(), 5),
    material,
  )
  part.position.copy(from.addScaledVector(delta, 0.5))
  part.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize())
  return part
}

function genthruGlasses(head: THREE.Object3D, { paint, version }: Pieces) {
  const glass = paint(
    [0xf0f0eb, 0xabc4d1, 0xb7c4c0][version] ?? 0xf0f0eb,
    version === 2 ? 0.72 : 0.3,
  )
  const frame = paint(0x282629, 1)
  for (const sign of [-1, 1]) {
    const points = [
      [0.019, 0.026],
      [0.047, 0.047],
      [0.108, 0.05],
      [0.142, 0.032],
      [0.123, -0.012],
      [0.089, -0.021],
      [0.04, -0.01],
    ].map(([x, y]) => new THREE.Vector2(sign * x, y))
    const rise = [0.2, 0.13, 0.31][version] ?? 0.2
    const height = [0.83, 1, 0.85][version] ?? 1
    const outline = points.map(([x, y]) => [x, y * height + Math.abs(x) * rise, 0.177] as const)
    const lens = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)))
    head.add(mesh(new THREE.ShapeGeometry(lens), glass, [0, 0, 0.176]))
    outline.forEach((a, index) =>
      head.add(
        bar({ a, b: outline[(index + 1) % outline.length], radius: 0.0038, material: frame }),
      ),
    )
    head.add(
      bar({
        a: [sign * 0.14, 0.032, 0.177],
        b: [sign * 0.159, 0.027, -0.015],
        radius: 0.003,
        material: frame,
      }),
    )
  }
  head.add(
    bar({ a: [-0.022, 0.027, 0.177], b: [0.022, 0.027, 0.177], radius: 0.004, material: frame }),
  )
}

function genthruScarf({ model, paint, version }: Pieces) {
  const cloth = paint([0xaca9a3, 0x346766, 0x2589c5][version] ?? 0xaca9a3, 1)
  const wrap = mesh(new THREE.TorusGeometry(0.117, 0.037, 8, 24), cloth, [0, 1.446, 0.018])
  wrap.rotation.x = Math.PI / 2.3
  wrap.scale.set(1.17, 0.92, 0.91)
  const knot = mesh(new THREE.SphereGeometry(0.041, 10, 7), cloth, [0, 1.435, 0.142])
  const ends = new THREE.Shape([
    new THREE.Vector2(-0.031, 0),
    new THREE.Vector2(0.03, -0.008),
    new THREE.Vector2(0.062, -0.36),
    new THREE.Vector2(0.007, -0.392),
    new THREE.Vector2(-0.007, -0.332),
    new THREE.Vector2(-0.065, -0.313),
  ])
  const tails = mesh(
    new THREE.ExtrudeGeometry(ends, { depth: 0.015, bevelEnabled: false }),
    cloth,
    [0, 1.432, 0.148],
  )
  model.turns.add(wrap, knot, tails)
}

function genthruCoat({ model, paint, profile, version }: Pieces) {
  const coat = paint(profile.jacket, 1),
    trim = paint(profile.accent, 1)
  const skirt = mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.228, 0.555),
        new THREE.Vector2(0.219, 0.8),
        new THREE.Vector2(0.197, 1.05),
      ],
      28,
    ),
    coat,
    [0, 0, 0],
  )
  skirt.scale.z = 0.73
  const hem = mesh(
    new THREE.LatheGeometry([new THREE.Vector2(0.23, 0.55), new THREE.Vector2(0.228, 0.582)], 28),
    trim,
    [0, 0, 0],
  )
  hem.scale.z = 0.733
  model.turns.add(skirt, hem)
  for (const [x, y, z] of [
    [-0.091, 0.88, 0.152],
    [0.096, 0.725, 0.158],
  ]) {
    model.turns.add(mesh(new THREE.BoxGeometry(0.035, 0.27, 0.012), trim, [x, y, z]))
    model.turns.add(mesh(new THREE.BoxGeometry(0.144, 0.034, 0.012), trim, [x, y + 0.014, z]))
  }
  const sleeve = model.turns.getObjectByName('shoulder-right')
  const panel = version === 1 ? sleeve : sleeve?.children[2]
  panel?.traverse((node) => {
    if (
      node instanceof THREE.Mesh &&
      node.material instanceof THREE.MeshBasicMaterial &&
      node.material.color.getHex() === profile.jacket &&
      node.material.side !== THREE.BackSide
    ) {
      node.material = trim
    }
  })
}

export function addGenthruPieces(options: Pieces) {
  const head = options.model.turns.getObjectByName(`manga-head:${options.profile.likeness}`)
  if (head) {
    sculptGenthruHead({ head, ...options })
    genthruGlasses(head, options)
  }
  genthruCoat(options)
  genthruScarf(options)
}

export function addBomberEmblem(options: Pieces & { id: 'bara' | 'sub' }) {
  const { model, paint, id } = options
  const head = model.turns.getObjectByName(`manga-head:${id}`)
  const points =
    id === 'bara'
      ? [
          [-0.54, 0.32],
          [-0.31, -0.02],
          [-0.12, -0.04],
          [-0.12, 0.58],
          [0.12, 0.58],
          [0.12, -0.04],
          [0.31, -0.02],
          [0.54, 0.32],
          [0.55, -0.15],
          [0.16, -0.32],
          [0.16, -0.65],
          [-0.16, -0.65],
          [-0.16, -0.32],
          [-0.55, -0.15],
        ]
      : [
          [-0.65, 0.38],
          [-0.31, 0.24],
          [-0.15, 0.1],
          [0, 0.32],
          [0.15, 0.1],
          [0.31, 0.24],
          [0.65, 0.38],
          [0.53, -0.01],
          [0.21, -0.39],
          [0, -0.59],
          [-0.21, -0.39],
          [-0.53, -0.01],
        ]
  const mark = new THREE.ShapeGeometry(
    new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))),
  )
  const face = mesh(mark, paint(0x383036, 1), [0, 0.108, 0.174])
  face.scale.setScalar(0.074)
  head?.add(face)
  const chest = mesh(mark, paint(id === 'bara' ? 0xe9e5e0 : 0x282335, 1), [0, 1.22, 0.165])
  chest.scale.setScalar(0.215)
  model.turns.add(chest)
}
