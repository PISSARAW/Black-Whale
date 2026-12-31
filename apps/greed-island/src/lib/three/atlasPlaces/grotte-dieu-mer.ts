import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Point = readonly [number, number]
type Kit = ReturnType<typeof atlasKit>

const seaFront = 8.45
const targetX = 4.1
const ground = 3.35
const beacon = new THREE.Vector3(-3.45, 10.35, -0.82)
const impact = new THREE.Vector3(targetX, 0.045, 7.58)
const cyan = '#a1f5ff'
const stone = '#594747'
const sill = '#a08879'
const bricks = ['#805d54', '#956c5f', '#6c4e49', '#875f54']
const stairOpening: Point[] = [
  [-7.63, -2.32],
  [-7.63, -0.36],
  [-5.47, -0.36],
  [-5.47, -2.32],
]

function outline(points: readonly Point[]) {
  return new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)))
}

function withStairOpening(points: readonly Point[]) {
  const shape = outline(points)
  shape.holes.push(outline(stairOpening))
  return shape
}

function coastalShelf({ root, box, mesh, ovoid }: Kit) {
  box('#153342', [23, 2.64, 15.45], [0, -1.32, 0.725])
  box('#284e63', [23, 0.07, 15.45], [0, -0.035, 0.725]).name = 'Mer de Soufrabi'
  box('#33464e', [23, 0.11, 15.45], [0, -2.685, 0.725])

  const headland: Point[] = [
    [-11.5, -7],
    [6.8, -7],
    [5.7, -5.7],
    [3.7, -4.65],
    [2.28, -3.05],
    [1.73, -1.4],
    [1.73, 0.15],
    [1.18, 1.65],
    [-0.24, 2.48],
    [-2.73, 2.81],
    [-3.6, 3.54],
    [-5.62, 4.38],
    [-7.84, 5.19],
    [-11.5, 5.8],
  ]
  const beach: Point[] = [
    [-11.5, 5.8],
    [-7.84, 5.19],
    [-5.62, 4.38],
    [-3.6, 3.54],
    [-2.73, 2.81],
    [-0.24, 2.48],
    [1.18, 1.65],
    [1.73, 0.15],
    [1.73, -1.4],
    [2.28, -3.05],
    [3.7, -4.65],
    [5.7, -5.7],
    [6.8, -7],
    [8.52, -7],
    [7.05, -5.56],
    [5.08, -4.17],
    [3.84, -2.57],
    [3.05, -0.9],
    [2.84, 0.73],
    [2.02, 2.32],
    [0.1, 3.43],
    [-2.22, 3.94],
    [-3.36, 4.65],
    [-5.78, 5.7],
    [-8.45, 6.56],
    [-11.5, 7.05],
  ]
  mesh(
    'grotte-cliff',
    () => {
      const geometry = new THREE.ExtrudeGeometry(withStairOpening(headland), {
        depth: ground - 0.13,
        bevelEnabled: false,
      })
      return geometry.rotateX(-Math.PI / 2)
    },
    { color: '#645b61', at: [0, 0.13, 0] },
  )
  mesh(
    'grotte-headland',
    () => new THREE.ShapeGeometry(withStairOpening(headland)).rotateX(-Math.PI / 2),
    { color: '#8b8172', at: [0, ground + 0.006, 0] },
  )
  mesh('grotte-cove', () => new THREE.ShapeGeometry(outline(beach)).rotateX(-Math.PI / 2), {
    color: '#ab9274',
    at: [0, 0.13, 0],
  })

  const rockStart = root.children.length
  for (const [index, [x, z]] of headland.slice(2, -1).entries()) {
    const color = ['#6b5c5a', '#7b6f6c', '#534c54'][index % 3]
    ovoid(color, [0.65 + (index % 4) * 0.16, 1.48, 0.77], {
      at: [x, 1.2, z],
      angular: true,
    }).rotation.set(0.08, index * 0.85, 0.13)
  }
  for (const [index, [x, y, z, width]] of [
    [-4.3, 0.45, 4.45, 0.6],
    [-2.73, 0.27, 3.64, 0.47],
    [-3.5, 0.3, 4.22, 0.48],
    [1.82, 0.44, 2.14, 0.64],
    [3.65, 0.36, -2.38, 0.62],
    [3.63, 0.21, -1.6, 0.39],
    [6.06, 0.29, -4.71, 0.45],
    [-8.05, 0.37, 5.88, 0.62],
  ].entries()) {
    ovoid('#796d6b', [width, y, width * 0.63], { at: [x, y * 0.62, z], angular: true }).rotation.y =
      index * 1.7
  }
  const rocks = new THREE.Group()
  rocks.name = 'Rochers de l’anse et du promontoire'
  rocks.add(...root.children.slice(rockStart))

  const waveStart = root.children.length
  for (const [x, z, length, angle] of [
    [9, -4.7, 2, 0.02],
    [7, -3.4, 1.4, 0.11],
    [9.5, -1.5, 1.8, -0.08],
    [5.9, -0.1, 1.3, 0.06],
    [7.5, 1.4, 2.1, 0.12],
    [4.7, 2.3, 1.7, 0.07],
    [9.55, 3.32, 1.85, -0.08],
    [0.2, 4.45, 1.24, 0.14],
    [6.9, 4.78, 2, 0.06],
    [-2.3, 5.55, 1.6, 0.15],
    [-6.5, 6.6, 1.5, 0.19],
    [-9.2, 7.52, 1.8, 0.08],
    [8.7, 6.61, 2.4, 0.08],
    [-0.52, 7.25, 2.4, 0.02],
  ]) {
    box('#527a86', [length, 0.008, 0.032], [x, 0.005, z]).rotation.y = angle
  }
  const waves = new THREE.Group()
  waves.name = 'Clapot au-dessus de la grotte'
  waves.add(...root.children.slice(waveStart))
  root.add(rocks, waves)
  return { rocks, waves }
}

function lookout({ box, mesh, tube }: Kit) {
  const floor = ground + 0.16
  const x = -3.68
  const front = 1.1
  const width = 8.68
  const depth = 3.5
  const side = x - width / 2
  const deck = withStairOpening([
    [side, front - depth],
    [side + width, front - depth],
    [side + width, front],
    [side, front],
  ])
  mesh(
    'grotte-lookout-floor',
    () =>
      new THREE.ExtrudeGeometry(deck, { depth: 0.16, bevelEnabled: false }).rotateX(-Math.PI / 2),
    { color: sill, at: [0, floor - 0.16, 0] },
  )
  box(stone, [width, 0.81, 0.36], [x, floor + 0.405, front])
  for (let course = 0; course < 4; course++) {
    const pitch = width / 14
    for (let brick = 0; brick <= 14; brick++) {
      const start = Math.max(0, (brick - 0.5 * (course % 2)) * pitch)
      const end = Math.min(width, (brick + 1 - 0.5 * (course % 2)) * pitch)
      if (end <= start) continue
      box(
        bricks[(brick + course * 3) % bricks.length],
        [end - start - 0.022, 0.18, 0.04],
        [side + (start + end) / 2, floor + 0.11 + course * 0.2, front + 0.19],
      )
    }
  }
  box(sill, [width + 0.14, 0.14, 0.52], [x, floor + 0.86, front])
  for (let pier = 0; pier <= 4; pier++) {
    const pierX = side + 0.16 + (pier * (width - 0.32)) / 4
    box(bricks[pier % bricks.length], [0.34, 1.82, 0.43], [pierX, floor + 1.84, front])
    box(sill, [0.46, 0.13, 0.49], [pierX, floor + 2.68, front])
  }
  box(stone, [width + 0.28, 0.23, 1], [x, floor + 2.87, front - 0.18])
  box(sill, [width + 0.4, 0.075, 1.1], [x, floor + 3.02, front - 0.18])
  box(stone, [0.31, 2.6, depth], [side + 0.15, floor + 1.3, front - depth / 2])
  box(bricks[2], [width, 1.62, 0.28], [x, floor + 0.81, front - depth]).name =
    'Mur arrière du belvédère'
  box(sill, [width, 0.095, 0.36], [x, floor + 1.66, front - depth]).name =
    'Couvertine arrière du belvédère'

  // Les marches tournent dans la cage maçonnée à l’extrémité de la salle.
  const stairX = -6.55
  const stairZ = -1.34
  box(stone, [2.16, 0.23, 1.96], [stairX, floor - 1.7, stairZ])
  tube({
    color: sill,
    top: 0.11,
    bottom: 0.17,
    height: 1.65,
    at: [stairX, floor - 0.69, stairZ],
    sides: 10,
  }).name = 'Pilier de l’escalier du belvédère'
  for (let step = 0; step < 10; step++) {
    const angle = -1.94 + step * 0.39
    const tread = box(
      bricks[step % bricks.length],
      [0.9, 0.12, 0.28],
      [
        stairX + Math.cos(angle) * 0.56,
        floor - 1.41 + step * 0.15,
        stairZ + Math.sin(angle) * 0.56,
      ],
    )
    tread.rotation.y = -angle
    tread.name = `Marche du belvédère ${step + 1}`
  }
  box(sill, [0.96, 0.12, 0.33], [stairX, floor - 0.06, -0.51])

  const control = box('#ad8a63', [0.43, 0.32, 0.13], [-4.66, floor + 0.67, front - 0.23])
  control.name = 'Commande du faisceau sous la baie'
  tube({
    color: '#33292a',
    top: 0.057,
    bottom: 0.073,
    height: 0.09,
    at: [-4.66, floor + 0.69, front - 0.32],
    sides: 12,
  }).rotation.x = -Math.PI / 2
}

function lightRay({ root, box, tube }: Kit) {
  const lanternStart = root.children.length
  const { x, z } = beacon
  tube({
    color: stone,
    top: 0.93,
    bottom: 1.12,
    height: 0.44,
    at: [x, ground + 0.23, z],
    sides: 18,
  })
  tube({
    color: '#846d66',
    top: 0.64,
    bottom: 0.92,
    height: 6.25,
    at: [x, ground + 3.47, z],
    sides: 18,
  })
  for (const y of [5.35, 7.25, 9.18]) {
    const window = box('#352e35', [0.19, 0.48, 0.12], [x + 0.08, y, z + 0.8 - (y - 5.35) * 0.04])
    window.rotation.y = 0.11
  }
  tube({ color: stone, top: 0.91, bottom: 0.7, height: 0.2, at: [x, 9.76, z], sides: 20 })
  tube({ color: sill, top: 0.94, bottom: 0.94, height: 0.16, at: [x, 9.92, z], sides: 20 })
  const lamp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 0.74, 18),
    new THREE.MeshBasicMaterial({ color: cyan }),
  )
  lamp.position.set(x, beacon.y, z)
  root.add(lamp)
  for (let strut = 0; strut < 8; strut++) {
    const angle = (strut / 8) * Math.PI * 2
    tube({
      color: stone,
      top: 0.049,
      bottom: 0.049,
      height: 0.86,
      at: [x + Math.cos(angle) * 0.67, beacon.y, z + Math.sin(angle) * 0.67],
      sides: 6,
    })
  }
  tube({ color: stone, top: 0.88, bottom: 0.88, height: 0.14, at: [x, 10.82, z], sides: 20 })
  tube({ color: '#55626f', top: 0.13, bottom: 0.88, height: 0.53, at: [x, 11.14, z], sides: 20 })
  tube({ color: sill, top: 0.043, bottom: 0.08, height: 0.35, at: [x, 11.54, z], sides: 10 })
  const lantern = new THREE.Group()
  lantern.name = 'Fût, fenêtres et lanterne de la grotte'
  lantern.add(...root.children.slice(lanternStart))
  root.add(lantern)

  const axis = beacon.clone().sub(impact)
  const direction = axis.clone().normalize()
  const beamStart = root.children.length
  for (const [beamWidth, spotWidth, opacity] of [
    [0.35, 0.64, 0.18],
    [0.12, 0.22, 0.56],
  ]) {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(beamWidth, spotWidth, axis.length(), 20),
      new THREE.MeshBasicMaterial({ color: cyan, transparent: true, opacity, depthWrite: false }),
    )
    beam.position.copy(beacon).lerp(impact, 0.5)
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction)
    beam.name = 'Faisceau du phare'
    root.add(beam)
  }
  const beams = new THREE.Group()
  beams.name = 'Faisceau extérieur et cœur lumineux'
  beams.add(...root.children.slice(beamStart))
  root.add(beams)
  const reflection = buildSurfaceReflection()
  reflection.position.set(impact.x, 0.012, impact.z)
  root.add(reflection)
  return { beams, lantern }
}

export function buildGrottoShore() {
  const { rocks, waves } = coastalShelf(atlasKit())
  const { beams } = lightRay(atlasKit())
  const length = beacon.distanceTo(impact)
  return { rocks, waves, beams, length }
}

export function buildGrottoLantern() {
  const { lantern } = lightRay(atlasKit())
  lantern.position.copy(beacon).negate()
  const root = new THREE.Group()
  root.name = lantern.name
  root.add(lantern)
  return root
}

export function buildSurfaceReflection() {
  const root = new THREE.Group()
  root.name = 'Point signalé à la surface'
  for (const [radius, opacity] of [
    [0.84, 0.24],
    [0.62, 0.45],
    [0.36, 0.75],
    [0.16, 1],
  ]) {
    const reflection = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 36),
      new THREE.MeshBasicMaterial({
        color: cyan,
        transparent: opacity < 1,
        opacity,
        depthWrite: false,
      }),
    )
    reflection.rotation.x = -Math.PI / 2
    reflection.scale.set(1, 0.63, 1)
    reflection.renderOrder = 10 + Math.round(opacity * 10)
    root.add(reflection)
  }
  return root
}

function submergedSection({ box, root }: Kit) {
  const panel = box('#1b3a48', [7.1, 2.13, 0.03], [targetX, -1.25, seaFront + 0.016])
  panel.name = 'Coupe de principe : accès à l’aplomb, parcours changeant'
  const contour = '#3e6370'
  for (const y of [-0.19, -2.31]) box(contour, [7.1, 0.025, 0.04], [targetX, y, seaFront + 0.03])
  for (const x of [targetX - 3.55, targetX + 3.55]) {
    box(contour, [0.025, 2.13, 0.04], [x, -1.25, seaFront + 0.03])
  }

  // Le trait indique l’aplomb et les branches pointillées évoquent des parcours alternatifs.
  const stem = '#70bbc9'
  box(stem, [0.035, 0.012, seaFront - impact.z], [targetX, 0.009, (seaFront + impact.z) / 2])
  const nodeY = -0.87
  for (const y of [-0.13, -0.36, -0.59]) {
    box(stem, [0.037, 0.117, 0.035], [targetX, y, seaFront + 0.052])
  }
  const marker = new THREE.Mesh(
    new THREE.RingGeometry(0.09, 0.135, 20),
    new THREE.MeshBasicMaterial({ color: '#91d9e3' }),
  )
  marker.position.set(targetX, nodeY, seaFront + 0.058)
  marker.name = 'Accès à la grotte, profondeur indéterminée'
  root.add(marker)

  const alternatives: Point[][] = [
    [
      [targetX, -1.01],
      [3.53, -1.37],
      [2.49, -1.33],
      [1.97, -1.91],
      [1.22, -1.82],
    ],
    [
      [targetX, -1.01],
      [4.55, -1.52],
      [5.26, -1.79],
      [6.08, -1.39],
      [6.94, -1.69],
    ],
  ]
  for (const [index, route] of alternatives.entries()) {
    const geometry = new THREE.BufferGeometry().setFromPoints(
      route.map(([x, y]) => new THREE.Vector3(x, y, seaFront + 0.062)),
    )
    const trace = new THREE.Line(
      geometry,
      new THREE.LineDashedMaterial({
        color: index === 0 ? '#608f9b' : '#718caa',
        dashSize: 0.16,
        gapSize: 0.115,
      }),
    )
    trace.computeLineDistances()
    root.add(trace)
  }
}

export function buildSubmergedPanel() {
  const kit = atlasKit()
  submergedSection(kit)
  kit.root.position.set(-targetX, 1.25, -seaFront)
  const root = new THREE.Group()
  root.name = 'Carte en coupe de la grotte'
  root.add(kit.root)
  return root
}

export function build(): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Grotte du dieu de la mer'
  coastalShelf(kit)
  lookout(kit)
  lightRay(kit)
  submergedSection(kit)
  return kit.root
}

export function buildLookoutGallery() {
  const kit = atlasKit()
  kit.root.name = 'Galerie d’observation et commande du faisceau'
  lookout(kit)
  return kit.root
}
