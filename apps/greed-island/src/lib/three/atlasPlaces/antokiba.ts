import { storeAtlasHouse } from '../atlasHouseRegistry'
import * as THREE from 'three'

type Vector = readonly [number, number, number]
type Form = 'block' | 'gable' | 'crown' | 'taper' | 'hill'
type Piece = { position: Vector; scale: Vector; color: string; rotation: Vector }

const timber = '#65433d'
const limestone = '#c9b8a0'
const street = ['#d3c7b1', '#c4b8a2', '#b9b09b', '#d9cdb7', '#cbc0aa']
const roofs = ['#824b40', '#9c584b', '#70534c', '#a76452']
const walls = ['#d7ad6d', '#ca9d91', '#ddc3a0', '#97a18a', '#c9a570']
const leaves = ['#547049', '#688650', '#779455', '#496448']
const turn = Math.PI / 2

const letters: Record<string, readonly string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  N: ['10001', '11001', '11001', '10101', '10011', '10011', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
}

function gable() {
  const section = new THREE.Shape()
  section.moveTo(-0.5, 0)
  section.lineTo(0.5, 0)
  section.lineTo(0, 1)
  section.closePath()
  return new THREE.ExtrudeGeometry(section, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5)
}

export function build(towerOnly = false, onTerrain = false): THREE.Group {
  const model = new THREE.Group()
  model.name = 'Antokiba'
  const pieces: Record<Form, Piece[]> = { block: [], gable: [], crown: [], taper: [], hill: [] }

  function place(
    form: Form,
    position: Vector,
    scale: Vector,
    color: string,
    rotation: Vector = [0, 0, 0],
  ) {
    pieces[form].push({ position, scale, color, rotation })
  }

  function stoneField(cx: number, cz: number, cols: number, rows: number) {
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const x = cx + (col - (cols - 1) / 2) * 1.07 + (row % 2 ? 0.18 : -0.18)
        const z = cz + (row - (rows - 1) / 2) * 0.83
        const joint = ((row * 13 + col * 7) % 5) * 0.019
        place(
          'block',
          [x, 0.031, z],
          [1.035 - joint, 0.06, 0.798 - joint],
          street[(row * 3 + col * 7) % street.length],
          [0, (((col * 5 + row * 3) % 7) - 3) * 0.008, 0],
        )
      }
    }
  }

  function tree(x: number, z: number, size: number, shade: number) {
    place('taper', [x, size * 0.33, z], [size * 0.16, size * 0.66, size * 0.16], '#705641')
    for (const [dx, dy, dz, diameter] of [
      [0, 0.95, 0, 0.79],
      [-0.29, 0.73, 0.05, 0.64],
      [0.29, 0.77, -0.1, 0.63],
      [0.09, 0.79, 0.26, 0.65],
    ]) {
      place(
        'crown',
        [x + dx * size, dy * size, z + dz * size],
        [diameter * size, diameter * size * 0.94, diameter * size],
        leaves[shade],
      )
    }
  }

  function house(
    x: number,
    z: number,
    width: number,
    depth: number,
    height: number,
    tone: number,
    angle = 0,
    shop = false,
  ) {
    const roof = roofs[tone % roofs.length]
    const wall = walls[tone % walls.length]
    if (
      onTerrain &&
      !towerOnly &&
      storeAtlasHouse(model, {
        at: [x, z],
        size: [width, height, depth],
        wall,
        roof,
        yaw: angle,
        floors: height >= 4.65 ? 2 : 1,
        use: shop ? 'shop' : 'home',
      })
    )
      return
    const sine = Math.sin(angle)
    const cosine = Math.cos(angle)
    function part(form: Form, point: Vector, dimensions: Vector, color: string, tilt = 0) {
      const [px, y, pz] = point
      place(
        form,
        [x + px * cosine + pz * sine, y, z + pz * cosine - px * sine],
        dimensions,
        color,
        [0, angle, tilt],
      )
    }
    const front = depth / 2 + 0.035
    const rise = width * 0.35
    const pitch = Math.atan2(rise, width / 2)
    const slope = Math.hypot(rise, width / 2)

    part('block', [0, height / 2, 0], [width, height, depth], wall)
    part('block', [0, 0.2, 0], [width + 0.12, 0.4, depth + 0.1], limestone)
    part('gable', [0, height - 0.025, 0], [width, rise, depth], wall)
    for (const side of [-1, 1]) {
      part(
        'block',
        [(side * width) / 4, height + rise / 2 + 0.11, 0],
        [slope + 0.4, 0.21, depth + 0.5],
        roof,
        -side * pitch,
      )
      part('block', [side * (width / 2 - 0.1), height / 2, front], [0.21, height, 0.1], timber)
      part(
        'block',
        [side * width * 0.27, height * 0.76, front],
        [0.12, height * 0.42, 0.09],
        timber,
      )
      part(
        'block',
        [side * width * 0.34, height * 0.71, front + 0.015],
        [0.12, height * 0.44, 0.11],
        timber,
        -side * 0.49,
      )
    }
    for (const y of [height * 0.49, height * 0.94]) {
      part('block', [0, y, front], [width, 0.19, 0.13], timber)
    }
    for (const side of [-1, 1]) {
      const wx = side * width * 0.19
      const wy = height * 0.76
      part('block', [wx, wy, front + 0.08], [width * 0.23, height * 0.22, 0.13], timber)
      part('block', [wx, wy, front + 0.16], [width * 0.16, height * 0.16, 0.055], '#839c9d')
      part('block', [wx, wy, front + 0.195], [0.065, height * 0.17, 0.055], timber)
      part('block', [wx, wy, front + 0.195], [width * 0.16, 0.07, 0.055], timber)
    }
    part('block', [0, 1.06, front + 0.025], [0.97, 2.12, 0.13], '#493d3a')
    if (shop) {
      const span = width * 0.75
      const awning = tone % 2 ? '#a15044' : '#596b55'
      for (let i = 0; i < 7; i += 1) {
        const column = (i - 3) * (span / 7)
        place(
          'block',
          [
            x + column * cosine + (front + 0.57) * sine,
            2.38,
            z + (front + 0.57) * cosine - column * sine,
          ],
          [span / 7 + 0.012, 0.075, 1.18],
          i % 2 ? awning : '#e5c7a2',
          [0.19, angle, 0],
        )
      }
      for (const side of [-1, 1]) {
        part(
          'block',
          [side * width * 0.27, 1.46, front + 0.11],
          [width * 0.26, 0.94, 0.08],
          '#6b827e',
        )
      }
    }
    if (tone % 3 === 0) {
      part(
        'block',
        [width * 0.2, height + rise * 0.76, -depth * 0.22],
        [0.51, 1.13, 0.58],
        '#ae8674',
      )
    }
  }

  // The axis from the prairie and the separate public square and arena use local staging.
  if (!onTerrain) place('block', [0, -0.55, 0], [62, 1.1, 54], '#819854')
  place('block', [0, -0.027, 9.5], [7, 0.052, 35], '#a89f7b')
  place('block', [-13.4, -0.021, -5.3], [21, 0.04, 15], '#aba08a')
  stoneField(0, 8, 6, 32)
  stoneField(-13.4, -5.3, 19, 16)

  for (const [x, z, w, d, h, tone, yaw, shop] of [
    [-6.4, 16.2, 5.2, 5.8, 4.7, 2, turn, true],
    [6.8, 17.5, 5, 6, 4.8, 1, -turn, true],
    [-6.8, 10.1, 5.2, 6.7, 5.25, 4, turn, true],
    [6.7, 11.6, 5.15, 5.7, 5.5, 3, -turn, true],
    [-6.6, 4, 5.15, 6.2, 5.15, 1, turn, false],
    [6.9, 5.25, 5.6, 6.2, 5.75, 0, -turn, true],
    [-15.5, 5.4, 6.3, 5.2, 4.8, 3, 0, false],
    [-22.3, 5.7, 5.8, 5.5, 5.3, 0, 0, false],
    [-23.8, -5.3, 5.5, 5.5, 5.7, 2, turn, false],
    [6.3, -8.7, 4.8, 5.8, 6.1, 2, 0, false],
    [13.2, 10.8, 5.7, 5.45, 5.6, 0, 0, false],
    [19.25, 10.3, 5.3, 5, 4.65, 1, 0, true],
    [24.7, 10.8, 4.8, 5.25, 4.4, 3, 0, false],
    [9.5, 18.5, 4.6, 4.1, 3.8, 2, 0, false],
    [15.2, 18.25, 5.4, 4.7, 4.2, 4, 0, false],
    [-16.7, 13.7, 5.5, 4.8, 4.15, 0, 0, false],
    [-22.55, 13.6, 5, 4.65, 4.25, 2, 0, false],
    [-10.8, -18.1, 5.3, 5.1, 6.4, 2, 0, false],
    [-17.2, -18.3, 6.15, 5.5, 5.85, 0, 0, false],
    [-23.7, -16.9, 5.65, 5.8, 4.8, 1, 0, false],
    [11.2, -20.3, 5.2, 4.7, 5.75, 4, 0, false],
    [18.1, -19.9, 6.2, 4.8, 4.4, 2, 0, false],
  ] as const) {
    house(x, z, w, d, h, tone, yaw, shop)
  }

  // Large pale volume and stepped tower above the eastern roofs.
  if (towerOnly) for (const form of Object.keys(pieces) as Form[]) pieces[form].length = 0
  if (onTerrain && !towerOnly) {
    storeAtlasHouse(model, {
      at: [6.4, -15.7],
      size: [8.6, 8, 9.3],
      wall: '#dbbf9c',
      roof: '#8f5648',
      floors: 2,
      shell: 'hip',
      use: 'hall',
      name: 'Halle haute',
    })
  } else {
    place('block', [6.4, 2.6, -15.7], [8.6, 5.2, 9.3], '#dbbf9c')
    place('gable', [6.4, 5.16, -15.7], [9, 2.55, 9.75], '#8f5648')
    for (const [width, height, y] of [
      [4.5, 5.4, 2.7],
      [3.8, 3.2, 7],
      [2.95, 2.15, 9.65],
    ]) {
      place('block', [8.4, y, -16], [width, height, width], '#e1c49f')
      place(
        'block',
        [8.4, y + height / 2 - 0.03, -16],
        [width + 0.24, 0.19, width + 0.24],
        '#ad9379',
      )
    }
    place('taper', [8.4, 12.26, -16], [3.37, 3.22, 3.37], '#784b43', [0, Math.PI / 4, 0])
  }
  if (towerOnly) return finish()
  for (const [x, z, y, w] of [
    [-13, -17.7, 7.5, 2.5],
    [-25, -19.3, 6.6, 2.21],
    [13.6, -19.6, 8.2, 2.4],
  ]) {
    if (
      onTerrain &&
      storeAtlasHouse(model, {
        at: [x, z],
        size: [w, y, w],
        wall: '#d6b694',
        roof: '#9b5b4b',
        floors: 2,
        shell: 'hip',
        use: 'hall',
        name: 'Tourelle de guet',
        key: 'guet-' + x,
      })
    )
      continue
    place('block', [x, y / 2, z], [w, y, w], '#d6b694')
    place('taper', [x, y + 1.37, z], [w * 1.16, 2.76, w * 1.16], '#9b5b4b', [0, Math.PI / 4, 0])
  }

  // Yellow façade with two recessed green-trimmed arcades at the end of the street.
  const arcadeZ = -1.65
  if (onTerrain) {
    storeAtlasHouse(model, {
      at: [0, arcadeZ - 1.65],
      size: [9.05, 5.2, 4.3],
      wall: '#d5b76d',
      roof: '#996557',
      floors: 2,
      use: 'hall',
      name: 'Halle aux arcades',
    })
  } else {
    place('block', [0, 3.68, arcadeZ - 1.9], [9.05, 3.17, 4], '#d5b76d')
    place('gable', [0, 5.23, arcadeZ - 1.9], [9.5, 2.05, 4.5], '#996557')
    place('block', [0, 1.04, arcadeZ - 1.04], [9, 2.1, 1.9], '#6e5748')
    for (const [x, w] of [
      [-3.68, 1.6],
      [0, 1.75],
      [3.68, 1.6],
    ]) {
      place('block', [x, 1.09, arcadeZ], [w, 2.18, 0.55], '#d5b76d')
    }
    for (const center of [-1.87, 1.87]) {
      for (const side of [-1, 1]) {
        place('block', [center + side * 0.94, 0.71, arcadeZ + 0.29], [0.18, 1.42, 0.14], '#7a9462')
      }
      for (let i = 0; i <= 10; i += 1) {
        const angle = (i / 10) * Math.PI
        place(
          'block',
          [center + 0.94 * Math.cos(angle), 1.42 + 0.76 * Math.sin(angle), arcadeZ + 0.29],
          [0.29, 0.15, 0.16],
          '#7a9462',
          [0, 0, angle + turn],
        )
      }
    }
    for (const x of [-3.35, -1.15, 1.15, 3.35]) {
      place('block', [x, 3.43, arcadeZ + 0.15], [1.2, 1.05, 0.16], '#74845f')
      place('block', [x, 3.43, arcadeZ + 0.24], [0.88, 0.73, 0.1], '#8aa0a2')
    }
  }

  // Banded flags above the street and notices across the ground floor.
  const signZ = 15.65
  place('block', [0, 4.46, signZ], [7.85, 0.88, 0.055], '#dec69b')
  for (const y of [4.08, 4.83]) {
    place('block', [0, y, signZ + 0.036], [7.82, 0.055, 0.025], '#a26450')
  }
  for (const x of [-4.03, 4.03]) {
    place('block', [x, 4.865, signZ], [0.69, 0.035, 0.035], timber)
  }
  Array.from('ANTOKIBA').forEach((letter, column) => {
    letters[letter].forEach((row, line) => {
      Array.from(row).forEach((bit, pixel) => {
        if (bit === '1') {
          place(
            'block',
            [(column * 6 + pixel - 23) * 0.099, 4.74 - line * 0.082, signZ + 0.043],
            [0.095, 0.08, 0.017],
            timber,
          )
        }
      })
    })
  })
  place('block', [3.93, 1.54, 4.57], [0.24, 1.58, 4.15], '#765353')
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      const x = 3.79
      const y = 1.04 + row * 0.46
      const z = 2.92 + col * 0.66
      place('block', [x, y, z], [0.035, 0.31, 0.49], row % 2 ? '#d9c7a5' : '#eee0c0')
      place('block', [x - 0.024, y + 0.065, z], [0.02, 0.028, 0.33], '#a18d79')
    }
  }

  // Public steps and the separately framed green-ground contest.
  for (let step = 0; step < 9; step += 1) {
    place(
      'block',
      [-12.8, ((step + 1) * 0.28) / 2, -9.1 - step * 0.42],
      [13.6, (step + 1) * 0.28, 0.43],
      street[step % street.length],
    )
  }
  place('block', [-12.8, 1.26, -13.7], [13.6, 2.52, 2.25], limestone)
  place('block', [21, 0.012, -5], [14.2, 0.04, 13.8], '#95a86a')
  for (let step = 0; step < 5; step += 1) {
    const y = step * 0.37 + 0.19
    const width = 15.4 + step * 1.09
    const length = 13.7 + step * 1.09
    place('block', [21, y / 2, -5 - length / 2], [width, y, 0.59], limestone)
    for (const side of [-1, 1]) {
      place('block', [21 + (side * width) / 2, y / 2, -5], [0.59, y, length], street[2])
    }
  }
  place('block', [21, 0.28, -5.7], [4.86, 0.56, 2.72], '#ddd4bd')
  place('block', [21, 1.86, -9.95], [3.12, 1.7, 0.19], '#544a48')
  for (const x of [19.74, 22.26]) {
    place('block', [x, 0.69, -9.96], [0.13, 1.38, 0.13], timber)
  }

  for (const [x, z, size, color] of [
    [-3.9, 20.05, 4.05, 0],
    [4.2, 22, 3.2, 1],
    [-26.1, 17.5, 3.7, 2],
    [-22.4, 21.7, 3.4, 1],
    [23, 16.1, 3.7, 1],
    [25.9, 19.9, 2.9, 2],
    [-20.3, -10.6, 3.85, 0],
    [-27.2, -14.1, 4.3, 2],
    [-20.5, -23.6, 4.05, 3],
    [16, -22.75, 4.35, 3],
    [21.7, -23.25, 3.8, 0],
    [26.8, -20.35, 4.1, 1],
  ]) {
    tree(x, z, size, color)
  }
  place('hill', [-21, 0, -23.4], [19, 5.85, 6.8], '#6a854e')
  place('hill', [0, 0, -23.25], [29, 6.5, 7.2], '#779459')
  place('hill', [21, 0, -23.45], [19.5, 5.05, 7.1], '#648252')

  return finish()

  function finish() {
    const geometries = {
      block: new THREE.BoxGeometry(1, 1, 1),
      gable: gable(),
      crown: new THREE.IcosahedronGeometry(0.5, 1),
      taper: new THREE.CylinderGeometry(0.035, 0.5, 1, 4),
      hill: new THREE.SphereGeometry(0.5, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    }
    const material = new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true })
    const matrix = new THREE.Matrix4()
    const position = new THREE.Vector3()
    const scale = new THREE.Vector3()
    const rotation = new THREE.Quaternion()
    const euler = new THREE.Euler()
    const color = new THREE.Color()

    for (const form of Object.keys(geometries) as Form[]) {
      const mesh = new THREE.InstancedMesh(geometries[form], material, pieces[form].length)
      pieces[form].forEach((piece, index) => {
        position.set(...piece.position)
        scale.set(...piece.scale)
        rotation.setFromEuler(euler.set(...piece.rotation))
        mesh.setMatrixAt(index, matrix.compose(position, rotation, scale))
        mesh.setColorAt(index, color.set(piece.color))
      })
      mesh.computeBoundingBox()
      mesh.computeBoundingSphere()
      mesh.castShadow = true
      mesh.receiveShadow = true
      model.add(mesh)
    }

    return model
  }
}
