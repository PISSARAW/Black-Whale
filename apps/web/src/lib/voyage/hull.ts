import * as THREE from 'three'
import { royalLiner } from './royalLiner'

// Longitudinal section, scaled to the shot. Negative X is the bow; Y=0 is the sea.
type Station = { y: number; bow: number; stern: number; beam: number }
const stations: Station[] = [
  { y: -16, bow: -26, stern: 29, beam: 11 },
  { y: -12, bow: -37, stern: 35, beam: 17 },
  { y: -6, bow: -52, stern: 49, beam: 26 },
  { y: 0, bow: -56, stern: 54, beam: 30.5 },
  { y: 9, bow: -53, stern: 52, beam: 30 },
  { y: 18, bow: -47, stern: 47, beam: 27 },
  { y: 27, bow: -38, stern: 40, beam: 23 },
  { y: 35, bow: -28, stern: 33, beam: 18 },
  { y: 41, bow: -19, stern: 25, beam: 13 },
  { y: 43.5, bow: -14, stern: 20, beam: 10 },
]

function profile(station: Station, angle: number) {
  const centre = (station.stern + station.bow) / 2
  const length = (station.stern - station.bow) / 2
  return new THREE.Vector3(
    centre - length * Math.cos(angle),
    station.y,
    station.beam * Math.sin(angle),
  )
}

function makeShell() {
  const sections = new THREE.CatmullRomCurve3(
    stations.map(({ y, bow, stern }) => new THREE.Vector3(bow, y, stern)),
    false,
    'catmullrom',
    0.35,
  )
  const beam = new THREE.SplineCurve(stations.map(({ beam, y }) => new THREE.Vector2(beam, y)))
  const points: number[] = []
  const texels: number[] = []
  const triangles: number[] = []
  const rows = 108
  const columns = 200

  for (let row = 0; row <= rows; row++) {
    const t = row / rows
    const section = sections.getPoint(t)
    const station = { y: section.y, bow: section.x, stern: section.z, beam: beam.getPoint(t).x }
    for (let col = 0; col <= columns; col++) {
      const u = col / columns
      const vertex = profile(station, (u - 0.5) * 2 * Math.PI)
      points.push(vertex.x, vertex.y, vertex.z)
      texels.push(u, (vertex.y + 16) / 59.5)
      if (row === rows || col === columns) continue
      const a = row * (columns + 1) + col
      const b = a + columns + 1
      triangles.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }

  const shell = new THREE.BufferGeometry()
  shell.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  shell.setAttribute('uv', new THREE.Float32BufferAttribute(texels, 2))
  shell.setIndex(triangles)
  shell.computeVertexNormals()
  return shell
}

function paintPlastron(pen: CanvasRenderingContext2D) {
  pen.save()
  pen.beginPath()
  pen.moveTo(615, 800)
  pen.bezierCurveTo(669, 565, 871, 480, 1024, 480)
  pen.bezierCurveTo(1177, 480, 1379, 565, 1433, 800)
  pen.lineTo(1433, 950)
  pen.lineTo(615, 950)
  pen.closePath()
  pen.clip()
  const wash = pen.createLinearGradient(0, 480, 0, 860)
  wash.addColorStop(0, '#d6d7ce')
  wash.addColorStop(0.52, '#adb8b9')
  wash.addColorStop(1, '#5d7885')
  pen.fillStyle = wash
  pen.fillRect(600, 450, 850, 520)

  for (let x = 646; x < 1420; x += 53) {
    const top = 1024 + (x - 1024) * 0.86
    pen.beginPath()
    pen.moveTo(top, 410)
    pen.bezierCurveTo(top, 559, x, 726, x, 900)
    pen.strokeStyle = '#37464e'
    pen.lineWidth = 3
    pen.stroke()
  }
  pen.restore()
}

function hullPaint() {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  const pen = canvas.getContext('2d')!
  const shade = pen.createLinearGradient(0, 0, 0, 1024)
  shade.addColorStop(0, '#11171e')
  shade.addColorStop(0.58, '#0b1118')
  shade.addColorStop(1, '#0c1419')
  pen.fillStyle = shade
  pen.fillRect(0, 0, 2048, 1024)
  paintPlastron(pen)
  let grain = 4089
  for (let i = 0; i < 9800; i++) {
    grain = (Math.imul(grain, 1664525) + 1013904223) >>> 0
    const x = grain % 2048
    const y = (grain >>> 11) % 1024
    pen.fillStyle = i % 4 === 0 ? 'rgba(144,177,181,0.12)' : 'rgba(3,10,14,0.18)'
    pen.fillRect(x, y, 1 + ((grain >>> 23) % 3), 1 + (i % 5))
  }
  for (const y of [217, 313, 530, 658, 770]) {
    pen.fillStyle = 'rgba(90,116,125,0.10)'
    pen.fillRect(0, y, 2048, 1)
    pen.fillStyle = 'rgba(3,8,11,0.16)'
    pen.fillRect(0, y + 1, 2048, 1)
  }

  for (const x of [815, 1233]) {
    pen.beginPath()
    pen.ellipse(x, 399, 38, 46, 0, 0, 2 * Math.PI)
    pen.strokeStyle = '#edece2'
    pen.lineWidth = 13
    pen.stroke()
  }
  const paint = new THREE.CanvasTexture(canvas)
  paint.colorSpace = THREE.SRGBColorSpace
  paint.anisotropy = 8
  return paint
}

function ovalPlate(station: Station, material: THREE.Material) {
  const plate = new THREE.Mesh(new THREE.CircleGeometry(1, 200), material)
  plate.rotation.x = -Math.PI / 2
  plate.scale.set((station.stern - station.bow) / 2, station.beam, 1)
  plate.position.set((station.stern + station.bow) / 2, station.y, 0)
  return plate
}

function recessedDeck(ship: THREE.Group) {
  const lip = stations[stations.length - 1]!
  const floor = { y: 42.7, bow: -13.7, stern: 19.7, beam: 9.7 }
  const sideMaterial = new THREE.MeshStandardMaterial({
    color: 0x141d26,
    roughness: 0.36,
    side: THREE.DoubleSide,
  })
  const walls: number[] = []
  const indices: number[] = []
  const sides = 200
  for (let i = 0; i <= sides; i++) {
    const angle = (2 * Math.PI * i) / sides
    walls.push(...profile(lip, angle).toArray(), ...profile(floor, angle).toArray())
    const edge = 2 * i
    if (i < sides) indices.push(edge, edge + 1, edge + 2, edge + 1, edge + 3, edge + 2)
  }
  const cavity = new THREE.BufferGeometry()
  cavity.setAttribute('position', new THREE.Float32BufferAttribute(walls, 3))
  cavity.setIndex(indices)
  cavity.computeVertexNormals()
  ship.add(new THREE.Mesh(cavity, sideMaterial), ovalPlate(floor, sideMaterial))
}

export function voyageHull(liner = miniatureLiner()) {
  const ship = new THREE.Group()
  const steel = new THREE.MeshPhysicalMaterial({
    map: hullPaint(),
    color: 0xffffff,
    metalness: 0.17,
    roughness: 0.38,
    clearcoat: 0.48,
    clearcoatRoughness: 0.25,
    side: THREE.DoubleSide,
  })
  ship.add(new THREE.Mesh(makeShell(), steel), ovalPlate(stations[0]!, steel))
  recessedDeck(ship)

  ship.add(liner)

  const rudder = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 7.8, 0.75),
    new THREE.MeshStandardMaterial({ color: 0x17222a }),
  )
  rudder.position.set(37, -14.9, 0)
  rudder.rotation.z = 0.19
  ship.add(rudder)
  return ship
}

function miniatureLiner() {
  const liner = royalLiner()
  liner.position.set(3.2, 42.7, 0)
  liner.scale.setScalar(1.12)
  return liner
}
