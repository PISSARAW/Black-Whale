import * as T from 'three'
import { kurapikaLock, type HairLock } from '$filmTour/tour/kurapikaGeometry'
import { mergeHumanDetails } from '$filmTour/tour/humanDetailGeometry'
import { flat } from '../set'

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
      const turn = column / columns * Math.PI * 2
      const forward = Math.max(0, Math.cos(turn))
      const rim = T.MathUtils.lerp(nape, brow, forward ** 2)
      const radius = Math.sin(fraction * Math.PI / 2)
      positions.push(
        Math.sin(turn) * width * radius + .014 * (1 - fraction),
        rim + (crown - rim) * Math.cos(fraction * Math.PI / 2),
        Math.cos(turn) * depth * radius - .011,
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
  head.add(mesh(scalp({ width: .191, depth: .188, crown: .263, nape: -.015, brow: .07 }),
    0xc68b48, 'shalnark-hair-cap'))
  const bangs: HairSection[] = Array.from({ length: 9 }, (_, index) => {
    const x = (index - 4) * .037
    const edge = Math.abs(x) / .15
    return {
      points: [
        [.08 + x * .40, .237 - edge * .016, -.025],
        [.044 + x * .67, .231 - edge * .052, .111 - edge * .02],
        [-.027 + x * .93, .132 - edge * .017, .191 - edge * .021],
        [-.043 + x * .91, .052 + edge * .039 + (index % 3) * .007, .197 - edge * .025],
      ],
      width: .035,
      depth: .012,
      shade: gold[index % gold.length],
    }
  })
  const temples: HairSection[] = [-1, 1].map(side => ({
    points: [[side * .132, .168, .086], [side * .167, .106, .102], [side * .17, .042, .085],
      [side * .145, -.02, .079]],
    width: .028, depth: .012, shade: 0xbf8849,
  }))
  head.add(locks([...bangs, ...temples], 'shalnark-swept-fringe'))
}

function kortopiBackLocks() {
  return Array.from({ length: 13 }, (_, index): HairSection => {
    const angle = 1.1 + index / 12 * (Math.PI * 2 - 2.2)
    const x = Math.sin(angle)
    const z = Math.cos(angle)
    const flare = Math.sin(index * 2.1) * .035
    const length = .78 + (index % 4) * .035
    return {
      points: [
        [x * .08, .232, z * .06],
        [x * .175, .072, z * .169],
        [x * .178 + flare, -.33, z * .166],
        [x * (.247 + flare), -length, z * .166 - .015],
      ],
      width: .046,
      depth: .028,
      segments: 16,
      shade: silver[index % silver.length],
    }
  })
}

const curtain: [number, number, number][] = [
  [-.177, -.205, .59], [-.149, -.165, .73], [-.137, -.112, .68],
  [-.125, -.065, .79], [-.005, -.069, .74], [.032, -.006, .67],
  [.065, .066, .76], [.107, .112, .64], [.145, .179, .79], [.178, .220, .69],
]

function kortopiCurtain() {
  return curtain.map(([x, end, length], i): HairSection => ({
    points: [
      [.05 + x * .46, .235 - Math.abs(x) * .11, .071],
      [.022 + x * .87, .135, .181 - Math.abs(x) * .09],
      [x, .028, Math.abs(x) > .13 ? .135 : .195],
      [(x + end) / 2, -.25, .149 + (i % 3) * .011],
      [end, -length, .136 - (i % 4) * .018],
    ],
    width: i >= 2 && i <= 4 ? .021 : .037,
    depth: .014,
    segments: 20,
    shade: silver[(i + 1) % silver.length],
  }))
}

export function kortopiHair(head: T.Object3D) {
  const cap = mesh(scalp({ width: .187, depth: .181, crown: .253, nape: -.036, brow: .106 }),
    0x73818a, 'kortopi-hair-cap')
  const back = locks(kortopiBackLocks(), 'kortopi-hair-fall')
  const front = locks(kortopiCurtain(), 'kortopi-hair-curtain')
  head.add(cap, back, front)
  return (seconds: number, walking: boolean) => {
    const amplitude = walking ? .027 : .009
    const frequency = walking ? 5.6 : 2.2
    back.rotation.x = -amplitude * Math.sin(seconds * frequency + .3)
    front.rotation.z = amplitude * Math.sin(seconds * frequency + .8)
    front.rotation.x = -.35 * amplitude * Math.cos(seconds * frequency)
  }
}

export function machiHair(head: T.Object3D) {
  const loose: HairSection[] = [-1, 1].flatMap(side => [0, 1].map(index => ({
    points: [
      [side * .107, .188, .084 - index * .042],
      [side * .143, .113, .108 - index * .043],
      [side * .147, .021, .101 - index * .040],
      [side * (.128 + index * .037), -.083 - index * .036, .092 - index * .044],
    ],
    width: .016,
    depth: .008,
    shade: index ? 0xbe758d : 0xd895a6,
  })))
  head.add(locks(loose, 'machi-loose-face-locks'))
}
