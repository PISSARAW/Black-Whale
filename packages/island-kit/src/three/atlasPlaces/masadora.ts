import { storeAtlasHouse } from '../atlasHouseRegistry'
import * as THREE from 'three'

// Composed from separate 2011 views. The continuous approach and tower spacing are inferred.
export function build(onTerrain = false): THREE.Group {
  const root = new THREE.Group()
  root.name = 'Masadora'
  const materials = new Map<string, THREE.MeshStandardMaterial>()
  function material(color: string) {
    let value = materials.get(color)
    if (!value) {
      value = new THREE.MeshStandardMaterial({ color, roughness: 0.82 })
      materials.set(color, value)
    }
    return value
  }

  function piece({
    geometry,
    color,
    x,
    y,
    z,
  }: {
    geometry: THREE.BufferGeometry
    color: string
    x: number
    y: number
    z: number
  }) {
    const mesh = new THREE.Mesh(geometry, material(color))
    mesh.position.set(x, y, z)
    root.add(mesh)
    return mesh
  }

  function box({
    w,
    h,
    d,
    color,
    x,
    y,
    z,
  }: {
    w: number
    h: number
    d: number
    color: string
    x: number
    y: number
    z: number
  }) {
    return piece({ geometry: new THREE.BoxGeometry(w, h, d), color, x, y, z })
  }

  function globe({
    radius,
    color,
    x,
    y,
    z,
  }: {
    radius: number
    color: string
    x: number
    y: number
    z: number
  }) {
    return piece({ geometry: new THREE.SphereGeometry(radius, 16, 10), color, x, y, z })
  }

  function drum({
    radius,
    height,
    color,
    x,
    y,
    z,
  }: {
    radius: number
    height: number
    color: string
    x: number
    y: number
    z: number
  }) {
    return piece({
      geometry: new THREE.CylinderGeometry(radius, radius, height, 24),
      color,
      x,
      y,
      z,
    })
  }

  if (!onTerrain) box({ w: 37, h: 0.45, d: 37, color: '#54745a', x: 0, y: -0.225, z: 2 })
  box({ w: 3.2, h: 0.045, d: 12.5, color: '#d6c393', x: 0, y: 0.01, z: 13.95 })
  box({ w: 15.7, h: 0.075, d: 19.7, color: '#c2b9a2', x: 0, y: 0.02, z: -2.05 })

  const tileGeometry = new THREE.BoxGeometry(1.295, 0.05, 1.295)
  const tiles = ['#efeedc', '#343947'].map(
    (color) => new THREE.InstancedMesh(tileGeometry, material(color), 90),
  )
  const matrix = new THREE.Matrix4()
  const count = [0, 0]

  function paveBoulevard() {
    for (let row = 0; row < 15; row++) {
      for (let column = 0; column < 12; column++) {
        const parity = (row + column) % 2
        matrix.makeTranslation((column - 5.5) * 1.3, 0.075, -11.15 + row * 1.3)
        tiles[parity].setMatrixAt(count[parity]++, matrix)
      }
    }
  }
  paveBoulevard()
  root.add(...tiles)

  const cream = '#fff0bd'
  for (const x of [-7.93, 7.93])
    box({ w: 0.26, h: 0.19, d: 19.3, color: cream, x, y: 0.085, z: -2.1 })

  function dome({
    x,
    z,
    r,
    height,
    color,
    trim,
  }: {
    x: number
    z: number
    r: number
    height: number
    color: string
    trim: string
  }) {
    drum({ radius: r * 1.025, height: 0.36, color: trim, x, y: 0.18, z })
    const shell = piece({
      geometry: new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      color,
      x,
      y: 0.34,
      z,
    })
    shell.scale.y = height / r
  }

  function arch({
    width,
    side,
    color,
    x,
    y,
    z,
  }: {
    width: number
    side: number
    color: string
    x: number
    y: number
    z: number
  }) {
    const r = width / 2
    const shape = new THREE.Shape()
    shape.moveTo(-r, 0)
    shape.lineTo(r, 0)
    shape.lineTo(r, side)
    shape.absarc(0, side, r, 0, Math.PI, false)
    shape.closePath()
    piece({
      geometry: new THREE.ExtrudeGeometry(shape, { depth: 0.25, bevelEnabled: false }),
      color,
      x,
      y,
      z,
    })
  }

  if (onTerrain)
    storeAtlasHouse(root, {
      at: [0, -11.2],
      size: [8.4, 4.65, 8.4],
      wall: '#e396ba',
      roof: '#d2427e',
      shell: 'dome',
      floors: 2,
      name: 'Halle du damier',
      use: 'hall',
    })
  else {
    dome({ x: 0, z: -11.2, r: 4.2, height: 4.65, color: '#d2427e', trim: '#e396ba' })
    arch({ width: 2.12, side: 1.15, color: '#f8cc62', x: 0, y: 0.28, z: -7.58 })
    arch({ width: 1.55, side: 1.05, color: '#ad3167', x: 0, y: 0.3, z: -7.35 })
    box({ w: 0.035, h: 1.65, d: 0.025, color: '#f286af', x: 0, y: 1.13, z: -7.09 })
    for (const side of [-1, 1]) {
      const cheek = globe({ radius: 0.41, color: '#f7d8df', x: side * 1.57, y: 2.45, z: -7.99 })
      cheek.scale.set(1, 0.9, 0.31)
      const inset = globe({ radius: 0.18, color: '#ae4a76', x: side * 1.57, y: 2.45, z: -7.88 })
      inset.scale.z = 0.32
      const ring = piece({
        geometry: new THREE.TorusGeometry(0.92, 0.26, 10, 28),
        color: '#f4c27c',
        x: side * 3.04,
        y: 4.53,
        z: -10.14,
      })
      ring.rotation.z = side * 0.26
    }
    piece({
      geometry: new THREE.TorusGeometry(0.34, 0.1, 8, 24, Math.PI * 1.8),
      color: '#f4c769',
      x: 0,
      y: 3.9,
      z: -8.45,
    })
  }

  function addPavilions() {
    const pavilions: [number, number, number, string, string, number?][] = [
      [10.2, 0.45, 3.58, '#e95f86', '#f7acc4'],
      [-10.2, 1.3, 3.45, '#53bad9', '#eceded'],
      [-12.15, -7.1, 2.45, '#a092dc', '#d2cbf1'],
      [11.4, -7.45, 2.85, '#f5ae5d', '#ffdf91'],
      [-6.4, -14.1, 2.15, '#f2be47', '#ef839b', 2.1],
      [6.9, -14.0, 2.2, '#56c3b9', '#ccf0b0', 2.7],
    ]
    for (const [x, z, r, color, trim, height = r * 0.79] of pavilions) {
      if (onTerrain)
        storeAtlasHouse(root, {
          at: [x, z],
          size: [r * 1.55, height, r * 1.55],
          wall: trim,
          roof: color,
          shell: 'dome',
          floors: 1,
          use: 'workshop',
        })
      else dome({ x, z, r, height, color, trim })
    }
  }
  addPavilions()

  function tower({
    x,
    z,
    r,
    h,
    colors,
  }: {
    x: number
    z: number
    r: number
    h: number
    colors: readonly [string, string, string]
  }) {
    const [main, stripe, cap] = colors
    if (
      onTerrain &&
      storeAtlasHouse(root, {
        at: [x, z],
        size: [r * 2, h, r * 2],
        wall: main,
        roof: cap,
        floors: h > 8 ? 2 : 1,
        use: 'workshop',
        name: 'Tour des relieurs',
        shell: 'dome',
        key: 'tour-' + x,
      })
    )
      return
    drum({ radius: r * 1.15, height: 0.31, color: stripe, x, y: 0.2, z })
    piece({
      geometry: new THREE.CylinderGeometry(r * 0.83, r, h, 22),
      color: main,
      x,
      y: h / 2 + 0.28,
      z,
    })
    for (const fraction of [0.2, 0.38, 0.56, 0.77, 0.96]) {
      drum({
        radius: r * (1.01 - fraction * 0.16),
        height: h * 0.083,
        color: stripe,
        x,
        y: h * fraction + 0.28,
        z,
      })
    }
    const finial = globe({ radius: r * 1.05, color: cap, x, y: h + 0.7, z })
    finial.scale.y = 1.15
    for (const side of [-1, 0, 1]) {
      const angle = side * 0.55
      const window = box({
        w: 0.17,
        h: 0.63,
        d: 0.052,
        color: '#4e6476',
        x: x + Math.sin(angle) * r * 0.9,
        y: h * 0.69,
        z: z + Math.cos(angle) * r * 0.9,
      })
      window.rotation.y = angle
    }
  }

  tower({ x: -13.1, z: -12.7, r: 1.29, h: 8.15, colors: ['#a452a6', '#e5c4f4', '#e59062'] })
  tower({ x: -7.3, z: -14.6, r: 1.36, h: 7.37, colors: ['#f3d366', '#a8d87b', '#c95a87'] })
  tower({ x: -4.2, z: -15.1, r: 0.65, h: 10.1, colors: ['#e7679c', '#ffd0de', '#f6d165'] })
  tower({ x: 4.7, z: -15.4, r: 1.02, h: 8.6, colors: ['#8bbac3', '#ecf6c6', '#c77db8'] })
  tower({ x: 9.0, z: -12.8, r: 1.31, h: 7.2, colors: ['#aacb53', '#f9df7e', '#bb6ab3'] })
  tower({ x: 13.45, z: -13.1, r: 0.83, h: 9.3, colors: ['#ee955d', '#ffda82', '#79b8df'] })
  tower({ x: 14.55, z: -4.7, r: 0.71, h: 5.8, colors: ['#6fb9d8', '#edf2d7', '#b37bc6'] })
  tower({ x: -15.45, z: -1.6, r: 0.72, h: 5.15, colors: ['#58adab', '#c4e6af', '#fbd36b'] })

  function addOrnaments() {
    // The sources show round ornaments above the roofs, with their supports out of frame.
    for (const [x, y, z, r] of [
      [-11.2, 10.7, -10.2, 0.9],
      [2, 10.8, -12, 1.05],
      [11.0, 11.6, -12.4, 0.8],
    ]) {
      globe({ radius: r, color: '#cc5982', x, y, z })
      for (let row = 0; row < 3; row++) {
        const v = (row - 1) * 0.47
        const ring = Math.sqrt(1 - v * v)
        for (let index = 0; index < 7; index++) {
          const angle = ((index + (row % 2) * 0.5) * Math.PI * 2) / 7
          globe({
            radius: r * 0.18,
            color: '#f7cf72',
            x: x + Math.sin(angle) * ring * r,
            y: y + v * r,
            z: z + Math.cos(angle) * ring * r,
          })
        }
      }
    }
  }
  addOrnaments()

  const canopy = new THREE.IcosahedronGeometry(1, 1)
  const trunk = new THREE.CylinderGeometry(0.12, 0.22, 1.25, 7)
  const greens = ['#365f42', '#548b4d', '#76a852']
  const forest = greens.map((color) => new THREE.InstancedMesh(canopy, material(color), 80))
  const trunks = new THREE.InstancedMesh(trunk, material('#705a40'), 80)
  const sizes = [0, 0, 0]
  const transform = new THREE.Object3D()
  let total = 0
  function tree({ x, z, i, scale }: { x: number; z: number; i: number; scale: number }) {
    transform.position.set(x, 0.63 * scale, z)
    transform.scale.set(scale, scale, scale)
    transform.updateMatrix()
    trunks.setMatrixAt(total++, transform.matrix)
    const color = i % greens.length
    transform.position.y = 1.75 * scale
    transform.scale.set(scale * (0.79 + (i % 5) * 0.06), scale * 1.12, scale)
    transform.updateMatrix()
    forest[color].setMatrixAt(sizes[color]++, transform.matrix)
  }
  for (let i = 0; i < 16; i++) {
    const z = 7.65 + (i % 4) * 2.65 + Math.sin(i * 5.1) * 0.55
    const x = 2.6 + Math.floor(i / 4) * 4.25 + Math.sin(i * 3.2) * 0.7
    tree({ x: -x, z, i, scale: 0.73 + (i % 5) * 0.12 })
    tree({ x: x + 0.42, z: z + 0.38, i: i + 1, scale: 0.85 + (i % 4) * 0.15 })
  }
  for (const [x, z] of [
    [-6.15, -8.7],
    [6.1, -8.5],
    [-8.35, -4.4],
    [8.35, -4.15],
    [-13, 5.45],
    [12.5, 5.85],
  ]) {
    tree({ x, z, i: total, scale: 1.05 })
  }
  trunks.count = total
  forest.forEach((batch, index) => {
    batch.count = sizes[index]
  })
  root.add(trunks, ...forest)

  return root
}
