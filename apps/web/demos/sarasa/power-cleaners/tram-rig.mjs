import * as T from 'three'

export const params = new URLSearchParams(location.search)

export const width = Number(params.get('width')) || 1280

export const height = (width * 9) / 16

export const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })

renderer.setSize(width, height)

renderer.setClearColor(0xe4ae83)

export const canvas = document.createElement('canvas')

canvas.width = width

canvas.height = height

canvas.style.display = 'block'

document.body.append(canvas)

export const ctx = canvas.getContext('2d')

export const camera = new T.PerspectiveCamera(42, 16 / 9, 0.06, 110)

export const world = new T.Scene()

world.fog = new T.FogExp2(0xd78273, 0.023)

world.add(new T.HemisphereLight(0xffefd7, 0xababc9, 2.15))

export const sun = new T.DirectionalLight(0xffe6ae, 2.4)

sun.position.set(-5, 12, 4)

world.add(sun)

export const rim = new T.DirectionalLight(0xc3ebff, 1.65)

rim.position.set(6, 3, -9)

world.add(rim)

export const ink = 0x152338

export const cream = 0xf2e5c4

export const rose = 0xdc4679

export const violet = 0x6a53c0

export const tangerine = 0xed742c

export const teal = 0x1d877f

const gradient = new T.DataTexture(new Uint8Array([75, 141, 216, 255]), 4, 1, T.RedFormat)

gradient.minFilter = T.NearestFilter

gradient.magFilter = T.NearestFilter

gradient.needsUpdate = true

const palette = new Map()

export const line = new T.LineBasicMaterial({ color: ink, transparent: true, opacity: 0.66 })

const boxGeometry = new T.BoxGeometry(1, 1, 1)

const boxEdges = new T.EdgesGeometry(boxGeometry)

function material(color) {
  if (!palette.has(color))
    palette.set(color, new T.MeshToonMaterial({ color, gradientMap: gradient }))
  return palette.get(color)
}

export function mesh(parent, geo, { color, x, y, z }) {
  const shape = new T.Mesh(geo, material(color))
  shape.position.set(x, y, z)
  parent.add(shape)
  return shape
}

export function group(parent, { x = 0, y = 0, z = 0 } = {}) {
  const item = new T.Group()
  item.position.set(x, y, z)
  parent.add(item)
  return item
}

export function box(parent, color, { x, y, z, w, h, d, outline = true }) {
  const shape = mesh(parent, boxGeometry, { color, x, y, z })
  shape.scale.set(w, h, d)
  if (outline) shape.add(new T.LineSegments(boxEdges, line))
  return shape
}

export const cylinder = new T.CylinderGeometry(1, 1, 1, 12)

const unitBall = new T.SphereGeometry(1, 12, 8)

export const unitDome = new T.SphereGeometry(1, 16, 10)

export const v = (x, y, z) => new T.Vector3(x, y, z)

const up = v(0, 1, 0)

export function stretch(piece, a, b) {
  const delta = b.clone().sub(a)
  piece.position.copy(a).lerp(b, 0.5)
  piece.scale.y = delta.length()
  if (piece.scale.y > 0) piece.quaternion.setFromUnitVectors(up, delta.normalize())
}

export function bar(parent, color, { a, b, radius }) {
  const piece = mesh(parent, cylinder, { color, x: 0, y: 0, z: 0 })
  piece.scale.set(radius, 1, radius)
  stretch(piece, v(...a), v(...b))
  return piece
}

export function ball(parent, color, { x, y, z, sx, sy, sz, geo = unitBall }) {
  const piece = mesh(parent, geo, { color, x, y, z })
  piece.scale.set(sx, sy, sz)
  return piece
}
