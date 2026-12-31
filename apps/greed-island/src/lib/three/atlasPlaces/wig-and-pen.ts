import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

// Manga, ch. 129 p. 26. Palette et profondeur interprétées à partir de la devanture.
const letters = {
  W: [
    [
      [0, 1],
      [0.2, 0],
      [0.5, 0.72],
      [0.8, 0],
      [1, 1],
    ],
  ],
  I: [
    [
      [0.5, 0],
      [0.5, 1],
    ],
    [
      [0.26, 0],
      [0.74, 0],
    ],
    [
      [0.26, 1],
      [0.74, 1],
    ],
  ],
  G: [
    [
      [0.94, 0.82],
      [0.73, 1],
      [0.26, 1],
      [0.06, 0.77],
      [0.06, 0.23],
      [0.26, 0],
      [0.73, 0],
      [0.94, 0.21],
      [0.94, 0.47],
      [0.57, 0.47],
    ],
  ],
  '&': [
    [
      [1, 0],
      [0.17, 0.67],
      [0.26, 1],
      [0.64, 1],
      [0.72, 0.77],
      [0.53, 0.59],
      [0.13, 0.37],
      [0.1, 0.12],
      [0.27, 0],
      [0.61, 0],
      [0.82, 0.2],
      [0.96, 0.43],
    ],
  ],
  P: [
    [
      [0.12, 0],
      [0.12, 1],
      [0.72, 1],
      [0.94, 0.82],
      [0.94, 0.62],
      [0.72, 0.49],
      [0.12, 0.49],
    ],
    [
      [0, 0],
      [0.35, 0],
    ],
  ],
  E: [
    [
      [0.95, 1],
      [0.14, 1],
      [0.14, 0],
      [0.95, 0],
    ],
    [
      [0.14, 0.51],
      [0.76, 0.51],
    ],
  ],
  N: [
    [
      [0.12, 0],
      [0.12, 1],
      [0.88, 0],
      [0.88, 1],
    ],
    [
      [0, 0],
      [0.28, 0],
    ],
    [
      [0.73, 1],
      [1, 1],
    ],
  ],
}

function wigDisplay(box: ReturnType<typeof atlasKit>['box']) {
  const timber = '#3a3129'
  const cream = '#e5cda2'
  box(timber, [6.54, 2.9, 0.15], [-2.04, 2.02, 0.25])
  box('#766450', [6.74, 0.35, 0.42], [-2.04, 0.39, 0.3])
  for (const [index, y] of [2.78, 3.14].entries()) {
    const widths =
      index === 0
        ? [0.71, 0.5, 0.68, 0.78, 0.61, 0.57, 0.48, 0.83, 0.74]
        : [0.98, 0.63, 0.9, 1.12, 0.75, 0.77, 0.75]
    let left = -5.2
    widths.forEach((width, column) => {
      box(
        column % 2 ? '#c1c6a9' : '#a9b5a2',
        [width - 0.06, 0.31, 0.055],
        [left + width / 2, y, 0.34],
      )
      left += width
    })
  }
  for (let row = 0; row < 4; row++) {
    const y = 0.84 + row * 0.47
    for (let col = 0; col < 11; col++) {
      const x = -4.92 + col * 0.577
      box(
        ['#d0bc99', '#eee2bc', '#dbcaac'][(col + row * 2) % 3],
        [0.34 + 0.035 * ((row + col) % 3), 0.34, 0.04],
        [x, y, 0.35],
      )
      for (let line = 0; line < 3; line++)
        box(
          '#9c886c',
          [0.17 - 0.025 * ((line + col) % 3), 0.012, 0.012],
          [x - 0.025, y + 0.074 - line * 0.058, 0.375],
        )
    }
  }
  for (const x of [-5.28, -3.55, -2.02, -0.49, 1.18])
    box(timber, [0.075, 2.86, 0.1], [x, 1.99, 0.41])

  box(timber, [6.68, 0.73, 0.27], [-2.05, 3.83, 0.51])
  const end = box(timber, [0.37, 0.73, 0.13], [1.4, 3.83, 0.47])
  end.rotation.y = Math.PI / 5
  for (const y of [3.51, 4.15]) {
    box(cream, [6.54, 0.022, 0.018], [-2.05, y, 0.654])
    box(cream, [0.33, 0.022, 0.019], [1.45, y, 0.53]).rotation.y = end.rotation.y
  }

  function letterTheDisplay() {
    for (const [i, glyph] of ['W', 'I', 'G', '&', 'P', 'E', 'N'].entries()) {
      const x = -3.81 + i * 0.51 + (i > 2 ? 0.12 : 0) + (i > 3 ? 0.12 : 0)
      for (const stroke of letters[glyph as keyof typeof letters]) {
        for (let point = 1; point < stroke.length; point++) {
          const [ax, ay] = stroke[point - 1]
          const [bx, by] = stroke[point]
          const dx = (bx - ax) * 0.37
          const dy = (by - ay) * 0.38
          box(
            cream,
            [Math.hypot(dx, dy) + 0.02, 0.025, 0.015],
            [x + (ax + bx) * 0.185, 3.65 + (ay + by) * 0.19, 0.665],
          ).rotation.z = Math.atan2(dy, dx)
        }
      }
    }
  }
  letterTheDisplay()
}

export function buildWigDisplay() {
  const kit = atlasKit()
  wigDisplay(kit.box)
  for (const part of kit.root.children) part.position.x += 2.04
  return kit.root
}

function wigAndPenReference() {
  const { root, box, mesh } = atlasKit()
  root.name = 'Wig & Pen'
  const timber = '#3a3129'
  const green = '#57695b'
  box('#6e6658', [11.4, 0.22, 4], [0, -0.11, 0.65])
  const pavementStart = root.children.length
  for (let col = 0; col < 16; col++) {
    for (let row = 0; row < 5; row++) {
      box(
        ['#a69b83', '#ada08a', '#988975'][(col + row * 2) % 3],
        [0.66, 0.045, 0.44],
        [-5.05 + col * 0.67 + (row % 2) * 0.29, -0.012, 0.02 + row * 0.45],
      )
    }
  }
  const pavement = new THREE.Group()
  pavement.name = 'Pavés devant Wig & Pen'
  pavement.add(...root.children.slice(pavementStart))
  root.add(pavement)

  const leftStart = root.children.length
  box(green, [6.8, 5, 1.05], [-2.04, 2.5, -0.35])
  wigDisplay(box)
  const display = new THREE.Group()
  display.name = 'Mur et vitrine de Wig & Pen'
  display.add(...root.children.slice(leftStart))
  root.add(display)

  const archStart = root.children.length
  const archX = 2.72
  const archSpring = 2.39
  const radius = 1.03
  mesh(
    'mur avec renfoncement cintré',
    () => {
      const wall = new THREE.Shape().moveTo(1.37, 0).lineTo(archX - radius, 0)
      wall.lineTo(archX - radius, archSpring)
      wall.absarc(archX, archSpring, radius, Math.PI, 0, true)
      wall
        .lineTo(archX + radius, 0)
        .lineTo(5.47, 0)
        .lineTo(5.47, 5)
        .lineTo(1.37, 5)
        .closePath()
      return new THREE.ExtrudeGeometry(wall, { depth: 0.72, bevelEnabled: false })
    },
    { color: '#857662', at: [0, 0, -0.53] },
  )
  box('#4f4940', [2.17, 3.58, 0.22], [archX, 1.79, -0.52])
  for (let row = 0; row < 12; row++)
    box('#83725e', [2.02, 0.024, 0.038], [archX, 0.15 + row * 0.28, -0.385])
  for (let stone = 0; stone < 11; stone++) {
    const angle = ((stone + 0.5) / 11) * Math.PI
    box(
      '#af9877',
      [0.23, 0.29, 0.17],
      [archX + Math.cos(angle) * 1.13, archSpring + Math.sin(angle) * 1.13, 0.26],
    ).rotation.z = angle - Math.PI / 2
  }
  const entrance = new THREE.Group()
  entrance.name = 'Renfoncement cintré de Wig & Pen'
  entrance.add(...root.children.slice(archStart))
  root.add(entrance)
  const windowStart = root.children.length
  box(timber, [1.08, 1.94, 0.12], [4.67, 1.65, 0.22])
  for (const x of [4.37, 4.67, 4.97])
    for (const y of [1.04, 1.45, 1.86, 2.27]) box('#abb49d', [0.25, 0.35, 0.03], [x, y, 0.3])
  box(timber, [0.46, 0.74, 0.13], [4.22, 3.37, 0.35])
  box('#ac946f', [0.34, 0.61, 0.023], [4.22, 3.37, 0.43])
  const window = new THREE.Group()
  window.name = 'Fenêtre et écriteau de Wig & Pen'
  window.add(...root.children.slice(windowStart))
  root.add(window)
  const corniceStart = root.children.length
  box(timber, [10.96, 0.17, 0.34], [0.01, 4.72, 0.19])
  box('#99816a', [10.98, 0.1, 0.46], [0.01, 4.84, 0.2])
  const cornice = new THREE.Group()
  cornice.name = 'Corniche de Wig & Pen'
  cornice.add(...root.children.slice(corniceStart))
  root.add(cornice)
  return { root, pavement, display, entrance, window, cornice }
}

export function build() {
  return wigAndPenReference().root
}

export function buildWigAndPenFront() {
  return wigAndPenReference()
}
