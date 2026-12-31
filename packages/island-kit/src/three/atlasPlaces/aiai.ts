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
  function part({
    geometry,
    color,
    x,
    y,
    z,
    w,
    h,
    d,
    rotation = 0,
  }: {
    geometry: THREE.BufferGeometry
    color: string
    x: number
    y: number
    z: number
    w: number
    h: number
    d: number
    rotation?: number
  }) {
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
  function box({
    color,
    x,
    y,
    z,
    w,
    h,
    d,
    rotation = 0,
  }: {
    color: string
    x: number
    y: number
    z: number
    w: number
    h: number
    d: number
    rotation?: number
  }) {
    part({ geometry: block, color, x, y, z, w, h, d, rotation })
  }

  const cream = '#f2d9b8'
  const sandstone = '#d4ae91'
  const trim = '#855064'
  const shade = '#614554'
  const walls = [cream, '#efc3ac', '#d2a7a5', '#e3b891']
  const roofs = ['#a95166', '#8e4457', '#ae6674', '#915d76']
  if (!onTerrain) box({ color: '#71815d', x: 0, y: -0.55, z: 0, w: 46, h: 1.1, d: 44 })
  box({ color: '#bf9d82', x: 0, y: 0.025, z: -1.5, w: 31, h: 0.05, d: 29 })
  box({ color: '#dbc1a0', x: 0, y: 0.026, z: 17.5, w: 4.5, h: 0.05, d: 9.2 })

  function pavePlaza() {
    // The axis from the entrance widens onto the open, staggered paving of 2011.
    const pavers = ['#dcb28e', '#e5bf99', '#d5a78a', '#e8c1a8']
    box({ color: '#ad7e76', x: 0, y: 0.085, z: 1.25, w: 6, h: 0.13, d: 26.5 })
    for (let row = 0; row < 20; row++) {
      const span = row >= 5 && row < 13 ? 7 : 3
      for (let col = -span; col <= span; col++) {
        const x = col * 0.94 + ((row % 2) - 0.5) * 0.46
        box({
          color: pavers[(Math.abs(col * 3) + row) % pavers.length],
          x,
          y: 0.168,
          z: 13.5 - row * 1.29,
          w: 0.91,
          h: 0.05,
          d: 1.24,
        })
      }
    }
  }
  pavePlaza()

  // Open arch through the front wall, built as a solid silhouette with carved trim.
  function gateShape({
    span,
    top,
    opening,
    shoulder,
  }: {
    span: number
    top: number
    opening: number
    shoulder: number
  }) {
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
    new THREE.ExtrudeGeometry(gateShape({ span: 3.1, top: 5.25, opening: 1.66, shoulder: 2.45 }), {
      depth: 0.92,
      bevelEnabled: false,
    }),
    material(cream),
  )
  arch.position.z = 12.5
  arch.userData.walkingOpening = 1.46
  root.add(arch)
  const surround = new THREE.Mesh(
    new THREE.ExtrudeGeometry(gateShape({ span: 2.03, top: 4.49, opening: 1.66, shoulder: 2.45 }), {
      depth: 0.15,
      bevelEnabled: false,
    }),
    material(trim),
  )
  surround.position.z = 13.4
  surround.userData.walkingOpening = 1.46
  root.add(surround)
  box({ color: trim, x: 0, y: 5.24, z: 12.98, w: 6.28, h: 0.22, d: 1.04 })

  function addGateWalls() {
    for (const side of [-1, 1]) {
      box({ color: cream, x: side * 8.8, y: 1.88, z: 12.98, w: 11.45, h: 3.75, d: 0.9 })
      box({ color: trim, x: side * 8.8, y: 3.82, z: 12.98, w: 11.48, h: 0.17, d: 1.01 })
      box({ color: sandstone, x: side * 8.8, y: 0.15, z: 13.9, w: 11.35, h: 0.3, d: 0.75 })
      for (let index = 0; index < 5; index++) {
        const x = side * (4.12 + index * 2.11)
        box({ color: '#ac7b7f', x, y: 2.32, z: 13.46, w: 0.56, h: 1.12, d: 0.05 })
        part({
          geometry: unitSphere,
          color: '#77905e',
          x: x + 0.36,
          y: 0.53,
          z: 14.13,
          w: 1.05,
          h: 0.62,
          d: 0.58,
        })
      }
      if (onTerrain && side < 0) {
        // The side passage connects the inner doors to the pedestrian street.
        for (const [start, end] of [
          [0.45, 1],
          [3.8, 12.45],
        ]) {
          box({
            color: '#cfaa90',
            x: -14.8,
            y: 1.65,
            z: (start + end) / 2,
            w: 0.88,
            h: 3.3,
            d: end - start,
          })
        }
        box({ color: '#cfaa90', x: -14.8, y: 3.1, z: 2.4, w: 0.88, h: 0.4, d: 2.8 })
      } else {
        box({ color: '#cfaa90', x: side * 14.8, y: 1.65, z: 6.45, w: 0.88, h: 3.3, d: 12 })
      }
      box({ color: trim, x: side * 14.8, y: 3.36, z: 6.45, w: 0.99, h: 0.16, d: 12.15 })
    }
  }
  addGateWalls()

  function house({
    x,
    z,
    w,
    h,
    d,
    index,
    rotation = 0,
  }: {
    x: number
    z: number
    w: number
    h: number
    d: number
    index: number
    rotation?: number
  }) {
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
    box({ color: walls[index % walls.length], x, y: h / 2, z, w, h, d, rotation })
    part({
      geometry: gable,
      color: roofs[index % roofs.length],
      x,
      y: h,
      z,
      w: w + 0.35,
      h: 1.2 + w * 0.1,
      d: d + 0.34,
      rotation,
    })
    const opening = ({
      dx,
      dy,
      width,
      height,
      color,
    }: {
      dx: number
      dy: number
      width: number
      height: number
      color: string
    }) => {
      const extra = d / 2
      box({
        color,
        x: x + dx * Math.cos(rotation) + extra * Math.sin(rotation),
        y: dy,
        z: z - dx * Math.sin(rotation) + extra * Math.cos(rotation),
        w: width,
        h: height,
        d: 0.14,
        rotation,
      })
    }
    opening({ dx: 0, dy: 0.69, width: 0.8, height: 1.38, color: shade })
    for (let y = 2.25; y < h - 0.42; y += 1.4) {
      for (const dx of [-w * 0.24, w * 0.24]) {
        opening({ dx, dy: y, width: 0.48, height: 0.64, color: shade })
        opening({ dx, dy: y - 0.38, width: 0.57, height: 0.09, color: sandstone })
      }
    }
  }

  function linePlazaWithHouses() {
    for (const side of [-1, 1]) {
      // Narrow frontages and a close side street give the approach a denser foreground.
      for (let index = 0; index < 6; index++) {
        const inset = index < 2 ? 5.15 : 9.1
        house({
          x: side * inset,
          z: 9.5 - index * 3.67,
          w: 3.45,
          h: 3.4 + (index % 3) * 0.78,
          d: 4.0,
          index: index + (side + 1),
          rotation: (-side * Math.PI) / 2,
        })
      }
      for (let index = 0; index < 4; index++) {
        house({
          x: side * (10.4 + (index % 2) * 2.7),
          z: 5 - index * 5.3,
          w: 2.9,
          h: 3.45 + index * 0.45,
          d: 3.8,
          index: index + 2,
          rotation: side * 0.06,
        })
      }
      house({ x: side * 7.7, z: -13.1, w: 3.3, h: 5, d: 4.2, index: 1 + (side + 1) })
    }
    box({ color: '#856675', x: 9.1, y: 0.125, z: 3.2, w: 4.1, h: 0.12, d: 1.5 })
  }
  linePlazaWithHouses()

  function addMarketHall() {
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
        box({
          color: index % 2 ? cream : sandstone,
          x: 0,
          y: 0.13 + index * 0.11,
          z: -7.1 - index * 0.46,
          w: 6.5 + index * 0.08,
          h: 0.26 + index * 0.22,
          d: 0.48,
        })
      }
      box({ color: '#ead2bc', x: 0, y: 2.6, z: -11.2, w: 7.65, h: 5.2, d: 5.1 })
      part({ geometry: gable, color: '#ae6278', x: 0, y: 5.1, z: -11.2, w: 7.85, h: 1.65, d: 5.35 })
      box({ color: shade, x: 0, y: 1.8, z: -8.61, w: 1.54, h: 2.5, d: 0.15 })
      for (const x of [-3.34, -2.05, 2.05, 3.34])
        box({ color: sandstone, x, y: 2.35, z: -8.56, w: 0.28, h: 3.5, d: 0.26 })
    }
    for (const side of [-1, 1]) {
      house({ x: side * 4.5, z: -12.9, w: 2.65, h: 7.3 + side * 0.52, d: 2.8, index: 3 })
    }
    house({ x: 0, z: -14.1, w: 3.3, h: 9.25, d: 2.65, index: 1 })
  }
  addMarketHall()

  function addBorderTrees() {
    const trunk = new THREE.CylinderGeometry(0.14, 0.23, 1, 6)
    for (const side of [-1, 1]) {
      for (let index = 0; index < 12; index++) {
        const x = side * (17.3 + ((index * 7) % 5) * 0.68)
        const z = -18.4 + index * 3.42
        const size = 1.8 + (index % 4) * 0.33
        part({ geometry: trunk, color: '#715948', x, y: size / 2, z, w: 1, h: size, d: 1 })
        part({
          geometry: unitSphere,
          color: index % 2 ? '#4d6e55' : '#597854',
          x,
          y: size + 0.5,
          z,
          w: size,
          h: size * 1.36,
          d: size,
        })
        part({
          geometry: unitSphere,
          color: '#6d8860',
          x: x + 0.3,
          y: size + 1.06,
          z: z - 0.31,
          w: size * 0.66,
          h: size * 0.85,
          d: size * 0.72,
        })
      }
    }
  }
  addBorderTrees()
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
