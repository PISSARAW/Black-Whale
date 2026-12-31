import * as THREE from 'three'
import { atlasKit } from '../atlasKit'

type Point = readonly [number, number]
type Vector = readonly [number, number, number]

export function build(): THREE.Group {
  const { root, mesh, box, tube, ovoid } = atlasKit()
  root.name = 'Phare fortifié de Razor'

  const water = '#365773'
  const cliff = '#657580'
  const shore = '#8b9090'
  const masonry = '#99aab3'
  const frame = '#5c6e7c'
  const edge = '#cbcec5'
  const opening = '#445766'
  const glow = '#fbe3ab'
  const ground = 2.65
  const coast: Point[] = [
    [-11.5, 6.4],
    [-9.6, 8.7],
    [-6.4, 9.9],
    [-3.6, 9.45],
    [-0.5, 10.1],
    [2.4, 8.6],
    [4.1, 8.85],
    [6.8, 7.25],
    [7, 5.65],
    [8.6, 4.1],
    [8.1, 0.8],
    [8.9, -1.6],
    [7.6, -4.5],
    [6, -7.6],
    [2, -8.7],
    [-2.4, -8.45],
    [-6.2, -9.1],
    [-10.2, -7.5],
    [-12.4, -4.25],
    [-12.7, 1.2],
  ]

  function surface(points: Point[]) {
    const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)))
    shape.closePath()
    return shape
  }

  box(water, [32, 0.38, 22], [2, -0.22, 0])
  mesh(
    'cliff-core',
    () =>
      new THREE.ExtrudeGeometry(surface(coast), { depth: ground, bevelEnabled: false }).rotateX(
        -Math.PI / 2,
      ),
    { color: cliff, at: [0, -0.03, 0] },
  )
  mesh('cliff-top', () => new THREE.ShapeGeometry(surface(coast)).rotateX(-Math.PI / 2), {
    color: shore,
    at: [0, ground + 0.004, 0],
  })
  const shoreStart = root.children.length
  for (let index = 0; index < coast.length; index += 1) {
    const [x, z] = coast[index]
    const shade = ['#566672', cliff, '#7b8388'][index % 3]
    const fissure = ovoid(shade, [0.61, 1.13, 0.7], { at: [x, 1.28, z], angular: true })
    fissure.rotation.y = index * 0.8
    ovoid('#a5a4a0', [0.28, 0.12, 0.22], { at: [x * 0.91, ground + 0.06, z * 0.93], angular: true })
  }

  const track: Point[] = [
    [-10.6, 7.8],
    [-8.7, 7.5],
    [-7.3, 6.9],
    [-6.15, 5.9],
    [-6.3, 4.65],
    [-7.8, 3.65],
    [-7.85, 2.35],
  ]
  for (let index = 1; index < track.length; index += 1) {
    const [x, z] = track[index - 1]
    const [endX, endZ] = track[index]
    const segment = box(
      '#b3aea2',
      [1.32, 0.018, Math.hypot(endX - x, endZ - z) + 0.25],
      [(x + endX) / 2, ground + 0.015, (z + endZ) / 2],
    )
    segment.rotation.y = Math.atan2(endX - x, endZ - z)
  }

  const shoreline = new THREE.Group()
  shoreline.name = 'Rochers et chemin du phare'

  shoreline.add(...root.children.slice(shoreStart))
  root.add(shoreline)
  const fortificationStart = root.children.length
  function addFortifications() {
    // Extérieur d’après les panoramas des chapitres 156 et 169.
    box(frame, [13.7, 0.42, 5], [-0.8, ground + 0.22, 0.85])
    box(masonry, [13.3, 2.8, 4.6], [-0.8, ground + 1.64, 0.85])
    box(edge, [14.2, 0.27, 5.23], [-0.8, ground + 3.12, 0.85])
    for (let index = 0; index < 8; index += 1) {
      const x = -6.7 + index * 1.66
      box(frame, [0.14, 2.53, 0.18], [x, ground + 1.68, 3.17])
      box(shadeFor(index), [1.34, 1.77, 0.05], [x + 0.78, ground + 1.79, 3.17])
    }
    box('#6e8799', [4.8, 7.35, 4.68], [-3.8, ground + 3.7, -3.2])
    box(edge, [5.06, 0.2, 4.93], [-3.8, ground + 7.46, -3.2])
    box(masonry, [2.9, 4.08, 3.5], [-7.15, ground + 2.08, -1.6])
    box(edge, [3, 0.17, 3.72], [-7.15, ground + 4.18, -1.6])
    for (const x of [-5.45, -4.55, -3.65, -2.75, -1.85]) {
      box(edge, [0.08, 5.8, 0.1], [x, ground + 4.44, -0.82])
      box(opening, [0.2, 0.65, 0.045], [x + 0.3, ground + 5.02, -0.81])
    }
    for (let step = 0; step < 11; step += 1) {
      const height = 0.15 + step * 0.13
      box(
        step % 2 ? masonry : edge,
        [1.49, height, 0.36],
        [-8, ground + height / 2, 2.04 - step * 0.25],
      )
    }
    box(opening, [1.06, 1.58, 0.055], [-8, ground + 2.36, -0.337])
  }
  addFortifications()

  const fortifications = new THREE.Group()
  fortifications.name = 'Façade et ouvrages fortifiés de Razor'
  fortifications.add(...root.children.slice(fortificationStart))
  root.add(fortifications)

  const beaconStart = root.children.length
  const towerX = 1.4
  const towerZ = -2.32
  tube({
    color: frame,
    top: 0.91,
    bottom: 1.06,
    height: 0.52,
    at: [towerX, ground + 3.29, towerZ],
    sides: 24,
  })
  tube({
    color: masonry,
    top: 0.65,
    bottom: 0.89,
    height: 8.8,
    at: [towerX, ground + 7.9, towerZ],
    sides: 24,
  })
  for (const [level, x] of [
    [5.5, 1.32],
    [7.5, 1.54],
    [9.6, 1.36],
    [11.1, 1.54],
  ]) {
    box(opening, [0.14, 0.63, 0.13], [x, ground + level, towerZ + 0.7])
  }
  tube({
    color: edge,
    top: 0.92,
    bottom: 0.83,
    height: 0.28,
    at: [towerX, ground + 12.35, towerZ],
    sides: 24,
  })
  const light = tube({
    color: glow,
    top: 0.63,
    bottom: 0.63,
    height: 1.05,
    at: [towerX, ground + 12.98, towerZ],
    sides: 24,
  })
  light.material = new THREE.MeshStandardMaterial({
    color: glow,
    emissive: '#e8a05b',
    emissiveIntensity: 0.75,
  })
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2
    tube({
      color: frame,
      top: 0.045,
      bottom: 0.045,
      height: 1.05,
      at: [towerX + Math.cos(angle) * 0.69, ground + 12.97, towerZ + Math.sin(angle) * 0.69],
      sides: 6,
    })
  }
  tube({
    color: frame,
    top: 0.14,
    bottom: 0.92,
    height: 0.6,
    at: [towerX, ground + 13.77, towerZ],
    sides: 24,
  })
  const lantern = new THREE.Group()
  lantern.name = 'Tour et lanterne de Razor'
  lantern.add(...root.children.slice(beaconStart))
  root.add(lantern)
  const towersStart = root.children.length
  for (const [x, z, radius, height] of [
    [-0.8, -2.4, 0.78, 4.2],
    [4.54, -2.98, 0.93, 5.05],
    [5.82, -4.47, 0.57, 3.5],
  ]) {
    tube({
      color: masonry,
      top: radius,
      bottom: radius,
      height,
      at: [x, ground + height / 2, z],
      sides: 14,
    })
    ovoid(frame, [radius + 0.06, radius * 0.48, radius + 0.06], { at: [x, ground + height, z] })
    box(opening, [0.16, 0.62, 0.11], [x, ground + height - 0.61, z + radius])
  }

  const towers = new THREE.Group()
  towers.name = 'Tourelles latérales de Razor'
  towers.add(...root.children.slice(towersStart))
  root.add(towers)

  const seaLightStart = root.children.length
  const beaconOrigin = new THREE.Vector3(towerX, ground + 12.99, towerZ)
  const beaconEnd = new THREE.Vector3(15.1, 0.022, 5.42)
  const beamVector = beaconOrigin.clone().sub(beaconEnd)
  const beamMaterial = new THREE.MeshBasicMaterial({
    color: '#ffebbd',
    opacity: 0.21,
    transparent: true,
    depthWrite: false,
  })
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.45, beamVector.length(), 12),
    beamMaterial,
  )
  beam.position.copy(beaconOrigin).lerp(beaconEnd, 0.5)
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), beamVector.normalize())
  root.add(beam)
  const glint: THREE.Mesh = tube({
    color: '#f6d79e',
    top: 0.42,
    bottom: 0.42,
    height: 0.012,
    at: [beaconEnd.x, 0.023, beaconEnd.z],
    sides: 24,
  })
  glint.material = new THREE.MeshBasicMaterial({
    color: '#ffe4ae',
    transparent: true,
    opacity: 0.72,
  })
  for (let index = 0; index < 7; index += 1) {
    const x = 10 + (index % 4) * 1.74
    const z = -7.2 + index * 2.07
    box(index % 2 ? '#749496' : '#567d91', [1.85, 0.012, 0.065], [x, -0.017, z])
  }

  const seaLight = new THREE.Group()
  seaLight.name = 'Faisceau, reflet et clapot de Razor'
  seaLight.add(...root.children.slice(seaLightStart))
  root.add(seaLight)
  // Salle présentée sur un socle distinct comme un relevé de détail indépendant.
  const inset = -21.2
  function at([x, y, z]: Vector): Vector {
    return [x + inset, y, z]
  }
  const gymStart = root.children.length
  box(frame, [11.6, 0.58, 9.2], at([0, 0.28, 1.2]))

  function buildGymHall() {
    for (let index = 0; index < 21; index += 1) {
      box(
        ['#bf9357', '#b18555', '#c19c65'][index % 3],
        [0.52, 0.1, 8.6],
        at([-5.23 + index * 0.519, 0.6, 1.2]),
      )
    }
    box('#7f5038', [11.08, 1.21, 0.24], at([0, 1.24, -3.06]))
    box('#a88866', [11.08, 2.25, 0.24], at([0, 2.96, -3.06]))
    for (const x of [-5.35, -3.57, -1.76, 0, 1.76, 3.57, 5.35]) {
      box('#714b37', [0.13, 3.35, 0.13], at([x, 2.3, -2.92]))
    }
    for (const x of [-4.47, -2.67, 2.67, 4.47]) {
      box('#d7ba88', [1.29, 0.68, 0.08], at([x, 3.42, -2.92]))
      for (let index = 0; index < 4; index += 1) {
        box('#795e48', [1.04, 0.045, 0.095], at([x, 3.23 + index * 0.13, -2.87]))
      }
    }
    for (const x of [-0.51, 0.51]) {
      box('#7e3c36', [0.98, 1.8, 0.13], at([x, 1.55, -2.91]))
      box('#68413a', [0.73, 0.58, 0.06], at([x, 1.97, -2.82]))
    }
    box('#d2b579', [0.8, 0.57, 0.1], at([0, 3.46, -2.89]))
  }
  buildGymHall()
  const hall = new THREE.Group()
  hall.name = 'Plancher, portes et panneau du gymnase'
  hall.add(...root.children.slice(gymStart))
  root.add(hall)
  const ringStart = root.children.length
  box('#a66a48', [6.02, 0.43, 5.04], at([0, 0.88, 1.6]))
  box('#b99159', [5.93, 0.06, 4.96], at([0, 1.12, 1.6]))

  function furnishGymRing() {
    for (const [index, radius] of [0.74, 0.58, 0.44, 0.3, 0.16].entries()) {
      tube({
        color: index % 2 ? '#bd9659' : '#643d36',
        top: radius,
        bottom: radius,
        height: 0.009,
        at: at([0, 1.156 + index * 0.008, 1.6]),
        sides: 32,
      })
    }
    for (const x of [-2.78, 2.78]) {
      for (const z of [-0.67, 3.87]) {
        box('#815b45', [0.17, 1.25, 0.17], at([x, 1.72, z]))
      }
      for (const y of [1.57, 1.84, 2.11]) {
        box('#e3d3ab', [0.036, 0.04, 4.54], at([x, y, 1.6]))
      }
    }
    for (const z of [-0.67, 3.87]) {
      for (const y of [1.57, 1.84, 2.11]) {
        box('#e3d3ab', [5.56, 0.04, 0.036], at([0, y, z]))
      }
    }
  }
  furnishGymRing()

  const ring = new THREE.Group()
  ring.name = 'Ring de balle au prisonnier'
  ring.add(...root.children.slice(ringStart))
  root.add(ring)
  return root
}

function shadeFor(index: number) {
  return index % 3 ? '#a9b5b8' : '#899da7'
}
