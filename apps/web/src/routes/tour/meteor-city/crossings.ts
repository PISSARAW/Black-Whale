import * as THREE from 'three'
import { BanquetDetailBuilder } from '$lib/tour/banquetDetailBuilder'
import { exits, placements, type Point } from './walking'

type Link = {
  from: string
  to: string
  width: number
  length: number
  colours: [number, number]
  heights: [number, number]
}

const links: Link[] = [
  {
    from: 'quartier',
    to: 'decharge',
    width: 4.7,
    length: 5,
    colours: [0x987f60, 0x77705a],
    heights: [0, 0.008],
  },
  {
    from: 'decharge',
    to: 'foret',
    width: 5,
    length: 5,
    colours: [0x77705a, 0x91806a],
    heights: [0.008, 0],
  },
  {
    from: 'foret',
    to: 'vallee-brumeuse',
    width: 5,
    length: 6,
    colours: [0x91806a, 0x5f625e],
    heights: [0, 0.036],
  },
  {
    from: 'vallee-brumeuse',
    to: 'decombres',
    width: 5,
    length: 4,
    colours: [0x5f625e, 0x806c52],
    heights: [0.036, 0],
  },
  {
    from: 'abords',
    to: 'quartier',
    width: 5,
    length: 4,
    colours: [0xa4947d, 0x8e7960],
    heights: [-0.016, 0],
  },
  {
    from: 'abords',
    to: 'usine',
    width: 3.3,
    length: 4,
    colours: [0xa4947d, 0x918576],
    heights: [-0.018, 0.024],
  },
  {
    from: 'abords',
    to: 'cimetiere',
    width: 3,
    length: 4,
    colours: [0xa4947d, 0xa49476],
    heights: [-0.018, 0],
  },
]
function noise(i: number) {
  const n = Math.sin(i * 53.37 + 3.1) * 42568.1
  return n - Math.floor(n)
}
const { smoothstep, lerp } = THREE.MathUtils

// Give each road a worn crown and irregular shoulders. Overlap both original
// surfaces so there is solid ground even at the exact clipping plane.
function pass(link: Link) {
  const exit = exits[link.from].find((e) => e.to === link.to)!
  const turn = link.from === 'abords' ? (Math.sign(exit.x) * Math.PI) / 2 : 0
  const root = new THREE.Group()
  root.position.set(exit.x, 0, exit.z)
  root.rotation.y = turn
  root.name = link.from + '–' + link.to
  const geo = new THREE.PlaneGeometry(link.width * 2, link.length * 2, 40, 36).rotateX(-Math.PI / 2)
  const positions = geo.getAttribute('position')
  const colours: number[] = []
  const start = new THREE.Color(link.colours[0]),
    end = new THREE.Color(link.colours[1])
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i),
      z = positions.getZ(i)
    const grit = noise(i + exit.z)
    const along = z / link.length
    const across = Math.abs(x + 0.19 * Math.sin(z * 1.6)) / link.width
    const blend = smoothstep(along + 0.09 * Math.sin(x * 3) + grit * 0.12, -0.83, 0.83)
    const edge = smoothstep(across, 0.28, 0.92)
    const cover = 1 - smoothstep(Math.max(Math.abs(along), across) + grit * 0.13, 0.4, 1)
    const level = lerp(...link.heights, smoothstep(z, -1.2, 1.2))
    positions.setY(i, level + 0.007 + cover * (0.026 + edge * grit * 0.13))
    const tint = start
      .clone()
      .lerp(end, blend)
      .lerp(new THREE.Color(0x736344), edge * 0.68)
    tint.multiplyScalar(0.83 + 0.23 * grit + 0.06 * Math.sin(x * 9))
    colours.push(tint.r, tint.g, tint.b, cover)
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colours, 4))
  geo.computeVertexNormals()
  const path = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      roughness: 1,
    }),
  )
  path.receiveShadow = true
  root.add(path)
  const verge = new BanquetDetailBuilder(THREE)
  for (let i = 0; i < 55; i++) {
    const seed = i + exit.z + exit.x
    const side = i % 2 ? 1 : -1
    const x = link.width * side * (0.28 + 0.49 * noise(seed + 75))
    const z = (noise(seed + 11) - 0.5) * link.length * 1.5
    const y = lerp(...link.heights, smoothstep(z, -1.2, 1.2))
    const size = 0.028 + noise(seed) * 0.116
    verge.sphere([size, size * 0.51, size * 1.4], {
      at: [x, y + 0.04, z],
      colour: [0x756650, 0x988466, 0x625943, 0x887558][i % 4],
      rotation: [0, i * 1.47, 0],
    })
  }
  root.add(verge.finish('road-gravel'))
  return root
}

// The separate film sets end at different elevations. Behind their cut edges,
// continue the earth into low ridges that fade into the existing distance fog.
function distanceToCity(p: Point) {
  let distance = Infinity
  for (const {
    bounds: [l, r, n, s],
  } of Object.values(placements)) {
    distance = Math.min(
      distance,
      Math.hypot(Math.max(l - p.x, 0, p.x - r), Math.max(n - p.z, 0, p.z - s)),
    )
  }
  return distance
}
function horizon() {
  const geo = new THREE.PlaneGeometry(200, 340, 100, 170).rotateX(-Math.PI / 2).translate(0, 0, 50)
  const points = geo.getAttribute('position')
  const colours: number[] = []
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      z = points.getZ(i)
    const d = distanceToCity({ x, z })
    const ridge =
      0.55 +
      0.21 * Math.sin(x * 0.29 + z * 0.18) +
      0.2 * Math.sin(z * 0.37 - x * 0.17) +
      0.12 * noise(i)
    points.setY(i, -0.64 + smoothstep(d, 1, 18) * ridge * 8 + smoothstep(d, 14, 39) * ridge * 11)
    const colour = new THREE.Color(0x655643).lerp(new THREE.Color(0x535b40), smoothstep(z, 31, 68))
    colour.multiplyScalar(0.67 + noise(i) * 0.42)
    colours.push(colour.r, colour.g, colour.b)
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3))
  geo.computeVertexNormals()
  const hills = new THREE.Mesh(
    geo,
    new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
  )
  hills.name = 'distant-ridges'
  hills.userData.sceneryOnly = true
  return hills
}

export function addCrossings(city: THREE.Group) {
  city.add(horizon(), ...links.map(pass))
}
