import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Point = readonly [number, number, number]

export function build(onTerrain = false): THREE.Group {
  const { root, box, mesh, ovoid, tube } = atlasKit()
  root.name = 'Lisière d’entraînement près de Masadora'

  function ground(x: number, z: number) {
    const edge = (1 - (x / 12) ** 2) * (1 - ((z + 1) / 12) ** 2)
    return edge * (0.12 * Math.sin(x * 0.75 + z * 0.35) + 0.15 * Math.cos(z * 0.65))
  }

  function clearing(x: number, z: number) {
    return ((x - 0.55) / 5.2) ** 2 + ((z - 1.55) / 6.15) ** 2
  }

  if (!onTerrain) {
    box('#624e38', [24, 0.68, 24], [0, -0.35, -1])
    const land = new THREE.PlaneGeometry(24, 24, 36, 36).rotateX(-Math.PI / 2)
    const positions = land.attributes.position
    const colors: number[] = []
    const moss = new THREE.Color('#586449')
    const soil = new THREE.Color('#ae995d')
    const tint = new THREE.Color()
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i)
      const z = positions.getZ(i) - 1
      const mottling = Math.sin(x * 1.6 + z * 2.4) * Math.cos(z * 1.9 - x * 0.7)
      const bare = THREE.MathUtils.smoothstep(1.45 - clearing(x, z) + mottling * 0.25, 0, 1.2)
      tint
        .copy(moss)
        .lerp(soil, bare)
        .multiplyScalar(0.94 + mottling * 0.11)
      colors.push(tint.r, tint.g, tint.b)
      positions.setXYZ(i, x, ground(x, z), z)
    }
    land.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    land.computeVertexNormals()
    root.add(
      new THREE.Mesh(land, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })),
    )
  }

  const up = new THREE.Vector3(0, 1, 0)
  function limb({
    color,
    from,
    to,
    base,
    tip,
    sides = 7,
  }: {
    color: string
    from: Point
    to: Point
    base: number
    tip: number
    sides?: number
  }) {
    const start = new THREE.Vector3(...from)
    const end = new THREE.Vector3(...to)
    const center = start.clone().lerp(end, 0.5)
    const axis = end.sub(start)
    const branch = tube({
      color,
      top: tip,
      bottom: base,
      height: axis.length(),
      at: [center.x, center.y, center.z],
      sides,
    })
    branch.quaternion.setFromUnitVectors(up, axis.normalize())
    return branch
  }

  const canopy = ['#294e3d', '#406144', '#536e42', '#637748']
  function crown({
    x,
    y,
    z,
    radius,
    tone,
  }: {
    x: number
    y: number
    z: number
    radius: number
    tone: number
  }) {
    const mass = ovoid(canopy[tone], [radius * 1.16, radius * 0.63, radius], {
      at: [x, y, z],
      angular: true,
    })
    mass.rotation.y = x * 0.7 + z * 0.25
  }

  function tree({
    x,
    z,
    height,
    radius,
    lean,
    hero = false,
  }: {
    x: number
    z: number
    height: number
    radius: number
    lean: number
    hero?: boolean
  }) {
    const y = ground(x, z)
    const bark = hero ? '#76533b' : '#554638'
    const knuckle: Point = [x + lean * 0.32, y + height * 0.58, z - 0.18]
    const top: Point = [x + lean, y + height, z - 0.36]
    const fork: Point = [x - lean * 0.84, y + height * 0.89, z + 0.54]
    limb({
      color: bark,
      from: [x, y - 0.18, z],
      to: knuckle,
      base: radius,
      tip: radius * 0.59,
      sides: 9,
    })
    limb({ color: bark, from: knuckle, to: top, base: radius * 0.61, tip: radius * 0.22, sides: 8 })
    limb({
      color: bark,
      from: [knuckle[0], knuckle[1] - height * 0.1, knuckle[2]],
      to: fork,
      base: radius * 0.54,
      tip: radius * 0.2,
    })

    if (hero) {
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3 + x * 0.47
        const dx = Math.cos(angle)
        const dz = Math.sin(angle)
        const reach = 1.5 + 0.65 * Math.cos(i * 3.2 + z)
        const ankleX = x + dx * reach * 0.62
        const ankleZ = z + dz * reach * 0.62
        const tipX = x + dx * reach + dz * 0.28
        const tipZ = z + dz * reach - dx * 0.28
        const shoulder: Point = [x + dx * radius * 0.55, y + 0.52, z + dz * radius * 0.55]
        const ankle: Point = [ankleX, ground(ankleX, ankleZ) + 0.17, ankleZ]
        const tip: Point = [tipX, ground(tipX, tipZ) - 0.03, tipZ]
        limb({ color: '#674932', from: shoulder, to: ankle, base: radius * 0.46, tip: 0.15 })
        limb({ color: '#674932', from: ankle, to: tip, base: 0.16, tip: 0.035 })
      }
    }

    crown({ x: top[0], y: top[1], z: top[2], radius: height * 0.29, tone: hero ? 2 : 1 })
    crown({ x: fork[0], y: fork[1], z: fork[2], radius: height * 0.25, tone: hero ? 1 : 0 })
    if (hero)
      crown({
        x: top[0] + lean * 0.69,
        y: top[1] - 0.35,
        z: top[2] - 0.84,
        radius: height * 0.21,
        tone: 3,
      })
  }

  tree({ x: -6, z: 6.1, height: 7.5, radius: 0.84, lean: -1.55, hero: true })
  tree({ x: 7.85, z: 6.65, height: 6.35, radius: 0.74, lean: 1.45, hero: true })
  tree({ x: -5.3, z: -1.25, height: 5.4, radius: 0.53, lean: -0.9, hero: true })
  tree({ x: 5.85, z: -2.05, height: 5.7, radius: 0.56, lean: 1.05, hero: true })

  for (const [x, z, height, radius, lean] of [
    [-9.8, 2.3, 5.4, 0.44, -0.55],
    [9.9, 0.6, 5.35, 0.46, 0.38],
    [-8, -3.2, 5.15, 0.41, -0.28],
    [8.6, -4.75, 4.65, 0.36, 0.77],
    [-10.2, -6.1, 4.5, 0.33, 0.55],
    [-6.65, -6.8, 4.25, 0.35, -0.54],
    [-3.35, -6.9, 3.35, 0.26, 0.39],
    [-0.75, -7.5, 3.75, 0.28, -0.3],
    [1.8, -7.2, 3.6, 0.24, 0.27],
    [4.1, -6.55, 3.75, 0.39, 0.61],
    [6.9, -7, 4.1, 0.31, -0.55],
    [10.5, -6.8, 4.6, 0.42, 0.63],
  ]) {
    tree({ x, z, height, radius, lean })
  }

  // Exposed growth rings distinguish the fallen seat from the roots.
  const logStart: Point = [-4.3, ground(-4.3, 0.2) + 0.33, 0.2]
  const logEnd: Point = [-0.65, ground(-0.65, -1.8) + 0.38, -1.8]
  limb({ color: '#72503a', from: logStart, to: logEnd, base: 0.5, tip: 0.41, sides: 12 }).name =
    'Tronc couché servant d’assise'
  const logAxis = new THREE.Vector3(...logEnd).sub(new THREE.Vector3(...logStart)).normalize()
  for (const [endpoint, direction, radius] of [
    [logStart, -1, 0.48],
    [logEnd, 1, 0.395],
  ] as const) {
    for (const [index, color] of ['#b28253', '#895b3e', '#c69962', '#a6754d'].entries()) {
      const position = new THREE.Vector3(...endpoint).addScaledVector(
        logAxis,
        direction * (index + 1) * 0.012,
      )
      const ringRadius = radius * (1 - index * 0.21)
      const disc = tube({
        color,
        top: ringRadius,
        bottom: ringRadius,
        height: 0.028,
        at: [position.x, position.y, position.z],
        sides: 12,
      })
      disc.quaternion.setFromUnitVectors(up, logAxis)
    }
  }
  limb({
    color: '#72503a',
    from: [-3.4, logStart[1] + 0.16, -0.25],
    to: [-3.83, 0.53, -1.01],
    base: 0.22,
    tip: 0.12,
    sides: 8,
  })
  limb({
    color: '#66503c',
    from: [3.65, 0.13, -3.6],
    to: [4.55, 0.14, -4.35],
    base: 0.16,
    tip: 0.08,
  })

  const blades = new THREE.BufferGeometry()
  blades.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        -0.15, 0, 0.03, 0.04, 0, 0.03, -0.24, 0.78, -0.04, -0.04, 0, -0.03, 0.13, 0, 0.01, 0.2,
        0.64, -0.09, 0.05, 0, 0.12, -0.08, 0, -0.03, 0.03, 1, 0.02,
      ],
      3,
    ),
  )
  blades.computeVertexNormals()
  const grass = ['#77804a', '#8d8a4c', '#485f43']

  function plantTrailVerge() {
    for (let i = 0; i < 145; i++) {
      const x = Math.sin(i * 53.21) * 11.2
      const z = Math.cos(i * 7.93) * 11.2 - 0.7
      if (clearing(x, z) < 0.86 || z < -8.7) continue
      const y = ground(x, z)
      const height = 0.145 + (i % 5) * 0.033
      const clump = mesh('touffe', () => blades, {
        color: grass[i % grass.length],
        at: [x, y - 0.018, z],
      })
      clump.scale.set(0.83, height, 0.83)
      clump.rotation.y = i * 1.8
      clump.material.side = THREE.DoubleSide
    }

    // The town begins behind the dark crest. Its spacing and rise are interpreted.
    for (let index = 0; index < 14; index++) {
      const x = -10.6 + index * 1.64
      const z = -8.65 + Math.sin(index * 3.1) * 0.59
      ovoid('#354d3f', [1.68, 1.48, 1.85], { at: [x, 0.75, z], angular: true }).rotation.y = index
      crown({ x, y: 2.07 + (index % 4) * 0.21, z, radius: 1.45, tone: 0 })
    }
  }
  plantTrailVerge()

  for (const [x, z, radius, height, body, bands, cap] of [
    [-6.9, -10.95, 0.64, 3.8, '#b8758d', '#e7b4ba', '#e2af6c'],
    [-4.5, -11.2, 0.79, 5.35, '#d4a25d', '#e8d196', '#bb7699'],
    [-2.35, -11.65, 0.51, 4.75, '#b76889', '#ecd0ac', '#d2ad63'],
    [-0.25, -10.45, 1.06, 3.7, '#ac6c93', '#e2a2b6', '#d0829b'],
    [1.95, -11.47, 0.66, 4.87, '#81a8a4', '#d3d9b2', '#b37eaa'],
    [4.05, -11.25, 0.67, 4.26, '#9ba168', '#dbcf91', '#d28a75'],
  ] as const) {
    tube({
      color: body,
      top: radius * 0.87,
      bottom: radius,
      height,
      at: [x, height / 2, z],
      sides: 14,
    })
    for (const fraction of [0.61, 0.75, 0.89]) {
      const ringRadius = radius * (1.03 - 0.13 * fraction)
      tube({
        color: bands,
        top: ringRadius,
        bottom: ringRadius,
        height: 0.14,
        at: [x, height * fraction, z],
        sides: 14,
      })
    }
    ovoid(cap, [radius * 0.99, radius * 0.86, radius * 0.99], { at: [x, height - 0.1, z] })
  }

  return root
}
