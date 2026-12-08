import * as THREE from 'three'
import { BanquetDetailBuilder, type Point3 } from '../../../src/lib/tour/banquetDetailBuilder'

const timber = [0x776b5a, 0x635b50, 0x8b7b62, 0x504a42, 0x9a8b71, 0x6f6556]
const fibre = [0x615748, 0x514b42, 0xa2967d, 0x4b453c]
const facing = [0xafa38a, 0x988b74, 0xbfb49a, 0x736d5d, 0x8d8980]
const iron = 0x383a37
const deep = 0x302d28
const tau = Math.PI * 2

type Frame = {
  at: Point3
  size: Point3
  rotation?: Point3
  shade: number
}

function randomSequence(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 0x100000000
  }
}

/** Box-local drafting keeps slats, corner cleats and breaks on the tilted face. */
function frameParts(into: BanquetDetailBuilder, frame: Frame) {
  const turn = new THREE.Euler(...(frame.rotation ?? [0, 0, 0]), 'ZYX')
  return (size: Point3, offset: Point3, colour: number) => {
    const local = new THREE.Vector3(...offset).applyEuler(turn)
    const at: Point3 = [frame.at[0] + local.x, frame.at[1] + local.y, frame.at[2] + local.z]
    into.box(size, { at, rotation: frame.rotation, colour })
  }
}

function sheathedPanel(into: BanquetDetailBuilder, frame: Frame) {
  const place = frameParts(into, frame)
  const [width, height, depth] = frame.size
  const edge = Math.min(width, height) * 0.057
  const centre = depth * 0.5
  const columns = Math.max(4, Math.round(width / 0.34))
  const widthPerBoard = width / columns
  place([width, height, depth], [0, 0, 0], timber[(frame.shade + 1) % timber.length]!)
  for (let lane = 0; lane < columns; lane++) {
    const x = (lane + 0.5) * widthPerBoard - width * 0.5
    const base = facing[(frame.shade + lane * 3) % facing.length]!
    place([widthPerBoard - 0.012, height - 0.014, 0.029], [x, 0, centre], base)
    place(
      [0.008, height * 0.72, 0.009],
      [x - widthPerBoard * 0.24, -height * 0.07, centre + 0.015],
      fibre[lane % fibre.length]!,
    )
  }
  for (const sign of [-1, 1]) {
    place(
      [edge, height, 0.075],
      [sign * (width - edge) * 0.5, 0, centre + 0.04],
      timber[frame.shade % timber.length]!,
    )
    place(
      [width - edge * 1.8, edge, 0.069],
      [0, sign * (height - edge) * 0.5, centre + 0.04],
      timber[(frame.shade + 2) % timber.length]!,
    )
    for (const x of [-width * 0.45, width * 0.45]) {
      place([0.036, 0.036, 0.008], [x, sign * (height - edge) * 0.5, centre + 0.079], iron)
    }
  }
}

function caseWithOpenFront(into: BanquetDetailBuilder, frame: Frame) {
  const place = frameParts(into, frame)
  const [width, height, depth] = frame.size
  const outer = facing[frame.shade % facing.length]!
  const edge = 0.095
  place([width, height, 0.078], [0, 0, -depth * 0.5], deep)
  for (const sign of [-1, 1]) {
    place([edge, height, depth], [sign * (width - edge) * 0.5, 0, 0], outer)
    place([width - edge * 2, edge, depth], [0, sign * (height - edge) * 0.5, 0], outer)
    for (let lane = 1; lane < 5; lane++) {
      const z = (lane / 5 - 0.5) * depth
      place(
        [0.007, height - edge * 2, 0.011],
        [sign * (width - edge * 2) * 0.5, 0, z],
        timber[lane]!,
      )
      place(
        [width - edge * 2, 0.008, 0.011],
        [0, sign * (height - edge * 2) * 0.5, z],
        timber[lane]!,
      )
    }
  }
  for (const x of [-width * 0.39, width * 0.39]) {
    place(
      [0.12, height - edge * 2, 0.074],
      [x, 0, -depth * 0.5 + 0.079],
      timber[frame.shade % timber.length]!,
    )
  }
}

function bareFrame(into: BanquetDetailBuilder, frame: Frame) {
  const place = frameParts(into, frame)
  const [width, height, depth] = frame.size
  const colour = timber[frame.shade % timber.length]!
  for (const sign of [-1, 1]) {
    place([0.095, height, depth], [sign * width * 0.5, 0, 0], colour)
    place([width, 0.095, depth], [0, sign * height * 0.5, 0], colour)
    place([0.14, 0.17, depth * 0.42], [sign * width * 0.46, height * 0.46, depth * 0.51], iron)
  }
  place([width, 0.068, depth * 0.84], [0, -height * 0.11, 0], colour)
}

function clearing(into: BanquetDetailBuilder) {
  into.box([30, 0.25, 30], { at: [0, -0.3, -3.2], colour: deep })
  into.box([11.18, 0.158, 14.15], { at: [0, -0.102, -0.975], colour: deep })
  const random = randomSequence(397)
  for (let lane = 0; lane < 36; lane++) {
    const x = (lane - 17.5) * 0.31
    const firstBreak = -6.9 + random() * 2.7
    const secondBreak = firstBreak + 2.8 + random() * 1.5
    const thirdBreak = secondBreak + 2.3 + random() * 2
    const boundaries = [-8.05, firstBreak, secondBreak, thirdBreak, 6.1]
    for (let segment = 0; segment < 4; segment++) {
      const first = boundaries[segment]!
      const last = boundaries[segment + 1]!
      const length = last - first
      const laneZ = (first + last) * 0.5
      into.box([0.303, 0.107, length - 0.016], {
        at: [x, -0.0535, laneZ],
        colour: timber[(lane + segment * 3) % timber.length]!,
      })
      for (let mark = 0; mark < 2; mark++) {
        const streakLength = 0.11 + (length - 0.11) * random() * 0.83
        const stripeStart = first + 0.036 + (length - streakLength - 0.071) * random()
        into.box([0.005 + 0.012 * random(), 0.004, streakLength], {
          at: [x + 0.11 * (random() - 0.5), 0.001, stripeStart + streakLength * 0.5],
          colour: fibre[(lane * 3 + mark) % fibre.length]!,
        })
      }
    }
  }
  const slabs: Point3[] = [
    [-4.25, 0, 2.36],
    [4.57, 0, 2.27],
    [4.42, 0, -2.58],
    [-4.52, 0, -3.58],
    [0.8, 0, 5.18],
  ]
  slabs.forEach(([x, y, z], index) => {
    into.box([1.37, 0.075, 1.04], {
      at: [x, y - 0.018, z],
      rotation: [0, 0.1 * (index - 2), 0],
      colour: facing[index % facing.length]!,
    })
  })
}

function salvageBackdrop(into: BanquetDetailBuilder) {
  const panels: Frame[] = [
    {
      at: [-5.55, 1.78, -2.87],
      size: [1.73, 4.12, 0.17],
      rotation: [-0.32, 0.09, -0.33],
      shade: 2,
    },
    { at: [-4.49, 2.19, -5.8], size: [1.32, 4.3, 0.21], rotation: [0.21, 0.15, 0.23], shade: 0 },
    { at: [-2.46, 1.3, -5.36], size: [2.41, 2.41, 0.17], rotation: [-0.14, 0.25, -0.18], shade: 3 },
    { at: [0.65, 1.88, -7.09], size: [2.6, 3.65, 0.18], rotation: [-0.16, -0.21, 0.25], shade: 0 },
    { at: [3.42, 1.78, -6.7], size: [2.35, 3.15, 0.14], rotation: [0.22, -0.25, -0.29], shade: 1 },
    { at: [5.56, 1.38, -3.42], size: [1.35, 2.89, 0.2], rotation: [-0.39, -0.55, 0.32], shade: 4 },
    { at: [6.74, 2.3, -7.58], size: [2.87, 4.18, 0.21], rotation: [-0.14, 0.12, -0.32], shade: 2 },
    { at: [-7.36, 1.11, -6.92], size: [2.13, 2.12, 0.13], rotation: [-0.21, 0.41, 0.38], shade: 1 },
  ]
  panels.forEach((frame) => sheathedPanel(into, frame))
  const hollowCases: Frame[] = [
    { at: [-1.46, 2.0, -7.36], size: [2.13, 3.15, 0.99], rotation: [0.25, 0.16, 0.25], shade: 0 },
    { at: [4.21, 0.97, -4.4], size: [1.76, 1.35, 0.91], rotation: [-0.11, -0.24, -0.1], shade: 1 },
    { at: [-4.98, 0.66, -1.6], size: [1.78, 1.23, 0.72], rotation: [-0.07, -0.51, 0.09], shade: 4 },
  ]
  hollowCases.forEach((frame) => caseWithOpenFront(into, frame))
}

function skeletalBackdrop(into: BanquetDetailBuilder) {
  const frames: Frame[] = [
    { at: [-6.4, 2.1, -8.98], size: [3.03, 3.81, 0.12], rotation: [-0.09, 0.2, 0.48], shade: 1 },
    { at: [0.97, 2.9, -9.43], size: [3.3, 4.13, 0.12], rotation: [0.16, -0.26, -0.36], shade: 5 },
    { at: [4.53, 2.68, -8.71], size: [2.67, 3.9, 0.13], rotation: [0.14, -0.34, 0.51], shade: 3 },
    { at: [6.89, 1.46, -3.68], size: [2.09, 2.8, 0.11], rotation: [0.18, -0.83, -0.31], shade: 1 },
  ]
  frames.forEach((frame) => bareFrame(into, frame))
  for (let rung = 0; rung < 9; rung++) {
    const x = -9.6 + rung * 2.38
    into.box([2.35, 1.65 + (rung % 3) * 0.7, 0.35], {
      at: [x, 0.87, -13.1 + (rung % 4) * 0.09],
      rotation: [0.07, 0.1 * (rung % 4), -0.15 + (rung % 3) * 0.15],
      colour: rung % 2 ? 0x423e35 : 0x36332f,
    })
  }
}

function droppedTimbers(into: BanquetDetailBuilder) {
  const random = randomSequence(395)
  for (const side of [-1, 1]) {
    for (let board = 0; board < 34; board++) {
      const z = -8.8 + random() * 13.3
      const x = side * (4.38 + random() * 3.8)
      const width = 0.06 + random() * 0.24
      const length = 0.56 + random() * 3.1
      const layer = (board % 6) * 0.07
      const skew = 0.31 * (random() - 0.5)
      into.box([width, 0.075 + random() * 0.09, length], {
        at: [x, layer + 0.075, z],
        rotation: [skew, random() * tau, -skew * 0.55],
        colour: timber[board % timber.length]!,
      })
    }
  }
  for (const x of [-3.6, 3.68]) {
    for (let piece = 0; piece < 3; piece++) {
      into.box([0.31, 0.11, 2.5], {
        at: [x + 0.25 * piece, 0.1 + 0.058 * piece, 4.45 - 0.39 * piece],
        rotation: [0.06, x > 0 ? 0.78 : -0.56, -0.049],
        colour: timber[(piece + 2) % timber.length]!,
      })
    }
  }
}

function landing(into: BanquetDetailBuilder, { at, size, shade }: Frame) {
  const [x, y, z] = at
  const [width, height, depth] = size
  const beams = 6
  into.box([width, height, depth], {
    at: [x, y - height * 0.5, z],
    colour: timber[shade]!,
  })
  for (let top = 0; top < beams; top++) {
    into.box([width / beams - 0.012, 0.043, depth + 0.06], {
      at: [x + ((top + 0.5) / beams - 0.5) * width, y + 0.0215, z],
      colour: timber[(shade + 2 + top) % timber.length]!,
    })
  }
  for (const brace of [-0.32, 0.32]) {
    into.box([0.09, height - 0.05, 0.065], {
      at: [x + width * brace, y - height * 0.5, z + depth * 0.51],
      colour: fibre[shade % fibre.length]!,
    })
  }
}

function blocking(root: THREE.Group) {
  const marks: Record<string, Point3> = {
    'ruins-leader-mark': [0, 0, 2.24],
    'ruins-west-seated-mark': [-3.13, 0.533, -0.38],
    'ruins-east-seated-mark': [3.36, 0.533, -0.43],
    'ruins-rear-platform-mark': [0.2, 0.733, -4.37],
  }
  for (const [name, point] of Object.entries(marks)) {
    const mark = new THREE.Object3D()
    mark.name = name
    mark.position.set(...point)
    root.add(mark)
  }
}

export function buildRuins(): THREE.Group {
  const surfaces = new BanquetDetailBuilder(THREE)
  clearing(surfaces)
  skeletalBackdrop(surfaces)
  salvageBackdrop(surfaces)
  droppedTimbers(surfaces)
  landing(surfaces, { at: [-3.25, 0.49, -0.38], size: [1.78, 0.49, 1.19], shade: 0 })
  landing(surfaces, { at: [3.24, 0.49, -0.43], size: [1.8, 0.49, 1.24], shade: 3 })
  landing(surfaces, { at: [0.08, 0.69, -4.37], size: [3.16, 0.69, 1.28], shade: 1 })
  const root = surfaces.finish('meteor-city-founding-ruins')
  blocking(root)
  return root
}
