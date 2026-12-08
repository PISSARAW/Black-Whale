import type * as Three from 'three'
import { BanquetDetailBuilder, type Point3 } from './banquetDetailBuilder'

const naturalNotes = new Set([0, 2, 4, 5, 7, 9, 11])
const whiteKeyWidth = 0.0235
const casework = 0x30262a
const brass = 0xa78657
const ebony = 0x22202a
const ivory = 0xe9e2d6

export const KEENEY_PIANO = { x: -2.68, z: 27.5, heading: 0.29 }

interface PianoKey {
  note: number
  at: Point3
  size: Point3
  colour: number
}

function keyboard(): PianoKey[] {
  let whiteIndex = 0
  return Array.from({ length: 88 }, (_, index) => {
    const note = 21 + index
    const bright = naturalNotes.has(note % 12)
    const x = (whiteIndex - 25.5 - (bright ? 0 : 0.5)) * whiteKeyWidth
    if (bright) whiteIndex++
    return {
      note,
      at: [x, bright ? 0.748 : 0.766, bright ? -0.45 : -0.409],
      size: [bright ? whiteKeyWidth - 0.0012 : 0.013, 0.024, bright ? 0.175 : 0.109],
      colour: bright ? ivory : ebony,
    }
  })
}

class PianoSurface {
  constructor(
    readonly into: BanquetDetailBuilder,
    readonly placement: { at: Point3; heading: number },
  ) {}

  point([x, y, z]: Point3): Point3 {
    const { at, heading } = this.placement
    return [
      at[0] + x * Math.cos(heading) + z * Math.sin(heading),
      at[1] + y,
      at[2] - x * Math.sin(heading) + z * Math.cos(heading),
    ]
  }

  box(size: Point3, item: { at: Point3; colour: number }) {
    this.into.box(size, {
      ...item,
      at: this.point(item.at),
      rotation: [0, this.placement.heading, 0],
    })
  }

  add(geometry: Three.BufferGeometry, item: { at: Point3; rotation: Point3; colour: number }) {
    geometry.rotateX(item.rotation[0])
    this.into.add(geometry, {
      ...item,
      at: this.point(item.at),
      rotation: [0, this.placement.heading, 0],
    })
  }
}

function grandCase(THREE: typeof Three, surface: PianoSurface) {
  const outline = new THREE.Shape()
  outline.moveTo(-0.69, -0.31)
  outline.lineTo(0.69, -0.31)
  outline.lineTo(0.69, 0.27)
  outline.bezierCurveTo(0.61, 0.66, 0.03, 0.61, 0.023, 1.03)
  outline.bezierCurveTo(-0.14, 1.2, -0.67, 1.16, -0.69, 0.7)
  outline.closePath()
  surface.add(
    new THREE.ExtrudeGeometry(outline, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
    }),
    { at: [0, 1.016, 0], rotation: [Math.PI / 2, 0, 0], colour: casework },
  )
  surface.box([1.38, 0.071, 0.37], { at: [0, 0.7, -0.408], colour: casework })
  surface.box([1.25, 0.062, 0.055], { at: [0, 0.782, -0.298], colour: casework })
  for (const side of [-1, 1]) {
    surface.box([0.066, 0.11, 0.285], { at: [side * 0.648, 0.752, -0.43], colour: casework })
    surface.box([0.046, 0.41, 0.28], { at: [side * 0.212, 0.21, -0.955], colour: casework })
  }
  for (const [x, z] of [
    [-0.54, -0.24],
    [0.54, -0.24],
    [-0.26, 0.865],
  ]) {
    surface.box([0.077, 0.724, 0.086], { at: [x, 0.362, z], colour: casework })
    surface.box([0.083, 0.044, 0.092], { at: [x, 0.032, z], colour: brass })
  }
  surface.box([0.56, 0.088, 0.322], { at: [0, 0.451, -0.955], colour: ebony })
  for (const side of [-1, 1]) {
    surface.box([0.045, 0.08, 0.16], { at: [side * 0.06, 0.07, -0.15], colour: brass })
  }
}

export function dressBanquetPiano(options: {
  THREE: typeof Three
  into: BanquetDetailBuilder
  height: number
}) {
  const { THREE, into, height } = options
  const { x, z, heading } = KEENEY_PIANO
  const surface = new PianoSurface(into, { at: [x, height, z], heading })
  grandCase(THREE, surface)
  for (const key of keyboard()) surface.box(key.size, key)
}

export function buildBanquetPiano(THREE: typeof Three, animatedKeys = false) {
  const into = new BanquetDetailBuilder(THREE)
  grandCase(THREE, new PianoSurface(into, { at: [0, 0, 0], heading: 0 }))
  const keys = new Map<number, Three.Mesh>()
  const layout = keyboard()
  if (!animatedKeys) {
    for (const key of layout) into.box(key.size, { at: key.at, colour: key.colour })
  }
  const root = into.finish('keeney-grand-piano')
  if (animatedKeys) {
    const materials = new Map(
      [ivory, ebony].map((color) => [color, new THREE.MeshStandardMaterial({ color })]),
    )
    for (const key of layout) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...key.size), materials.get(key.colour))
      mesh.position.set(...key.at)
      mesh.name = `piano-key-${key.note}`
      mesh.userData.rest = mesh.position.y
      root.add(mesh)
      keys.set(key.note, mesh)
    }
  }
  return { root, keys }
}
