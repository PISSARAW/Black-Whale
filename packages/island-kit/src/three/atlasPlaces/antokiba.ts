import { storeAtlasHouse } from '../atlasHouseRegistry'
import { addAntokibaHouse } from '../antokibaHouse'
import { makeAntokibaMesh } from '../antokibaMesh'
import * as THREE from 'three'

const timber = '#65433d'
const limestone = '#c9b8a0'
const street = ['#d3c7b1', '#c4b8a2', '#b9b09b', '#d9cdb7', '#cbc0aa']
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

export function build(towerOnly = false, onTerrain = false): THREE.Group {
  const { model, place, clear, finish } = makeAntokibaMesh()
  const houseContext = { model, place, onTerrain, towerOnly }

  function stoneField({
    cx,
    cz,
    cols,
    rows,
  }: {
    cx: number
    cz: number
    cols: number
    rows: number
  }) {
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const x = cx + (col - (cols - 1) / 2) * 1.07 + (row % 2 ? 0.18 : -0.18)
        const z = cz + (row - (rows - 1) / 2) * 0.83
        const joint = ((row * 13 + col * 7) % 5) * 0.019
        place({
          form: 'block',
          position: [x, 0.031, z],
          scale: [1.035 - joint, 0.06, 0.798 - joint],
          color: street[(row * 3 + col * 7) % street.length],
          rotation: [0, (((col * 5 + row * 3) % 7) - 3) * 0.008, 0],
        })
      }
    }
  }

  function tree({ x, z, size, shade }: { x: number; z: number; size: number; shade: number }) {
    place({
      form: 'taper',
      position: [x, size * 0.33, z],
      scale: [size * 0.16, size * 0.66, size * 0.16],
      color: '#705641',
    })
    for (const [dx, dy, dz, diameter] of [
      [0, 0.95, 0, 0.79],
      [-0.29, 0.73, 0.05, 0.64],
      [0.29, 0.77, -0.1, 0.63],
      [0.09, 0.79, 0.26, 0.65],
    ]) {
      place({
        form: 'crown',
        position: [x + dx * size, dy * size, z + dz * size],
        scale: [diameter * size, diameter * size * 0.94, diameter * size],
        color: leaves[shade],
      })
    }
  }

  // The axis from the prairie and the separate public square and arena use local staging.
  if (!onTerrain)
    place({ form: 'block', position: [0, -0.55, 0], scale: [62, 1.1, 54], color: '#819854' })
  place({ form: 'block', position: [0, -0.027, 9.5], scale: [7, 0.052, 35], color: '#a89f7b' })
  place({ form: 'block', position: [-13.4, -0.021, -5.3], scale: [21, 0.04, 15], color: '#aba08a' })
  stoneField({ cx: 0, cz: 8, cols: 6, rows: 32 })
  stoneField({ cx: -13.4, cz: -5.3, cols: 19, rows: 16 })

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
    addAntokibaHouse(houseContext, { x, z, width: w, depth: d, height: h, tone, angle: yaw, shop })
  }

  // Large pale volume and stepped tower above the eastern roofs.
  if (towerOnly) clear()
  function addTowerSurroundings() {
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
      place({
        form: 'block',
        position: [6.4, 2.6, -15.7],
        scale: [8.6, 5.2, 9.3],
        color: '#dbbf9c',
      })
      place({
        form: 'gable',
        position: [6.4, 5.16, -15.7],
        scale: [9, 2.55, 9.75],
        color: '#8f5648',
      })
      for (const [width, height, y] of [
        [4.5, 5.4, 2.7],
        [3.8, 3.2, 7],
        [2.95, 2.15, 9.65],
      ]) {
        place({
          form: 'block',
          position: [8.4, y, -16],
          scale: [width, height, width],
          color: '#e1c49f',
        })
        place({
          form: 'block',
          position: [8.4, y + height / 2 - 0.03, -16],
          scale: [width + 0.24, 0.19, width + 0.24],
          color: '#ad9379',
        })
      }
      place({
        form: 'taper',
        position: [8.4, 12.26, -16],
        scale: [3.37, 3.22, 3.37],
        color: '#784b43',
        rotation: [0, Math.PI / 4, 0],
      })
    }
  }
  addTowerSurroundings()

  if (towerOnly) return finish()

  function addEasternArcade() {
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
      place({ form: 'block', position: [x, y / 2, z], scale: [w, y, w], color: '#d6b694' })
      place({
        form: 'taper',
        position: [x, y + 1.37, z],
        scale: [w * 1.16, 2.76, w * 1.16],
        color: '#9b5b4b',
        rotation: [0, Math.PI / 4, 0],
      })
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
      place({
        form: 'block',
        position: [0, 3.68, arcadeZ - 1.9],
        scale: [9.05, 3.17, 4],
        color: '#d5b76d',
      })
      place({
        form: 'gable',
        position: [0, 5.23, arcadeZ - 1.9],
        scale: [9.5, 2.05, 4.5],
        color: '#996557',
      })
      place({
        form: 'block',
        position: [0, 1.04, arcadeZ - 1.04],
        scale: [9, 2.1, 1.9],
        color: '#6e5748',
      })
      for (const [x, w] of [
        [-3.68, 1.6],
        [0, 1.75],
        [3.68, 1.6],
      ]) {
        place({
          form: 'block',
          position: [x, 1.09, arcadeZ],
          scale: [w, 2.18, 0.55],
          color: '#d5b76d',
        })
      }
      for (const center of [-1.87, 1.87]) {
        for (const side of [-1, 1]) {
          place({
            form: 'block',
            position: [center + side * 0.94, 0.71, arcadeZ + 0.29],
            scale: [0.18, 1.42, 0.14],
            color: '#7a9462',
          })
        }
        for (let i = 0; i <= 10; i += 1) {
          const angle = (i / 10) * Math.PI
          place({
            form: 'block',
            position: [
              center + 0.94 * Math.cos(angle),
              1.42 + 0.76 * Math.sin(angle),
              arcadeZ + 0.29,
            ],
            scale: [0.29, 0.15, 0.16],
            color: '#7a9462',
            rotation: [0, 0, angle + turn],
          })
        }
      }
      for (const x of [-3.35, -1.15, 1.15, 3.35]) {
        place({
          form: 'block',
          position: [x, 3.43, arcadeZ + 0.15],
          scale: [1.2, 1.05, 0.16],
          color: '#74845f',
        })
        place({
          form: 'block',
          position: [x, 3.43, arcadeZ + 0.24],
          scale: [0.88, 0.73, 0.1],
          color: '#8aa0a2',
        })
      }
    }
  }
  addEasternArcade()

  // Banded flags above the street and notices across the ground floor.
  const signZ = 15.65

  function furnishPublicSquare() {
    place({
      form: 'block',
      position: [0, 4.46, signZ],
      scale: [7.85, 0.88, 0.055],
      color: '#dec69b',
    })
    for (const y of [4.08, 4.83]) {
      place({
        form: 'block',
        position: [0, y, signZ + 0.036],
        scale: [7.82, 0.055, 0.025],
        color: '#a26450',
      })
    }
    for (const x of [-4.03, 4.03]) {
      place({
        form: 'block',
        position: [x, 4.865, signZ],
        scale: [0.69, 0.035, 0.035],
        color: timber,
      })
    }
    Array.from('ANTOKIBA').forEach((letter, column) => {
      letters[letter].forEach((row, line) => {
        Array.from(row).forEach((bit, pixel) => {
          if (bit === '1') {
            place({
              form: 'block',
              position: [(column * 6 + pixel - 23) * 0.099, 4.74 - line * 0.082, signZ + 0.043],
              scale: [0.095, 0.08, 0.017],
              color: timber,
            })
          }
        })
      })
    })
    place({
      form: 'block',
      position: [3.93, 1.54, 4.57],
      scale: [0.24, 1.58, 4.15],
      color: '#765353',
    })
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 6; col += 1) {
        const x = 3.79
        const y = 1.04 + row * 0.46
        const z = 2.92 + col * 0.66
        place({
          form: 'block',
          position: [x, y, z],
          scale: [0.035, 0.31, 0.49],
          color: row % 2 ? '#d9c7a5' : '#eee0c0',
        })
        place({
          form: 'block',
          position: [x - 0.024, y + 0.065, z],
          scale: [0.02, 0.028, 0.33],
          color: '#a18d79',
        })
      }
    }

    // Public steps and the separately framed green-ground contest.
    for (let step = 0; step < 9; step += 1) {
      place({
        form: 'block',
        position: [-12.8, ((step + 1) * 0.28) / 2, -9.1 - step * 0.42],
        scale: [13.6, (step + 1) * 0.28, 0.43],
        color: street[step % street.length],
      })
    }
    place({
      form: 'block',
      position: [-12.8, 1.26, -13.7],
      scale: [13.6, 2.52, 2.25],
      color: limestone,
    })
    place({ form: 'block', position: [21, 0.012, -5], scale: [14.2, 0.04, 13.8], color: '#95a86a' })
    for (let step = 0; step < 5; step += 1) {
      const y = step * 0.37 + 0.19
      const width = 15.4 + step * 1.09
      const length = 13.7 + step * 1.09
      place({
        form: 'block',
        position: [21, y / 2, -5 - length / 2],
        scale: [width, y, 0.59],
        color: limestone,
      })
      for (const side of [-1, 1]) {
        place({
          form: 'block',
          position: [21 + (side * width) / 2, y / 2, -5],
          scale: [0.59, y, length],
          color: street[2],
        })
      }
    }
    place({
      form: 'block',
      position: [21, 0.28, -5.7],
      scale: [4.86, 0.56, 2.72],
      color: '#ddd4bd',
    })
    place({
      form: 'block',
      position: [21, 1.86, -9.95],
      scale: [3.12, 1.7, 0.19],
      color: '#544a48',
    })
    for (const x of [19.74, 22.26]) {
      place({ form: 'block', position: [x, 0.69, -9.96], scale: [0.13, 1.38, 0.13], color: timber })
    }
  }
  furnishPublicSquare()

  function addBorderTrees() {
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
      tree({ x, z, size, shade: color })
    }
  }
  addBorderTrees()
  place({ form: 'hill', position: [-21, 0, -23.4], scale: [19, 5.85, 6.8], color: '#6a854e' })
  place({ form: 'hill', position: [0, 0, -23.25], scale: [29, 6.5, 7.2], color: '#779459' })
  place({ form: 'hill', position: [21, 0, -23.45], scale: [19.5, 5.05, 7.1], color: '#648252' })

  return finish()
}
