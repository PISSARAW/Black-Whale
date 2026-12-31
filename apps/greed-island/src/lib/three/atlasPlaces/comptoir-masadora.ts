import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

const dome = { width: 2.85, height: 3.24, depth: 1.94 }
const opening = { radius: 0.66, spring: 1.08 }

function domeFront(x: number, y: number) {
  return dome.depth * Math.sqrt(Math.max(0, 1 - (x / dome.width) ** 2 - (y / dome.height) ** 2))
}

function facadeShell() {
  const vertices: number[] = []
  const faces: number[] = []
  const columns = 22
  const topOfArch = opening.spring + opening.radius
  const levels = [0, opening.spring, topOfArch, dome.height].map((y) => Math.asin(y / dome.height))
  const rows = levels.flatMap((angle, index) =>
    index === 0
      ? [angle]
      : Array.from({ length: 10 }, (_, step) =>
          THREE.MathUtils.lerp(levels[index - 1], angle, (step + 1) / 10),
        ),
  )
  for (const [row, latitude] of rows.entries()) {
    const radius = Math.cos(latitude)
    const y = dome.height * Math.sin(latitude)
    const rise = THREE.MathUtils.clamp(y - opening.spring, 0, opening.radius)
    const gap = Math.sqrt(opening.radius ** 2 - rise ** 2)
    const start = Math.asin(Math.min(1, gap / (dome.width * radius)))
    for (const side of [-1, 1]) {
      for (let column = 0; column <= columns; column++) {
        const angle = side * THREE.MathUtils.lerp(start, Math.PI / 2, column / columns)
        vertices.push(
          dome.width * radius * Math.sin(angle),
          y,
          dome.depth * radius * Math.cos(angle),
        )
        if (column === 0 || row === 0) continue
        const current = vertices.length / 3 - 1
        const below = current - 2 * (columns + 1)
        if (side > 0) faces.push(below - 1, below, current, below - 1, current, current - 1)
        else faces.push(below, below - 1, current - 1, below, current - 1, current)
      }
    }
  }
  return facadeGeometry(vertices, faces)
}

function facadeGeometry(vertices: number[], faces: number[]) {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return geometry
}

function archProfile(radius: number) {
  const points = [new THREE.Vector2(-radius, 0.025)]
  for (let step = 0; step <= 20; step++) {
    const angle = Math.PI * (1 - step / 20)
    points.push(
      new THREE.Vector2(radius * Math.cos(angle), opening.spring + radius * Math.sin(angle)),
    )
  }
  points.push(new THREE.Vector2(radius, 0.025))
  return points
}

function archBand(outerRadius: number, innerRadius: number, offset: number) {
  const vertices: number[] = []
  const faces: number[] = []
  const inner = archProfile(innerRadius)
  for (const [index, { x, y }] of archProfile(outerRadius).entries()) {
    vertices.push(x, y, domeFront(x, y) + offset)
    const point = inner[index]
    vertices.push(point.x, point.y, domeFront(point.x, point.y) + offset)
    if (index === 0) continue
    const a = (index - 1) * 2
    faces.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
  }
  return facadeGeometry(vertices, faces)
}

function buildThreshold() {
  const { root, mesh, box, ovoid } = atlasKit()
  root.name = 'Seuil du dôme de Masadora'

  box('#6e4358', [5.94, 0.23, 4.2], [0, -0.13, 1.11])
  box('#c1a291', [5.9, 0.07, 4.18], [0, -0.018, 1.11])
  for (let row = 0; row < 6; row++) {
    for (let column = 0; column < 10; column++) {
      box(
        (row + column) % 2 ? '#45414d' : '#f0dbc1',
        [0.535, 0.033, 0.444],
        [(column - 4.5) * 0.544, 0.019, 0.56 + row * 0.45],
      )
    }
  }

  // Le revers du fragment est ouvert pour laisser la coupe visible.
  mesh('dôme', facadeShell, { color: '#bc346d', at: [0, 0.035, 0] }).material.side =
    THREE.DoubleSide
  mesh('bord orange', () => archBand(0.9, 0.646, 0.037), { color: '#d37837', at: [0, 0.035, 0] })
  mesh('arc jaune', () => archBand(0.845, 0.699, 0.058), { color: '#edbb55', at: [0, 0.035, 0] })
  mesh('fond du seuil', () => new THREE.ShapeGeometry(new THREE.Shape(archProfile(0.7))), {
    color: '#583047',
    at: [0, 0.035, 1.49],
  })
  box('#d98c6d', [1.32, 0.048, 0.4], [0, 0.056, 1.915])

  for (const side of [-1, 1]) {
    const ring = mesh('anneau supérieur', () => new THREE.TorusGeometry(0.52, 0.16, 12, 32), {
      color: '#e2a35d',
      at: [side * 1.46, 2.99, 0.76],
    })
    ring.rotation.set(0.12, side * -0.2, 0)
    const front = new THREE.Vector3(0, 0, 1)
    for (const [x, y, size] of [
      [0.99, 1.42, 0.145],
      [1.39, 1.7, 0.21],
      [1.86, 1.27, 0.177],
      [2.26, 0.81, 0.13],
    ]) {
      const px = side * x
      const z = domeFront(px, y)
      const normal = new THREE.Vector3(
        px / dome.width ** 2,
        y / dome.height ** 2,
        z / dome.depth ** 2,
      )
      const disc = ovoid('#edb8a5', [size, size, 0.071], { at: [px, y + 0.035, z] })
      disc.quaternion.setFromUnitVectors(front, normal.normalize())
    }
    ovoid('#d97482', [0.22, 0.22, 0.22], { at: [side * 1.38, 0.253, 2.61] })
    ovoid('#d9a14f', [0.16, 0.16, 0.16], { at: [side * 1.75, 0.193, 2.84] })
    for (const [x, z, size] of [
      [2.28, 1.62, 0.31],
      [2.47, 1.98, 0.27],
      [2.14, 2.04, 0.24],
    ]) {
      ovoid('#617951', [size, size * 0.93, size], { at: [side * x, size * 0.72, z], angular: true })
    }
  }
  return root
}

const coastline: THREE.Vector2Tuple[] = [
  [-1.12, 0.42],
  [-0.85, 0.33],
  [-0.6, 0.36],
  [-0.43, 0.28],
  [-0.37, 0.13],
  [-0.26, 0.02],
  [-0.31, -0.1],
  [-0.49, -0.14],
  [-0.56, -0.28],
  [-0.76, -0.24],
  [-0.91, -0.32],
  [-1.12, -0.3],
]

export function buildExchangeMap() {
  const { root, mesh, box } = atlasKit()
  root.name = 'Carte du marchand : baie occidentale et port'

  box('#d6bc8e', [2.54, 1.49, 0.035], [0, 0, 0])
  box('#7a9a64', [2.24, 1.16, 0.01], [0, 0, 0.02])
  mesh(
    'terre',
    () => {
      const points: THREE.Vector2Tuple[] = [
        [-1.12, 0.58],
        ...coastline,
        [-1.12, -0.58],
        [1.12, -0.58],
        [1.12, 0.58],
      ]
      return new THREE.ShapeGeometry(
        new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))),
      )
    },
    { color: '#efce83', at: [0, 0, 0.026] },
  )
  mesh(
    'contour de la baie',
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(coastline.map(([x, y]) => new THREE.Vector3(x, y, 0))),
        40,
        0.016,
        5,
        false,
      ),
    { color: '#795839', at: [0, 0, 0.029] },
  )
  for (const [x, y, angle] of [
    [-0.43, 0.39, 0.22],
    [0.02, 0.43, -0.19],
    [-0.26, -0.32, 0.42],
    [-0.1, -0.44, -0.25],
    [0.41, -0.37, 0.1],
  ]) {
    for (const side of [-1, 1]) {
      box('#9e794c', [0.092, 0.013, 0.01], [x + side * 0.036, y, 0.034]).rotation.z =
        angle - side * 0.67
    }
  }
  mesh('cercle du port', () => new THREE.TorusGeometry(0.091, 0.015, 8, 24), {
    color: '#ba322f',
    at: [-0.3, -0.006, 0.043],
  })
  return root
}

const glyphs = [
  [
    [-0.045, 0, 0.095, 1.1],
    [0.025, 0.024, 0.09, 0],
    [0.027, -0.027, 0.065, -0.5],
  ],
  [
    [-0.035, 0.026, 0.085, -0.3],
    [0.04, 0.006, 0.105, 1.43],
    [-0.024, -0.042, 0.095, 0.3],
  ],
  [
    [-0.037, 0.015, 0.11, 0.89],
    [0.042, 0.009, 0.069, -0.84],
    [0.005, -0.043, 0.077, 0],
  ],
  [
    [-0.054, -0.015, 0.08, 1.2],
    [0.028, 0.025, 0.12, 0.25],
    [0.037, -0.031, 0.079, 0.15],
  ],
]

export function buildExchangeBoard() {
  const { root, box, ovoid } = atlasKit()
  root.name = 'Tableau quadrillé et fiches'
  box('#815f54', [4.67, 1.79, 0.13], [0, 0, 0])
  box('#d8ba87', [4.56, 1.68, 0.058], [0, 0, 0.072])
  box('#e9dcb6', [4.42, 1.53, 0.036], [0, 0, 0.104])
  for (let row = 0; row < 4; row++) {
    const y = 0.558 - row * 0.355
    box('#ab9879', [4.23, 0.013, 0.012], [0, y - 0.171, 0.127])
    for (let column = 0; column < 7; column++) {
      const x = (column - 3) * 0.595
      const glyph = glyphs[(row + column * 3) % glyphs.length]
      for (const [dx, dy, length, angle] of glyph) {
        box('#625246', [length, 0.023, 0.013], [x + dx - 0.112, y + dy, 0.131]).rotation.z = angle
      }
      box('#796651', [0.13, 0.019, 0.011], [x + 0.101, y - 0.022, 0.131])
      box('#796651', [0.08, 0.019, 0.011], [x + 0.079, y + 0.039, 0.131])
    }
  }
  for (let column = 0; column < 6; column++) {
    box('#ab9879', [0.012, 1.41, 0.012], [(column - 2.5) * 0.595, 0, 0.128])
  }
  for (const [x, y, tilt, color] of [
    [-1.65, -0.15, 0.09, '#ddc17e'],
    [0.82, 0.34, -0.1, '#e1c192'],
    [1.61, -0.53, 0.13, '#d7b29c'],
  ] as const) {
    box(color, [0.27, 0.22, 0.016], [x, y, 0.147]).rotation.z = tilt
    box('#a58b6a', [0.13, 0.016, 0.011], [x, y + 0.008, 0.157]).rotation.z = tilt
    ovoid('#815b47', [0.019, 0.019, 0.012], { at: [x, y + 0.081, 0.16] })
  }
  return root
}

function buildInterior() {
  const { root, box } = atlasKit()
  root.name = 'Salle du comptoir ouverte côté clients'

  box('#6e4358', [5.99, 0.23, 4.2], [0, -0.13, 0.13])
  box('#877975', [5.95, 0.066, 4.16], [0, -0.02, 0.13])
  for (let row = 0; row < 6; row++) {
    for (let column = 0; column < 10; column++) {
      box(
        ['#ccbca8', '#c4b1a0', '#d2bdab'][(row + column * 2) % 3],
        [0.572, 0.03, 0.657],
        [(column - 4.5) * 0.584, 0.018, 0.13 + (row - 2.5) * 0.682],
      )
    }
  }

  box('#b58589', [5.83, 3.04, 0.21], [0, 1.549, -1.83])
  box('#804f63', [5.86, 0.162, 0.26], [0, 0.104, -1.77])
  box('#dda98e', [5.86, 0.123, 0.29], [0, 3.012, -1.77])
  for (const x of [-2.7, 0, 2.7]) {
    box('#b98580', [0.095, 0.105, 0.71], [x, 2.98, -1.43])
  }

  const board = buildExchangeBoard()
  board.position.set(0, 1.965, -1.677)
  root.add(board)

  box('#785a50', [5.06, 0.9, 0.89], [0, 0.49, -0.17])
  box('#513f3b', [5.18, 0.092, 0.96], [0, 0.099, -0.17])
  box('#473640', [5.31, 0.153, 1.12], [0, 0.998, -0.17])
  box('#8b6956', [5.19, 0.045, 0.049], [0, 0.883, 0.298])
  for (const x of [-1.9, -0.95, 0, 0.95, 1.9]) {
    box('#a2785f', [0.86, 0.54, 0.032], [x, 0.484, 0.286])
    box('#89654f', [0.748, 0.41, 0.02], [x, 0.484, 0.31])
  }

  // Le support incliné transpose l’insert de la carte en une vue consultable.
  const map = buildExchangeMap()
  map.rotation.x = -1.03
  map.position.set(0.83, 1.477, -0.245)
  root.add(map)
  box('#79584d', [1.44, 0.072, 0.46], [0.83, 1.109, -0.34])
  for (const x of [0.22, 1.44]) {
    box('#79584d', [0.085, 0.45, 0.072], [x, 1.35, -0.49]).rotation.x = 0.34
  }
  return root
}

export function build(): THREE.Group {
  const root = new THREE.Group()
  root.name = 'Comptoir d’échange de Masadora'

  // La façade et la salle sont deux vues successives, avec une implantation intérieure ouverte.
  const threshold = buildThreshold()
  threshold.position.set(-3.17, 0, -1.1)
  const interior = buildInterior()
  interior.position.x = 3.17
  root.add(threshold, interior)
  return root
}
