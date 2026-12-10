import { storeAtlasHouse } from '../atlasHouseRegistry'
import * as THREE from 'three'

export function build(onTerrain = false): THREE.Group {
  const root = new THREE.Group()
  root.name = 'Aiai'
  const materials = new Map<string, THREE.MeshStandardMaterial>()
  const material = (color: string) => {
    let value = materials.get(color)
    if (!value) {
      value = new THREE.MeshStandardMaterial({ color, roughness: 0.88 })
      materials.set(color, value)
    }
    return value
  }
  const block = new THREE.BoxGeometry()
  const unitSphere = new THREE.IcosahedronGeometry(0.5, 1)
  const prism = new THREE.Shape()
  prism.moveTo(-0.5, 0)
  prism.lineTo(0.5, 0)
  prism.lineTo(0, 1)
  prism.closePath()
  const gable = new THREE.ExtrudeGeometry(prism, { depth: 1, bevelEnabled: false })
  gable.translate(0, 0, -0.5)

  const batches = new Map<THREE.BufferGeometry, Map<string, THREE.Matrix4[]>>()
  const transform = new THREE.Object3D()
  function part(
    geometry: THREE.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rotation = 0,
  ) {
    let colors = batches.get(geometry)
    if (!colors) {
      colors = new Map()
      batches.set(geometry, colors)
    }
    let matrices = colors.get(color)
    if (!matrices) {
      matrices = []
      colors.set(color, matrices)
    }
    transform.position.set(x, y, z)
    transform.rotation.set(0, rotation, 0)
    transform.scale.set(w, h, d)
    transform.updateMatrix()
    matrices.push(transform.matrix.clone())
  }
  function box(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rotation = 0,
  ) {
    part(block, color, x, y, z, w, h, d, rotation)
  }

  const cream = '#f2d9b8'
  const sandstone = '#d4ae91'
  const trim = '#855064'
  const shade = '#614554'
  const walls = [cream, '#efc3ac', '#d2a7a5', '#e3b891']
  const roofs = ['#a95166', '#8e4457', '#ae6674', '#915d76']
  if (!onTerrain) box('#71815d', 0, -0.55, 0, 46, 1.1, 44)
  box('#bf9d82', 0, 0.025, -1.5, 31, 0.05, 29)
  box('#dbc1a0', 0, 0.026, 17.5, 4.5, 0.05, 9.2)

  // The axis from the entrance widens onto the open, staggered paving of 2011.
  const pavers = ['#dcb28e', '#e5bf99', '#d5a78a', '#e8c1a8']
  box('#ad7e76', 0, 0.085, 1.25, 6, 0.13, 26.5)
  for (let row = 0; row < 20; row++) {
    const span = row >= 5 && row < 13 ? 7 : 3
    for (let col = -span; col <= span; col++) {
      const x = col * 0.94 + ((row % 2) - 0.5) * 0.46
      box(
        pavers[(Math.abs(col * 3) + row) % pavers.length],
        x,
        0.168,
        13.5 - row * 1.29,
        0.91,
        0.05,
        1.24,
      )
    }
  }

  // Open arch through the front wall, built as a solid silhouette with carved trim.
  function gateShape(span: number, top: number, opening: number, shoulder: number) {
    const shape = new THREE.Shape()
    shape.moveTo(-span, 0)
    shape.lineTo(-opening, 0)
    shape.lineTo(-opening, shoulder)
    shape.absarc(0, shoulder, opening, Math.PI, 0, true)
    shape.lineTo(opening, 0)
    shape.lineTo(span, 0)
    shape.lineTo(span, top)
    shape.lineTo(-span, top)
    shape.closePath()
    return shape
  }
  const arch = new THREE.Mesh(
    new THREE.ExtrudeGeometry(gateShape(3.1, 5.25, 1.66, 2.45), {
      depth: 0.92,
      bevelEnabled: false,
    }),
    material(cream),
  )
  arch.position.z = 12.5
  arch.userData.walkingOpening = 1.46
  root.add(arch)
  const surround = new THREE.Mesh(
    new THREE.ExtrudeGeometry(gateShape(2.03, 4.49, 1.66, 2.45), {
      depth: 0.15,
      bevelEnabled: false,
    }),
    material(trim),
  )
  surround.position.z = 13.4
  surround.userData.walkingOpening = 1.46
  root.add(surround)
  box(trim, 0, 5.24, 12.98, 6.28, 0.22, 1.04)
  for (const side of [-1, 1]) {
    box(cream, side * 8.8, 1.88, 12.98, 11.45, 3.75, 0.9)
    box(trim, side * 8.8, 3.82, 12.98, 11.48, 0.17, 1.01)
    box(sandstone, side * 8.8, 0.15, 13.9, 11.35, 0.3, 0.75)
    for (let index = 0; index < 5; index++) {
      const x = side * (4.12 + index * 2.11)
      box('#ac7b7f', x, 2.32, 13.46, 0.56, 1.12, 0.05)
      part(unitSphere, '#77905e', x + 0.36, 0.53, 14.13, 1.05, 0.62, 0.58)
    }
    if (onTerrain && side < 0) {
      // The side passage connects the inner doors to the pedestrian street.
      for (const [start, end] of [
        [0.45, 1],
        [3.8, 12.45],
      ]) {
        box('#cfaa90', -14.8, 1.65, (start + end) / 2, 0.88, 3.3, end - start)
      }
      box('#cfaa90', -14.8, 3.1, 2.4, 0.88, 0.4, 2.8)
    } else {
      box('#cfaa90', side * 14.8, 1.65, 6.45, 0.88, 3.3, 12)
    }
    box(trim, side * 14.8, 3.36, 6.45, 0.99, 0.16, 12.15)
  }

  function house(
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    index: number,
    rotation = 0,
  ) {
    if (
      onTerrain &&
      storeAtlasHouse(root, {
        at: [x, z],
        size: [w, h, d],
        wall: walls[index % walls.length],
        roof: roofs[index % roofs.length],
        yaw: rotation,
        floors: h > 6.4 ? 3 : 2,
        use: index % 4 === 1 ? 'shop' : 'home',
      })
    )
      return
    box(walls[index % walls.length], x, h / 2, z, w, h, d, rotation)
    part(gable, roofs[index % roofs.length], x, h, z, w + 0.35, 1.2 + w * 0.1, d + 0.34, rotation)
    const opening = (dx: number, dy: number, width: number, height: number, color: string) => {
      const extra = d / 2
      box(
        color,
        x + dx * Math.cos(rotation) + extra * Math.sin(rotation),
        dy,
        z - dx * Math.sin(rotation) + extra * Math.cos(rotation),
        width,
        height,
        0.14,
        rotation,
      )
    }
    opening(0, 0.69, 0.8, 1.38, shade)
    for (let y = 2.25; y < h - 0.42; y += 1.4) {
      for (const dx of [-w * 0.24, w * 0.24]) {
        opening(dx, y, 0.48, 0.64, shade)
        opening(dx, y - 0.38, 0.57, 0.09, sandstone)
      }
    }
  }

  for (const side of [-1, 1]) {
    // Narrow frontages and a close side street give the approach a denser foreground.
    for (let index = 0; index < 6; index++) {
      const inset = index < 2 ? 5.15 : 9.1
      house(
        side * inset,
        9.5 - index * 3.67,
        3.45,
        3.4 + (index % 3) * 0.78,
        4.0,
        index + (side + 1),
        (-side * Math.PI) / 2,
      )
    }
    for (let index = 0; index < 4; index++) {
      house(
        side * (10.4 + (index % 2) * 2.7),
        5 - index * 5.3,
        2.9,
        3.45 + index * 0.45,
        3.8,
        index + 2,
        side * 0.06,
      )
    }
    house(side * 7.7, -13.1, 3.3, 5, 4.2, 1 + (side + 1))
  }
  box('#856675', 9.1, 0.125, 3.2, 4.1, 0.12, 1.5)

  // The steps, large clear volume and towers retain the landmarks from the reference shots.
  if (onTerrain) {
    storeAtlasHouse(root, {
      at: [0, -11.2],
      size: [7.65, 5.2, 5.1],
      wall: '#ead2bc',
      roof: '#ae6278',
      floors: 2,
      use: 'hall',
      name: 'Halle de la place',
    })
  } else {
    for (let index = 0; index < 5; index++) {
      box(
        index % 2 ? cream : sandstone,
        0,
        0.13 + index * 0.11,
        -7.1 - index * 0.46,
        6.5 + index * 0.08,
        0.26 + index * 0.22,
        0.48,
      )
    }
    box('#ead2bc', 0, 2.6, -11.2, 7.65, 5.2, 5.1)
    part(gable, '#ae6278', 0, 5.1, -11.2, 7.85, 1.65, 5.35)
    box(shade, 0, 1.8, -8.61, 1.54, 2.5, 0.15)
    for (const x of [-3.34, -2.05, 2.05, 3.34]) box(sandstone, x, 2.35, -8.56, 0.28, 3.5, 0.26)
  }
  for (const side of [-1, 1]) {
    house(side * 4.5, -12.9, 2.65, 7.3 + side * 0.52, 2.8, 3)
  }
  house(0, -14.1, 3.3, 9.25, 2.65, 1)

  const trunk = new THREE.CylinderGeometry(0.14, 0.23, 1, 6)
  for (const side of [-1, 1]) {
    for (let index = 0; index < 12; index++) {
      const x = side * (17.3 + ((index * 7) % 5) * 0.68)
      const z = -18.4 + index * 3.42
      const size = 1.8 + (index % 4) * 0.33
      part(trunk, '#715948', x, size / 2, z, 1, size, 1)
      part(unitSphere, index % 2 ? '#4d6e55' : '#597854', x, size + 0.5, z, size, size * 1.36, size)
      part(
        unitSphere,
        '#6d8860',
        x + 0.3,
        size + 1.06,
        z - 0.31,
        size * 0.66,
        size * 0.85,
        size * 0.72,
      )
    }
  }
  for (const [geometry, colors] of batches) {
    for (const [color, matrices] of colors) {
      const mesh = new THREE.InstancedMesh(geometry, material(color), matrices.length)
      matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
      mesh.instanceMatrix.needsUpdate = true
      root.add(mesh)
    }
  }

  const balloon = buildHeartBalloon()
  balloon.position.set(1.05, 14.15, -12)
  balloon.rotation.set(-0.11, -0.15, -0.075)
  root.add(balloon)
  return root
}

export function buildHeartBalloon() {
  const heart = new THREE.Shape()
  heart.moveTo(0, -2.15)
  heart.bezierCurveTo(-0.85, -1.18, -3.1, 0.02, -3.08, 1.48)
  heart.bezierCurveTo(-3.1, 3.33, -0.94, 3.76, 0, 2.13)
  heart.bezierCurveTo(0.94, 3.76, 3.1, 3.33, 3.08, 1.48)
  heart.bezierCurveTo(3.1, 0.02, 0.85, -1.18, 0, -2.15)
  return new THREE.Mesh(
    new THREE.ExtrudeGeometry(heart, {
      depth: 0.72,
      bevelEnabled: true,
      bevelSize: 0.42,
      bevelThickness: 0.51,
      bevelSegments: 3,
      curveSegments: 13,
    }),
    new THREE.MeshStandardMaterial({ color: '#f579a4', roughness: 0.34 }),
  )
}
