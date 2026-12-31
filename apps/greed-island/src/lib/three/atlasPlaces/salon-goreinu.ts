import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

function illuminate(mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>) {
  mesh.material.emissive.copy(mesh.material.color)
  mesh.material.emissiveIntensity = 0.62
}

function waterfront() {
  const { root, box, tube, gable } = atlasKit()
  root.name = 'Front d’eau nocturne'

  const water = '#132a46'
  const stone = '#302e45'
  const roof = '#232339'
  const detail = '#4f455a'
  const amber = '#e28c43'
  const blue = '#55a0df'
  const rose = '#b95a76'
  const brass = '#927358'
  const reflectionColors = {
    [amber]: ['#a66a50', '#6b485a'],
    [blue]: ['#41678e', '#314a73'],
    [rose]: ['#885269', '#583a5d'],
  }

  box('#1b2435', [11.7, 0.32, 6.5], [0, -0.16, 0.05])
  box(water, [11.5, 0.07, 4.65], [0, 0.035, 0.88])
  box(stone, [11.5, 0.52, 1.83], [0, 0.26, -2.35])
  box(detail, [11.56, 0.11, 0.25], [0, 0.49, -1.42])
  box('#232238', [11.52, 0.09, 0.13], [0, 0.13, -1.43])

  const blocks = [
    { x: -4.65, width: 1.85, height: 1.33, tone: '#403645', lights: amber },
    { x: -3.08, width: 1.29, height: 1.74, tone: '#4b3b4a', lights: rose },
    { x: -1.72, width: 1.43, height: 2.22, tone: '#4d4253', lights: amber },
    { x: -0.31, width: 1.41, height: 2.59, tone: '#463949', lights: amber },
    { x: 1.24, width: 1.69, height: 1.94, tone: '#39354c', lights: blue },
    { x: 2.9, width: 1.64, height: 1.68, tone: '#4a3b4e', lights: amber },
    { x: 4.62, width: 1.81, height: 1.28, tone: '#383449', lights: amber },
  ] as const

  function addQuayBuilding(
    { x, width, height, tone, lights }: (typeof blocks)[number],
    index: number,
  ) {
    const base = 0.52
    const depth = 1.08
    const z = -2.14
    const facade = z + depth / 2
    box(tone, [width, height, depth], [x, base + height / 2, z])
    box(detail, [width + 0.05, 0.09, depth + 0.05], [x, base + height, z])
    if (index >= 1 && index <= 4) {
      gable(roof, [width, index === 3 ? 0.98 : 0.62, depth + 0.04], [x, base + height, z])
    } else {
      box(roof, [width + 0.07, 0.12, depth + 0.08], [x, base + height + 0.04, z])
    }

    const columns = width > 1.55 ? 4 : 3
    const floors = height > 2 ? 3 : 2
    for (let column = 0; column < columns; column += 1) {
      const bay = x + ((column + 0.5) / columns - 0.5) * (width - 0.12)
      for (let floor = 0; floor < floors; floor += 1) {
        const y = base + 0.34 + floor * 0.62
        box('#201f34', [0.24, 0.37, 0.045], [bay, y, facade])
        illuminate(box(floor === 0 ? lights : amber, [0.15, 0.27, 0.02], [bay, y, facade + 0.03]))
        box(stone, [0.03, 0.27, 0.026], [bay, y, facade + 0.04])
      }
      box(brass, [0.12, 0.065, 0.065], [bay, 0.35, -1.28])
    }

    function addWindowReflections() {
      // Les reflets restent fragmentés par les ondulations du premier plan.
      for (let strip = 0; strip < 4; strip += 1) {
        for (let ripple = 0; ripple < 8; ripple += 1) {
          const shift = Math.sin((strip + 1) * 2.8 + ripple * 1.9 + index) * 0.11
          const reflectionX = x + ((strip + 0.5) / 4 - 0.5) * width + shift
          const reflectionZ = -1.02 + ripple * 0.42 + Math.sin(index + strip) * 0.09
          const tint = reflectionColors[lights][ripple < 3 ? 0 : 1]
          box(tint, [0.15 + (ripple % 3) * 0.08, 0.008, 0.16], [reflectionX, 0.075, reflectionZ])
        }
      }
    }
    addWindowReflections()
  }
  blocks.forEach(addQuayBuilding)

  for (const [x, y, height] of [
    [-2.24, 2.62, 0.9],
    [-1.23, 2.62, 0.83],
    [0.22, 2.97, 0.74],
    [1.73, 2.29, 0.89],
  ]) {
    box(detail, [0.24, height * 0.5, 0.25], [x, y, -1.9])
    tube({
      color: roof,
      top: 0,
      bottom: 0.22,
      height,
      at: [x, y + height * 0.65, -1.9],
      sides: 4,
    }).rotation.y = Math.PI / 4
  }

  const towerX = 0.55
  const towerZ = -2.65
  box('#483f52', [1.16, 4.8, 1.13], [towerX, 2.92, towerZ])
  box(detail, [1.28, 0.11, 1.25], [towerX, 4.04, towerZ])
  box(detail, [1.35, 0.16, 1.32], [towerX, 5.34, towerZ])
  for (const edge of [-0.5, 0.5]) {
    box('#625264', [0.08, 2.12, 0.07], [towerX + edge, 4.13, -2.07])
  }

  const faceZ = -2.06
  tube({
    color: brass,
    top: 0.37,
    bottom: 0.37,
    height: 0.07,
    at: [towerX, 4.68, faceZ],
    sides: 24,
  }).rotation.x = Math.PI / 2
  const dial = tube({
    color: '#d0a56d',
    top: 0.31,
    bottom: 0.31,
    height: 0.04,
    at: [towerX, 4.68, faceZ + 0.045],
    sides: 24,
  })
  dial.rotation.x = Math.PI / 2
  illuminate(dial)
  for (let hour = 0; hour < 12; hour += 1) {
    const angle = (hour * Math.PI) / 6
    box(
      roof,
      [0.025, 0.049, 0.012],
      [towerX + Math.sin(angle) * 0.25, 4.68 + Math.cos(angle) * 0.25, faceZ + 0.07],
    ).rotation.z = -angle
  }
  box(roof, [0.034, 0.31, 0.017], [towerX - 0.043, 4.76, faceZ + 0.08]).rotation.z = 0.48
  box(roof, [0.19, 0.036, 0.017], [towerX + 0.077, 4.64, faceZ + 0.085]).rotation.z = -0.42

  box(stone, [0.81, 0.55, 0.79], [towerX, 5.68, towerZ])
  illuminate(box(blue, [0.51, 0.26, 0.033], [towerX, 5.68, -2.24]))
  illuminate(box(blue, [0.033, 0.26, 0.51], [towerX + 0.413, 5.68, towerZ]))
  box(roof, [0.94, 0.13, 0.92], [towerX, 5.99, towerZ])

  return root
}

function diningRoom() {
  const { root, box, tube } = atlasKit()
  root.name = 'Salle du recrutement, en coupe'

  const plinth = '#362733'
  const panel = '#452d40'
  const gold = '#997047'
  const cloth = '#c9b8ac'
  const china = '#e7d8c7'
  const pink = '#a7647b'
  const trim = '#c39792'

  box(plinth, [7.6, 0.32, 6], [0, -0.16, 0])
  box('#675064', [7.55, 0.09, 5.95], [0, 0.045, 0])
  const tileSize = 0.49
  for (let column = -7; column <= 7; column += 1) {
    box('#4f3d54', [0.022, 0.006, 5.94], [column * tileSize, 0.092, 0])
  }
  for (let row = -6; row <= 6; row += 1) {
    box('#4f3d54', [7.54, 0.006, 0.022], [0, 0.092, row * tileSize])
  }

  box(panel, [7.6, 2.92, 0.2], [0, 1.55, -2.91])
  box(panel, [0.2, 2.92, 4.06], [-3.7, 1.55, -0.8])
  for (const x of [-2.75, -0.92, 0.92, 2.75]) {
    box('#312641', [1.6, 1.72, 0.06], [x, 1.82, -2.79])
  }
  for (const z of [-2.05, -0.87, 0.32]) {
    box('#312641', [0.06, 1.72, 0.93], [-3.57, 1.82, z])
  }
  for (const y of [0.29, 0.87, 1.0, 2.66]) {
    box(gold, [7.48, 0.043, 0.055], [0, y, -2.74])
    box(gold, [0.055, 0.043, 3.99], [-3.55, y, -0.78])
  }
  for (const x of [-3.65, -1.84, 0, 1.84, 3.65]) {
    box(pink, [0.16, 2.92, 0.22], [x, 1.55, -2.75])
  }

  // La bande de plafond au fond laisse la table principale visible en plongée.
  box('#4b3438', [7.6, 0.18, 1.27], [0, 3.04, -2.35])
  box(gold, [7.6, 0.06, 0.11], [0, 2.98, -1.72])
  const lamp = '#f2be58'
  illuminate(box(lamp, [1.86, 0.08, 0.56], [0, 2.92, -2.33]))

  function addLampsAndRails() {
    for (const x of [-2.9, -1.77, 1.77, 2.9]) {
      illuminate(
        tube({
          color: lamp,
          top: 0.09,
          bottom: 0.09,
          height: 0.045,
          at: [x, 2.93, -2.27],
          sides: 12,
        }),
      )
    }

    // Les lisses basses délimitent le passage sans fermer la coupe.
    for (const z of [-0.69, 0.42, 1.53, 2.64]) {
      box(trim, [0.1, 0.8, 0.1], [-2.47, 0.49, z])
    }
    for (const y of [0.38, 0.64, 0.88]) {
      box(gold, [0.075, 0.065, 3.43], [-2.47, y, 0.97])
    }
  }
  addLampsAndRails()

  const chair = atlasKit()
  chair.box(pink, [0.57, 0.1, 0.55], [0, 0.57, 0])
  chair.box(trim, [0.62, 0.12, 0.6], [0, 0.48, 0])
  chair.box(trim, [0.64, 0.81, 0.12], [0, 1.02, 0.25])
  for (const side of [-1, 1]) {
    chair.box(pink, [0.53, 0.68, 0.025], [0, 1.02, 0.25 + 0.066 * side])
    for (const offset of [-0.21, 0.21]) {
      chair.box(panel, [0.07, 0.42, 0.07], [0.23 * side, 0.3, offset])
    }
  }

  function table(x: number, z: number, main = false) {
    const scale = main ? 1 : 0.64
    for (const dx of [-0.86, 0.86]) {
      for (const dz of [-0.58, 0.58]) {
        box(panel, [0.12, 0.84, 0.12], [x + dx * scale, 0.51, z + dz * scale])
      }
    }
    box(cloth, [2.28 * scale, 0.14, 1.7 * scale], [x, 0.94, z])
    box('#b49794', [2.19 * scale, 0.28, 1.61 * scale], [x, 0.77, z])
    if (main) {
      tube({
        color: '#93736d',
        top: 0.62,
        bottom: 0.62,
        height: 0.047,
        at: [x, 1.035, z],
        sides: 32,
      })
      tube({
        color: '#b3958a',
        top: 0.56,
        bottom: 0.56,
        height: 0.023,
        at: [x, 1.064, z],
        sides: 32,
      })
    }

    function setTablePlaces() {
      for (const side of [-1, 1]) {
        for (const offset of [-0.76, 0.76]) {
          const plateX = x + offset * scale
          const plateZ = z + side * 0.56 * scale
          tube({
            color: china,
            top: 0.16 * scale,
            bottom: 0.13 * scale,
            height: 0.036,
            at: [plateX, 1.026, plateZ],
            sides: 16,
          })
          tube({
            color: cloth,
            top: 0.12 * scale,
            bottom: 0.12 * scale,
            height: 0.009,
            at: [plateX, 1.046, plateZ],
            sides: 16,
          })
          tube({
            color: '#c9a9a0',
            top: 0.052,
            bottom: 0.041,
            height: 0.098,
            at: [plateX + 0.18 * scale, 1.058, plateZ - side * 0.16 * scale],
            sides: 12,
          })
          const seat = chair.root.clone()
          seat.position.set(plateX, 0, z + side * (main ? 1.22 : 0.79))
          seat.rotation.y = side === 1 ? 0 : Math.PI
          if (!main) seat.scale.set(0.82, 1, 0.82)
          root.add(seat)
        }
      }
    }
    setTablePlaces()
  }

  table(-1.32, -1.69)
  table(2.07, -1.72)
  table(0.25, 0.88, true)

  for (const [x, z, angle, cover] of [
    [-0.18, 0.55, -0.38, '#574b62'],
    [0.64, 1.2, 0.48, '#5e454b'],
  ] as const) {
    box(cover, [0.55, 0.035, 0.41], [x, 1.103, z]).rotation.y = angle
    box('#ded0b8', [0.51, 0.025, 0.37], [x, 1.13, z]).rotation.y = angle
    box(cover, [0.027, 0.013, 0.39], [x, 1.149, z]).rotation.y = angle
  }

  return root
}

export function build(): THREE.Group {
  const root = new THREE.Group()
  const quay = waterfront()
  const room = diningRoom()
  // Deux scènes issues du montage, présentées sur leurs propres socles.
  quay.position.set(-4.65, 0, -0.63)
  room.position.set(5.58, 0, 0.43)
  root.add(quay, room)
  return root
}
