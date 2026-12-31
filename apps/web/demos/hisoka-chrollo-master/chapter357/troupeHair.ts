import * as T from 'three'
import { kurapikaLock, type HairLock } from '$filmTour/tour/kurapikaGeometry'
import { mergeHumanDetails } from '$filmTour/tour/humanDetailGeometry'
import { flat } from '../../../src/lib/scenery/arena/set'

interface HairSection extends HairLock {
  shade: number
}

interface CapShape {
  width: number
  depth: number
  crown: number
  nape: number
  brow: number
}

function scalp(shape: CapShape) {
  const { width, depth, crown, nape, brow } = shape
  const columns = 32
  const rows = 10
  const positions: number[] = []
  const indices: number[] = []
  for (let row = 0; row <= rows; row++) {
    const fraction = row / rows
    for (let column = 0; column <= columns; column++) {
      const turn = (column / columns) * Math.PI * 2
      const forward = Math.max(0, Math.cos(turn))
      const rim = T.MathUtils.lerp(nape, brow, forward ** 2)
      const radius = Math.sin((fraction * Math.PI) / 2)
      positions.push(
        Math.sin(turn) * width * radius + 0.014 * (1 - fraction),
        rim + (crown - rim) * Math.cos((fraction * Math.PI) / 2),
        Math.cos(turn) * depth * radius - 0.011,
      )
      if (row >= rows || column >= columns) continue
      const a = row * (columns + 1) + column
      const b = a + columns + 1
      indices.push(a, b, a + 1, a + 1, b, b + 1)
    }
  }
  const cap = new T.BufferGeometry()
  cap.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  cap.setIndex(indices)
  cap.computeVertexNormals()
  return cap
}

function mesh(geometry: T.BufferGeometry, colour: number, name: string) {
  const material = flat(colour).clone()
  material.side = T.DoubleSide
  const hair = new T.Mesh(geometry, material)
  hair.name = name
  return hair
}

function locks(sections: HairSection[], name: string) {
  const group = new T.Group()
  group.name = name
  const colours = new Map<number, T.BufferGeometry[]>()
  for (const { shade, ...section } of sections) {
    const geometry = kurapikaLock(T, section)
    const existing = colours.get(shade)
    if (existing) existing.push(geometry)
    else colours.set(shade, [geometry])
  }
  for (const [shade, shapes] of colours) {
    group.add(mesh(mergeHumanDetails(shapes), shade, name))
  }
  return group
}

const gold = [0xd59c56, 0xca8c43, 0xe1aa65, 0xcc944e]
const silver = [0x697782, 0x809099, 0x74838e, 0x8b979d]

export function shalnarkHair(head: T.Object3D) {
  head.add(
    mesh(
      scalp({ width: 0.191, depth: 0.188, crown: 0.263, nape: -0.015, brow: 0.07 }),
      0xc68b48,
      'shalnark-hair-cap',
    ),
  )
  const bangs: HairSection[] = Array.from({ length: 9 }, (_, index) => {
    const x = (index - 4) * 0.037
    const edge = Math.abs(x) / 0.15
    return {
      points: [
        [0.08 + x * 0.4, 0.237 - edge * 0.016, -0.025],
        [0.044 + x * 0.67, 0.231 - edge * 0.052, 0.111 - edge * 0.02],
        [-0.027 + x * 0.93, 0.132 - edge * 0.017, 0.191 - edge * 0.021],
        [-0.043 + x * 0.91, 0.052 + edge * 0.039 + (index % 3) * 0.007, 0.197 - edge * 0.025],
      ],
      width: 0.035,
      depth: 0.012,
      shade: gold[index % gold.length],
    }
  })
  const temples: HairSection[] = [-1, 1].map((side) => ({
    points: [
      [side * 0.132, 0.168, 0.086],
      [side * 0.167, 0.106, 0.102],
      [side * 0.17, 0.042, 0.085],
      [side * 0.145, -0.02, 0.079],
    ],
    width: 0.028,
    depth: 0.012,
    shade: 0xbf8849,
  }))
  head.add(locks([...bangs, ...temples], 'shalnark-swept-fringe'))
}

function kortopiBackLocks() {
  return Array.from({ length: 13 }, (_, index): HairSection => {
    const angle = 1.1 + (index / 12) * (Math.PI * 2 - 2.2)
    const x = Math.sin(angle)
    const z = Math.cos(angle)
    const flare = Math.sin(index * 2.1) * 0.035
    const length = 0.78 + (index % 4) * 0.035
    return {
      points: [
        [x * 0.08, 0.232, z * 0.06],
        [x * 0.175, 0.072, z * 0.169],
        [x * 0.178 + flare, -0.33, z * 0.166],
        [x * (0.247 + flare), -length, z * 0.166 - 0.015],
      ],
      width: 0.046,
      depth: 0.028,
      segments: 16,
      shade: silver[index % silver.length],
    }
  })
}

const curtain: [number, number, number][] = [
  [-0.177, -0.205, 0.59],
  [-0.149, -0.165, 0.73],
  [-0.137, -0.112, 0.68],
  [-0.125, -0.065, 0.79],
  [-0.005, -0.069, 0.74],
  [0.032, -0.006, 0.67],
  [0.065, 0.066, 0.76],
  [0.107, 0.112, 0.64],
  [0.145, 0.179, 0.79],
  [0.178, 0.22, 0.69],
]

function kortopiCurtain() {
  return curtain.map(([x, end, length], i): HairSection => ({
    points: [
      [0.05 + x * 0.46, 0.235 - Math.abs(x) * 0.11, 0.071],
      [0.022 + x * 0.87, 0.135, 0.181 - Math.abs(x) * 0.09],
      [x, 0.028, Math.abs(x) > 0.13 ? 0.135 : 0.195],
      [(x + end) / 2, -0.25, 0.149 + (i % 3) * 0.011],
      [end, -length, 0.136 - (i % 4) * 0.018],
    ],
    width: i >= 2 && i <= 4 ? 0.021 : 0.037,
    depth: 0.014,
    segments: 20,
    shade: silver[(i + 1) % silver.length],
  }))
}

export function kortopiHair(head: T.Object3D) {
  const cap = mesh(
    scalp({ width: 0.187, depth: 0.181, crown: 0.253, nape: -0.036, brow: 0.106 }),
    0x73818a,
    'kortopi-hair-cap',
  )
  const back = locks(kortopiBackLocks(), 'kortopi-hair-fall')
  const front = locks(kortopiCurtain(), 'kortopi-hair-curtain')
  head.add(cap, back, front)
  return (seconds: number, walking: boolean) => {
    const amplitude = walking ? 0.027 : 0.009
    const frequency = walking ? 5.6 : 2.2
    back.rotation.x = -amplitude * Math.sin(seconds * frequency + 0.3)
    front.rotation.z = amplitude * Math.sin(seconds * frequency + 0.8)
    front.rotation.x = -0.35 * amplitude * Math.cos(seconds * frequency)
  }
}

export function machiHair(head: T.Object3D) {
  const loose: HairSection[] = [-1, 1].flatMap((side) =>
    [0, 1].map((index) => ({
      points: [
        [side * 0.107, 0.188, 0.084 - index * 0.042],
        [side * 0.143, 0.113, 0.108 - index * 0.043],
        [side * 0.147, 0.021, 0.101 - index * 0.04],
        [side * (0.128 + index * 0.037), -0.083 - index * 0.036, 0.092 - index * 0.044],
      ],
      width: 0.016,
      depth: 0.008,
      shade: index ? 0xbe758d : 0xd895a6,
    })),
  )
  head.add(locks(loose, 'machi-loose-face-locks'))
}
