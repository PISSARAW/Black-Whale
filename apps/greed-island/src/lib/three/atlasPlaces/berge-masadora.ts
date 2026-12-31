import { storeAtlasHouse } from '@black-whale/island-kit/three/atlasHouseRegistry'
import * as THREE from 'three'
import { approachShoreX as shoreX } from '@black-whale/island-kit/atlasDistricts'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Point = [number, number, number]

const origin = [0, 0, 0] as const
const halfDepth = 13
const segments = 48
const stations = Array.from({ length: segments + 1 }, (_, index) =>
  THREE.MathUtils.lerp(-halfDepth, halfDepth, index / segments),
)

function leftEdge(z: number) {
  return -23 + Math.max(0, Math.abs(z) - 10) * 0.95
}

function rightEdge(z: number) {
  return 12 - Math.max(0, Math.abs(z) - 10) * 0.95
}

function land(z: number, u: number): Point {
  const x = THREE.MathUtils.lerp(leftEdge(z), shoreX(z), u)
  const relief =
    2.85 + 1.6 * Math.exp(-((z - 4.2) ** 2) / 49) + 0.38 * Math.sin(x * 0.44 + z * 0.27)
  const slope = 1 - THREE.MathUtils.smoothstep(u, 0.54, 0.93)
  return [x, 0.015 + relief * slope + 0.44 * (1 - u), z]
}

function water(z: number, u: number): Point {
  return [THREE.MathUtils.lerp(shoreX(z), rightEdge(z), u), 0.015, z]
}

function surface(rows: Point[][], colors?: THREE.Color[]) {
  const width = rows[0].length
  const indices: number[] = []
  for (let row = 0; row < rows.length - 1; row++) {
    for (let column = 0; column < width - 1; column++) {
      const a = row * width + column
      const b = a + width
      indices.push(a, b, a + 1, a + 1, b, b + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(rows.flat(2), 3))
    .setIndex(indices)
  if (colors) {
    geometry.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(
        rows.flatMap(() => colors.flatMap(({ r, g, b }) => [r, g, b])),
        3,
      ),
    )
  }
  geometry.computeVertexNormals()
  return geometry
}

function solidTop(outline: Point[], top: number, thickness: number) {
  const shape = new THREE.Shape(outline.map(([x, , z]) => new THREE.Vector2(x, -z)))
  return new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false })
    .rotateX(-Math.PI / 2)
    .translate(0, top - thickness, 0)
}

function cutSide(edge: Point[], floor: number, color: string) {
  return new THREE.Mesh(
    surface(
      edge.map(([x, y, z]) => [
        [x, y, z],
        [x, floor, z],
      ]),
    ),
    new THREE.MeshStandardMaterial({ color, roughness: 0.94, side: THREE.DoubleSide }),
  )
}

export function build(onTerrain = false): THREE.Group {
  const { root, mesh, box, tube, tree, ovoid } = atlasKit()
  root.name = 'Berge de l’approche de Masadora'

  // La rive forme une découpe locale ouverte sur trois bords du bloc.
  const front = halfDepth
  const back = -halfDepth
  const outline = [
    [-20.15, 0, back],
    [9.15, 0, back],
    [12, 0, -10],
    [12, 0, 10],
    [9.15, 0, front],
    [-20.15, 0, front],
    [-23, 0, 10],
    [-23, 0, -10],
  ] satisfies Point[]
  const floor = -0.78
  if (!onTerrain)
    mesh('socle de la rive', () => solidTop(outline, floor, 0.64), { color: '#554335', at: origin })

  const divisions = Array.from({ length: 41 }, (_, index) => index / 40)
  const sand = new THREE.Color('#dcca9d')
  const grass = new THREE.Color('#647d46')
  const tallGrass = new THREE.Color('#81954f')
  const ochre = new THREE.Color('#a78659')
  const landRows = stations.map((z) => divisions.map((u) => land(z, u)))
  const landGeometry = surface(landRows)
  const landColors = stations.flatMap((z) =>
    divisions.flatMap((u) => {
      const clearing = 0.47 + 0.05 * Math.sin(z * 0.32)
      const grassLine = 0.845 + 0.035 * Math.sin(z * 0.5) + 0.022 * Math.cos(z * 1.25)
      const exposed =
        Math.exp(-(((u - clearing) / 0.105) ** 2) - ((z - 4.1) / 7.6) ** 2) *
        (0.82 + 0.18 * Math.sin(z * 1.2 + u * 9))
      const color = grass.clone().lerp(tallGrass, 0.5 + 0.38 * Math.sin(z * 0.64 + u * 24))
      color.lerp(sand, THREE.MathUtils.smoothstep(exposed, 0.23, 0.58))
      color.lerp(ochre, (0.5 + 0.5 * Math.cos(z * 0.94 - u * 32)) * Math.min(exposed, 0.45))
      color.lerp(sand, THREE.MathUtils.smoothstep(u, grassLine - 0.026, grassLine + 0.025))
      return [color.r, color.g, color.b]
    }),
  )
  landGeometry.setAttribute('color', new THREE.Float32BufferAttribute(landColors, 3))
  root.add(
    new THREE.Mesh(
      landGeometry,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }),
    ),
  )

  const waterDivisions = [0, 0.055, 0.16, 0.4, 0.74, 1]
  const waterColors = ['#9fd8b6', '#76cdb5', '#4ab8b3', '#328eaa', '#256b91', '#245e82']
  const waterGeometry = surface(
    stations.map((z) => waterDivisions.map((u) => water(z, u))),
    waterColors.map((color) => new THREE.Color(color)),
  )
  root.add(
    new THREE.Mesh(
      waterGeometry,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.48 }),
    ),
  )
  if (!onTerrain)
    root.add(
      ...[stations.map((z) => land(z, 0)), landRows[0], landRows[segments]].map((edge) =>
        cutSide(edge, floor, '#8e7250'),
      ),
      ...[
        stations.map((z) => water(z, 1)),
        waterDivisions.map((u) => water(back, u)),
        waterDivisions.map((u) => water(front, u)),
      ].map((edge) => cutSide(edge, floor, '#386b79')),
    )

  let seed = 631852
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  function plantShore() {
    for (let index = 0; index < 65; index++) {
      const z = THREE.MathUtils.lerp(-12.2, 12.2, random())
      const u = 0.08 + 0.69 * random()
      const [x, y] = land(z, u)
      if (z > -4 && u > 0.27 && u < 0.63) continue
      const scale = 0.5 + 0.9 * random()
      const scrub = ovoid(index % 3 ? '#597440' : '#82934d', [scale, scale * 0.39, scale * 0.66], {
        at: [x, y, z],
        angular: true,
      })
      scrub.rotation.y = z
    }

    for (let index = 0; index < 40; index++) {
      const z = THREE.MathUtils.lerp(-12.6, 12.6, random())
      const nearWater = index % 3 === 0
      const u = nearWater ? 0.81 + 0.14 * random() : 0.4 + 0.32 * random()
      const [x, y] = land(z, u)
      const scale = nearWater ? 0.2 + 0.45 * random() : 0.32 + 0.73 * random()
      const rock = ovoid(
        nearWater ? '#ded4b8' : ['#a8875d', '#876b50', '#b59163'][index % 3],
        [scale, scale * 0.36, scale * 0.69],
        { at: [x, y + 0.055, z], angular: true },
      )
      rock.rotation.y = random() * Math.PI
    }
  }
  plantShore()

  const ripples: number[] = []
  for (let index = 0; index < 36; index++) {
    const z = THREE.MathUtils.lerp(-12.1, 12.4, random())
    const [x] = water(z, 0.12 + 0.76 * random())
    const length = 0.18 + 0.72 * random()
    ripples.push(x, 0.031, z, Math.min(x + length, rightEdge(z) - 0.1), 0.031, z - 0.045)
  }
  root.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute(
        'position',
        new THREE.Float32BufferAttribute(ripples, 3),
      ),
      new THREE.LineBasicMaterial({ color: '#b7e5d7', transparent: true, opacity: 0.52 }),
    ),
  )

  // Le bloc d’approche reprend le plan suivant du montage, avec son propre axe.
  const coverStart = root.children.length

  function addCoveredApproach() {
    const approach = [
      [15, 0, -12],
      [29.5, 0, -12],
      [31, 0, -10.5],
      [31, 0, 8.5],
      [29.5, 0, 10],
      [15, 0, 10],
      [13.5, 0, 8.5],
      [13.5, 0, -10.5],
    ] satisfies Point[]
    if (!onTerrain) {
      mesh('socle du couvert', () => solidTop(approach, -0.43, 0.99), {
        color: '#554335',
        at: origin,
      })
      mesh('sol du couvert', () => solidTop(approach, 0.24, 0.67), { color: '#617b42', at: origin })
    }

    const pathX = (z: number) => 22.45 - 0.035 * z + 0.29 * Math.sin(z * 0.24)
    const path = Array.from({ length: 32 }, (_, index) => {
      const z = THREE.MathUtils.lerp(-8, 10, index / 31)
      const halfWidth = THREE.MathUtils.lerp(0.55, 1.3, index / 31)
      return [
        [pathX(z) - halfWidth, 0.252, z],
        [pathX(z) + halfWidth, 0.252, z],
      ] satisfies Point[]
    })
    mesh('sente claire', () => surface(path), { color: '#d9c68c', at: origin })

    const crowns = ['#507544', '#396847', '#688949', '#829a57', '#416c3f']
    for (const side of [-1, 1]) {
      for (let row = 0; row < 7; row++) {
        for (let column = 0; column < 3; column++) {
          const z = 8.25 - row * 2.47 + random() * 0.8
          const x = pathX(z) + side * (2.12 + column * 2.04 + random() * 0.63)
          const height = 1.72 + random() * 1.55 + column * 0.27
          const foliage = crowns[(row + column * 2 + (side + 1)) % crowns.length]
          tree([x, 0.24, z], height, foliage)
          ovoid(foliage, [0.83, 0.49, 0.73], {
            at: [x - side * 0.5, 0.61, z + 0.38],
            angular: true,
          })
        }
      }
    }

    const towers = [
      { x: 17.4, z: -9.9, height: 3.65, radius: 0.73, wall: '#cc7b45', roof: '#71a2a3' },
      { x: 19.9, z: -10.6, height: 4.7, radius: 0.92, wall: '#d9984b', roof: '#a65b88' },
      { x: 22.25, z: -10.1, height: 5.45, radius: 0.86, wall: '#d38754', roof: '#638f99' },
      { x: 24.9, z: -9.9, height: 4.15, radius: 0.98, wall: '#ce8050', roof: '#c69953' },
      { x: 27.1, z: -10.3, height: 4.9, radius: 0.67, wall: '#d79d61', roof: '#7a6290' },
    ]
    box('#cb7a45', [12.4, 1.35, 1.46], [22.25, 0.915, -8.73])
    box('#e4aa59', [12.4, 0.13, 1.54], [22.25, 1.57, -8.73])
    ovoid('#edb265', [1.01, 1.12, 0.56], { at: [22.7, 0.97, -8.29] })
    ovoid('#6d4543', [0.68, 0.82, 0.39], { at: [22.7, 0.82, -8.03] })
    for (const { x, z, height, radius, wall, roof } of towers) {
      if (
        onTerrain &&
        storeAtlasHouse(root, {
          at: [x - 29, z - 21],
          size: [radius * 2, height, radius * 2],
          wall,
          roof,
          floors: 2,
          use: 'hall',
          shell: 'dome',
          name: 'Tour du rempart de Masadora',
        })
      )
        continue
      tube({
        color: wall,
        top: radius * 0.84,
        bottom: radius,
        height,
        at: [x, 0.24 + height / 2, z],
        sides: 14,
      })
      for (const level of [0.47, 0.68, 0.9]) {
        tube({
          color: '#e6b365',
          top: radius * (1.025 - level * 0.16),
          bottom: radius * (1.025 - level * 0.16),
          height: 0.15,
          at: [x, 0.24 + height * level, z],
          sides: 14,
        })
      }
      ovoid(roof, [radius, radius * 1.17, radius], { at: [x, 0.24 + height, z] })
      ovoid('#ecc46d', [0.19, 0.23, 0.19], { at: [x, 0.38 + height + radius * 1.17, z] })
    }

    if (onTerrain) {
      const cover = new THREE.Group()
      cover.name = 'Sente boisée et rempart de Masadora'
      cover.add(...root.children.slice(coverStart))
      cover.position.set(-29, -0.2, -21)
      root.add(cover)
    }
  }
  addCoveredApproach()
  return root
}
