import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]
type Letter = { width: number; strokes: readonly (readonly (readonly [number, number])[])[] }

const pale = '#c9bba2'
const trim = '#7a6457'
const dark = '#352e2c'
const ivory = '#ecdbb8'
const bayX = -2.29

// The lettering is model geometry so it remains visible from the street without loading a font.
const letters: Record<string, Letter> = {
  A: {
    width: 0.83,
    strokes: [
      [
        [0.04, 0.12],
        [0.18, 0.02],
        [0.27, 0.11],
        [0.56, 0.79],
      ],
      [
        [0.56, 0.79],
        [0.79, 0.025],
      ],
      [
        [0.23, 0.29],
        [0.67, 0.29],
      ],
      [
        [0.65, 0.02],
        [0.83, 0.02],
      ],
    ],
  },
  m: {
    width: 0.76,
    strokes: [
      [
        [0.02, 0.43],
        [0.12, 0.46],
        [0.12, 0.02],
      ],
      [
        [0.12, 0.32],
        [0.26, 0.46],
        [0.39, 0.35],
        [0.39, 0.02],
      ],
      [
        [0.39, 0.32],
        [0.54, 0.46],
        [0.67, 0.35],
        [0.67, 0.03],
        [0.76, 0.04],
      ],
    ],
  },
  a: {
    width: 0.54,
    strokes: [
      [
        [0.39, 0.36],
        [0.24, 0.46],
        [0.1, 0.37],
        [0.065, 0.14],
        [0.17, 0.025],
        [0.31, 0.08],
        [0.39, 0.21],
      ],
      [
        [0.41, 0.44],
        [0.41, 0.07],
        [0.45, 0.02],
        [0.53, 0.06],
      ],
    ],
  },
  n: {
    width: 0.57,
    strokes: [
      [
        [0.02, 0.43],
        [0.13, 0.46],
        [0.13, 0.02],
      ],
      [
        [0.13, 0.32],
        [0.29, 0.46],
        [0.43, 0.36],
        [0.43, 0.08],
        [0.49, 0.025],
        [0.57, 0.07],
      ],
    ],
  },
  d: {
    width: 0.57,
    strokes: [
      [
        [0.42, 0.35],
        [0.26, 0.46],
        [0.12, 0.36],
        [0.08, 0.16],
        [0.2, 0.03],
        [0.35, 0.09],
        [0.42, 0.22],
      ],
      [
        [0.31, 0.71],
        [0.45, 0.74],
        [0.45, 0.09],
        [0.5, 0.023],
        [0.57, 0.06],
      ],
    ],
  },
  i: {
    width: 0.27,
    strokes: [
      [
        [0.015, 0.42],
        [0.13, 0.45],
        [0.13, 0.08],
        [0.17, 0.025],
        [0.27, 0.07],
      ],
      [
        [0.12, 0.59],
        [0.12, 0.62],
      ],
    ],
  },
  e: {
    width: 0.49,
    strokes: [
      [
        [0.09, 0.24],
        [0.37, 0.3],
        [0.43, 0.38],
        [0.3, 0.46],
        [0.14, 0.39],
        [0.07, 0.21],
        [0.19, 0.04],
        [0.34, 0.03],
        [0.49, 0.12],
      ],
    ],
  },
}

function sign({ box, mesh }: Kit) {
  box(trim, [4.12, 0.75, 0.15], [bayX, 3.83, 0.19])
  box(dark, [4.01, 0.66, 0.05], [bayX, 3.83, 0.28])
  for (const side of [-1, 1]) {
    box(ivory, [3.84, 0.019, 0.015], [bayX, 3.83 + side * 0.283, 0.31])
    box(ivory, [0.019, 0.59, 0.015], [bayX + side * 1.92, 3.83, 0.31])
  }

  const scale = 0.69
  const word = Array.from('Amandine', (letter) => letters[letter])
  const width = word.reduce((sum, { width }) => sum + width + 0.08, -0.08)
  let x = -width / 2
  const strokes = word.flatMap(({ width, strokes }, index) => {
    const shapes = strokes.map((stroke) => {
      const points = stroke.map(([px, py]) => new THREE.Vector3((x + px) * scale, py * scale, 0))
      const curve = new THREE.CatmullRomCurve3(points)
      return new THREE.TubeGeometry(curve, points.length * 5, index === 0 ? 0.021 : 0.017, 5)
    })
    x += width + 0.08
    return shapes
  })
  mesh('Amandine lettering', () => mergeGeometries(strokes), {
    color: ivory,
    at: [bayX, 3.588, 0.32],
  })
  strokes.forEach((geometry) => geometry.dispose())
}

function lattice({ box, mesh }: Kit) {
  const width = 3.78
  const height = 2.75
  const bottom = 0.48
  const slope = 1.44
  const rails: THREE.BoxGeometry[] = []
  box('#322f32', [width, height, 0.08], [bayX, bottom + height / 2, 0.078])

  for (const direction of [-1, 1]) {
    for (let intercept = -3.72; intercept <= 3.75; intercept += 0.29) {
      // Clip both diagonals to the inside of the rectangular frame.
      const limits = [-width / 2, width / 2].map((x) => (x - intercept) * slope * direction)
      const lower = Math.max(0, Math.min(...limits))
      const upper = Math.min(height, Math.max(...limits))
      if (lower >= upper) continue

      const midpoint = (lower + upper) / 2
      const length = (upper - lower) * Math.hypot(1, 1 / slope)
      rails.push(
        new THREE.BoxGeometry(0.021, length, 0.028)
          .rotateZ(-direction * Math.atan(1 / slope))
          .translate(intercept + (direction * midpoint) / slope, midpoint, direction * 0.012),
      )
    }
  }

  mesh('Diamond grille', () => mergeGeometries(rails), {
    color: '#75675f',
    at: [bayX, bottom, 0.127],
  })
  rails.forEach((geometry) => geometry.dispose())
}

function windowBay(kit: Kit) {
  const { box } = kit
  box('#5a4d47', [4.29, 3.33, 0.12], [bayX, 1.665, 0.044])
  lattice(kit)

  for (const side of [-1, 1]) {
    box(trim, [0.17, 3.35, 0.2], [bayX + side * 1.98, 1.675, 0.135])
    box('#a28a69', [0.035, 2.85, 0.04], [bayX + side * 1.889, 1.85, 0.253])
  }
  box(trim, [4.13, 0.12, 0.2], [bayX, 3.295, 0.154])
  box('#967e69', [4.18, 0.36, 0.23], [bayX, 0.25, 0.155])
  for (const y of [0.09, 0.17, 0.25, 0.33, 0.41]) {
    box('#5d4f45', [4.16, 0.02, 0.023], [bayX, y, 0.277])
  }
  box(pale, [4.08, 0.065, 0.32], [bayX, 0.033, 0.18])
  sign(kit)
}

export function buildAmandineBay() {
  const kit = atlasKit()
  windowBay(kit)
  for (const part of kit.root.children) part.position.x -= bayX
  return kit.root
}

function facade(kit: Kit) {
  const { box } = kit
  box('#ab9480', [4.62, 4.38, 2.25], [bayX, 2.19, -1.08])
  const bayStart = kit.root.children.length
  windowBay(kit)
  const bay = new THREE.Group()
  bay.name = 'Vitrine et enseigne d’Amandine'
  bay.add(...kit.root.children.slice(bayStart))
  kit.root.add(bay)

  const porchStart = kit.root.children.length
  box('#8e7866', [0.58, 3.54, 0.52], [0.27, 1.77, -0.11])
  for (let row = 0; row < 24; row += 1) {
    box('#a58c76', [0.52, 0.019, 0.022], [0.27, 0.11 + row * 0.14, 0.16])
  }
  box(dark, [0.24, 0.24, 0.046], [0.27, 2.26, 0.186]).rotation.z = Math.PI / 4
  box(ivory, [0.174, 0.174, 0.021], [0.27, 2.26, 0.216]).rotation.z = Math.PI / 4
  box(trim, [0.094, 0.094, 0.012], [0.27, 2.26, 0.232]).rotation.z = Math.PI / 4

  box('#211f22', [2.28, 3.48, 0.24], [1.69, 1.74, -1.45])
  box('#493e3a', [0.09, 3.48, 1.52], [0.584, 1.74, -0.668])
  box('#554740', [0.08, 3.48, 1.52], [2.74, 1.74, -0.668])
  box('#827364', [2.25, 0.065, 1.66], [1.67, 0.033, -0.63])
  box('#ad9983', [3.22, 0.9, 2.22], [1.65, 3.93, -1.065])
  box(trim, [2.5, 0.12, 0.31], [1.65, 3.46, 0.088])
  box(pale, [0.62, 3.58, 0.58], [3.04, 1.79, -0.08])
  for (let row = 0; row < 10; row += 1) {
    const x = 2.81 + ((row * 7) % 4) * 0.08
    const width = 0.1 + ((row * 3) % 5) * 0.055
    box(
      row % 3 === 0 ? '#a99983' : '#b5a68e',
      [width, 0.024, 0.017],
      [x + width / 2, 0.23 + row * 0.337, 0.219],
    ).rotation.z = ((row % 4) - 1.5) * 0.12
  }
  box('#cab49a', [8.02, 0.14, 2.4], [-0.62, 4.39, -1.05])
  const porch = new THREE.Group()
  porch.name = 'Porche maçonné d’Amandine'
  porch.add(...kit.root.children.slice(porchStart))
  kit.root.add(porch)
  return { bay, porch }
}

function connect(
  { mesh }: Kit,
  [start, end]: readonly [Point, Point],
  [top, bottom]: readonly [number, number],
) {
  const direction = new THREE.Vector3(...end).sub(new THREE.Vector3(...start))
  const length = direction.length()
  const at = start.map((value, index) => (value + end[index]) / 2) as [number, number, number]
  const branch = mesh(
    `branch-${length}-${top}-${bottom}`,
    () => new THREE.CylinderGeometry(top, bottom, length, 8),
    { color: '#765747', at },
  )
  branch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
}

function street(kit: Kit) {
  const { box, tube, ovoid } = kit
  box('#9e9082', [11.77, 0.23, 5.85], [1.13, -0.115, 0.34])
  const pavementStart = kit.root.children.length
  const paving = ['#b2a492', '#bcad9c', '#a89a8b', '#a19588', '#b6a795']
  for (let row = 0; row < 6; row += 1) {
    for (let col = 0; col < 14; col += 1) {
      const shade = paving[(col * 7 + row * 3) % paving.length]
      const x = -4.32 + col * 0.81 + (row % 2) * 0.16
      box(shade, [0.786, 0.038, 0.455], [x, 0.019, 0.59 + row * 0.47])
    }
  }
  const pavement = new THREE.Group()
  pavement.name = 'Pavés de la rue d’Amandine'
  pavement.add(...kit.root.children.slice(pavementStart))
  kit.root.add(pavement)

  const neighborStart = kit.root.children.length
  box('#b2a393', [3.55, 4.17, 1.92], [5.15, 2.085, -1.25])
  box('#ac927c', [3.63, 0.13, 2.03], [5.15, 4.16, -1.21])
  for (const x of [3.86, 4.98, 6.1]) {
    box('#9b7d63', [0.78, 2.85, 0.18], [x, 1.84, -0.204])
    box('#544849', [0.6, 2.62, 0.07], [x, 1.84, -0.103])
    box('#847674', [0.47, 1.73, 0.024], [x, 2.17, -0.06])
    box(trim, [0.6, 0.07, 0.032], [x, 1.48, -0.048])
    box(trim, [0.055, 1.73, 0.035], [x, 2.17, -0.044])
  }
  const neighbor = new THREE.Group()
  neighbor.name = 'Façade voisine d’Amandine'
  neighbor.add(...kit.root.children.slice(neighborStart))
  kit.root.add(neighbor)

  const terraceStart = kit.root.children.length
  const notice = box('#604e44', [0.55, 0.73, 0.08], [3.58, 0.4, 0.88])
  notice.rotation.set(-0.2, 0.25, -0.035)
  const inset = box('#cbba9c', [0.42, 0.49, 0.021], [3.59, 0.43, 0.929])
  inset.rotation.copy(notice.rotation)
  for (const y of [0.39, 0.47, 0.55]) {
    box('#877566', [0.28, 0.023, 0.02], [3.59, y, 0.985 - (y - 0.4) * 0.2]).rotation.copy(
      notice.rotation,
    )
  }

  for (const [x, z] of [
    [4.56, 1.85],
    [6.12, 1.62],
  ]) {
    tube({ color: trim, top: 0.035, bottom: 0.071, height: 0.67, at: [x, 0.37, z] })
    tube({ color: '#9e8065', top: 0.38, bottom: 0.38, height: 0.069, at: [x, 0.71, z], sides: 14 })
    for (const side of [-1, 1]) {
      const cz = z + side * 0.63
      box('#96785d', [0.37, 0.057, 0.32], [x, 0.42, cz])
      box(trim, [0.35, 0.075, 0.05], [x, 0.752, cz + side * 0.13])
      for (const dx of [-0.135, 0.135]) {
        box(trim, [0.038, 0.43, 0.038], [x + dx, 0.22, cz - side * 0.12])
        box(trim, [0.038, 0.74, 0.038], [x + dx, 0.38, cz + side * 0.13])
      }
    }
  }

  connect(
    kit,
    [
      [6.5, 0.037, 0.57],
      [6.33, 2.9, 0.54],
    ],
    [0.122, 0.225],
  )
  connect(
    kit,
    [
      [6.33, 2.59, 0.54],
      [5.57, 3.83, 0.72],
    ],
    [0.071, 0.122],
  )
  connect(
    kit,
    [
      [6.33, 2.79, 0.54],
      [6.51, 4.04, 0.09],
    ],
    [0.066, 0.117],
  )
  connect(
    kit,
    [
      [5.83, 3.41, 0.65],
      [5.11, 3.88, 0.47],
    ],
    [0.037, 0.073],
  )
  ovoid('#676951', [1.01, 0.53, 0.73], { at: [5.3, 4.24, 0.41], angular: true })
  ovoid('#555741', [0.85, 0.53, 0.78], { at: [6.29, 4.47, 0.2], angular: true })
  ovoid('#77765a', [0.73, 0.48, 0.61], { at: [5.9, 4.58, 0.74], angular: true })
  const terrace = new THREE.Group()
  terrace.name = 'Terrasse d’Amandine'
  terrace.add(...kit.root.children.slice(terraceStart))
  kit.root.add(terrace)
  return { pavement, neighbor, terrace }
}

export function buildAmandineFront() {
  const kit = atlasKit()
  const wall = kit.root
  const { bay, porch } = facade(kit)
  bay.removeFromParent()
  porch.removeFromParent()
  const outside = street(atlasKit())
  return { wall, bay, porch, ...outside }
}

export function build(): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Amandine'
  facade(kit)
  street(kit)
  return kit.root
}
