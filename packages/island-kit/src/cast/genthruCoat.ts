import * as THREE from 'three'
import type { HumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import type { HumanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { dressSurface } from './biscuitSkirt'

type CoatRig = {
  model: HumanFigure
  paint: (color: number, opacity: number) => THREE.MeshBasicMaterial
  profile: HumanProfile
  version: number
}

type Point = [number, number]

function clothMesh(shape: THREE.BufferGeometry, material: THREE.MeshBasicMaterial, name: string) {
  const mesh = new THREE.Mesh(shape, material)
  mesh.name = name
  return mesh
}

function hemPoint(rawAngle: number, drop: number, anime: boolean): [number, number, number] {
  const opening = (anime ? 0.015 + 0.38 * drop ** 2.4 : 0.035) * Math.PI
  const angle = opening + rawAngle * (1 - opening / Math.PI)
  const radius = 0.194 + 0.053 * drop + (anime ? 0.047 * drop ** 3 : 0)
  return [
    Math.sin(angle) * radius,
    1.083 - drop * (anime ? 0.64 : 0.61),
    Math.cos(angle) * radius * 0.73,
  ]
}

function stripe(points: Point[], trim: THREE.MeshBasicMaterial, depth: number) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))
  const geometry = new THREE.ShapeGeometry(shape)
  const coords = geometry.getAttribute('position')
  for (let i = 0; i < coords.count; i++) {
    const x = coords.getX(i)
    coords.setZ(i, depth - 1.24 * x * x)
  }
  return clothMesh(geometry, trim, 'genthru-coat-inlay')
}

function frontMarks(trim: THREE.MeshBasicMaterial, anime: boolean) {
  const widths = anime ? [0.023, 0.024] : [0.032, 0.028]
  const crosses = anime
    ? [
        [-0.085, 0.88],
        [0.095, 0.74],
      ]
    : [
        [-0.1, 0.89],
        [0.115, 0.748],
      ]
  return crosses.flatMap(([x, y], i) => {
    const w = widths[i]
    return [
      stripe(
        [
          [x - w / 2, y - 0.122],
          [x + w / 2, y - 0.124],
          [x + w / 2, y + 0.118],
          [x - w / 2, y + 0.123],
        ],
        trim,
        0.19,
      ),
      stripe(
        [
          [x - 0.065, y - 0.014],
          [x + 0.065, y - 0.01],
          [x + 0.065, y + 0.014],
          [x - 0.065, y + 0.01],
        ],
        trim,
        0.191,
      ),
    ]
  })
}

function finishSleeves({ model, paint, profile, version }: CoatRig, trim: THREE.MeshBasicMaterial) {
  if (version === 1) {
    model.turns.getObjectByName('shoulder-right')?.traverse((node) => {
      if (
        node instanceof THREE.Mesh &&
        node.material instanceof THREE.MeshBasicMaterial &&
        node.material.side !== THREE.BackSide &&
        node.material.color.getHex() === profile.jacket
      )
        node.material = trim
    })
  }
  const cuff = version === 1 ? paint(0xb9cbd9, 1) : trim
  for (const wrist of model.joints.hands) {
    const edge = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.063, 0.047, 12), cuff)
    edge.name = 'genthru-cuff'
    edge.position.y = 0.035
    wrist.add(edge)
  }
  const shoe = paint(version === 1 ? 0x462742 : 0x283238, 1)
  for (const foot of model.joints.feet) {
    foot.traverse((node) => {
      if (
        node instanceof THREE.Mesh &&
        node.material instanceof THREE.MeshBasicMaterial &&
        node.material.side !== THREE.BackSide
      )
        node.material = shoe
    })
  }
}

export function addGenthruCoat(rig: CoatRig) {
  const { model, paint, profile, version } = rig
  const anime = version === 2
  const fabric = paint(profile.jacket, 1).clone()
  const trim = paint(profile.accent, 1).clone()
  fabric.side = trim.side = THREE.DoubleSide
  const cut = dressSurface((angle, drop) => hemPoint(angle, drop, anime), 52, 18)
  const hem = dressSurface((angle, drop) => hemPoint(angle, 0.954 + drop * 0.046, anime), 52, 2)
  hem.scale(1.007, 1, 1.007)
  const seam = [0, Math.PI * 2 - 0.075].map((edge) => {
    const shape = dressSurface((angle, drop) => hemPoint(edge + angle * 0.012, drop, anime), 2, 18)
    shape.scale(1.012, 1, 1.012)
    return clothMesh(shape, trim, 'genthru-coat-opening')
  })
  const lapel = stripe(
    [
      [0.096, 1.225],
      [0.124, 1.224],
      [0.149, 1.409],
      [0.122, 1.41],
    ],
    trim,
    0.148,
  )
  model.turns.add(
    clothMesh(cut, fabric, anime ? 'genthru-2011-split-coat' : 'genthru-ova-coat'),
    clothMesh(hem, trim, 'genthru-coat-hem'),
    ...seam,
    lapel,
    ...frontMarks(trim, anime),
  )
  finishSleeves(rig, trim)
}
