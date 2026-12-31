import * as THREE from 'three'
import { etaRoom } from '../../visitLayout'
import { atlasKit } from '../atlasKit'

const floor = 4.65
const radius = 5.8
const porcelain = '#f2f2e9'
const graphite = '#3e474b'

function sector(
  radii: [inner: number, outer: number],
  span: [start: number, end: number],
  height: number,
) {
  const [inner, outer] = radii
  const [start, end] = span
  const shape = new THREE.Shape()
  shape.absarc(0, 0, outer, start, end, false)
  shape.absarc(0, 0, inner, end, start, true)
  shape.closePath()
  return new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 48 })
    .rotateX(Math.PI / 2)
    .translate(0, height, 0)
}

function decorateWalls(
  box: ReturnType<typeof atlasKit>['box'],
  { floor, wallStart, wallEnd }: { floor: number; wallStart: number; wallEnd: number },
) {
  // Motifs à angles droits, indépendants du tracé exact de chaque panneau du dessin.
  for (let column = 0; column < 20; column++) {
    const a = wallStart + ((column + 0.5) * (wallEnd - wallStart)) / 20
    for (let band = 0; band < 3; band++) {
      const y = floor + 0.44 + band * 0.81
      const mirrored = (column + band) % 2 ? 1 : -1
      const span = 0.52 + ((column + band * 3) % 4) * 0.07
      const rise = 0.39 + ((column * 5 + band) % 3) * 0.14
      const tint = (column * 3 + band) % 14 === 0 ? '#81a99a' : graphite
      const mark = ([length, height, shift, lift]: [number, number, number, number]) => {
        const x = 5.53 * Math.cos(a) + shift * Math.sin(a)
        const z = 5.53 * Math.sin(a) - shift * Math.cos(a)
        box(tint, [length, height, 0.027], [x, y + lift, z]).rotation.y = a - Math.PI / 2
      }
      mark([0.103, rise, (-span / 2) * mirrored, rise / 2])
      mark([span, 0.105, 0, 0])
      mark([span * 0.52, 0.09, mirrored * span * 0.2, rise + 0.11])
    }
  }
}

function closedRoom(kit: ReturnType<typeof atlasKit>, span: [number, number]) {
  const { box, mesh, root } = kit
  const { height, threshold, scale, doorWidth } = etaRoom
  const edge = threshold / scale
  const opening = doorWidth / scale
  const halfWidth = 5.54
  const wing = halfWidth - opening / 2
  const slab = () => {
    const shape = new THREE.Shape().absarc(0, 0, radius, ...span, false).closePath()
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.18,
      bevelEnabled: false,
      curveSegments: 48,
    }).rotateX(Math.PI / 2)
  }
  mesh('eta floor slab', slab, { color: porcelain, at: [0, 0, 0] })
  mesh('eta ceiling slab', slab, { color: '#768481', at: [0, height + 0.18, 0] })
  box(graphite, [halfWidth * 2, height - 2.2, 0.37], [0, (height + 2.2) / 2, edge])
  for (const side of [-1, 1]) {
    box(porcelain, [wing, 2.21, 0.37], [side * (halfWidth - wing / 2), 1.105, edge])
    box(graphite, [0.2, 2.22, 0.41], [(side * opening) / 2, 1.11, edge])
  }
  const panel = box('#dff4e6', [6.8, 0.036, 0.45], [0, height - 0.023, -1.05])
  panel.material.emissive.set('#dff4e6')
  panel.material.emissiveIntensity = 1.65
  const fill = new THREE.PointLight('#d5fff2', 13, 5)
  fill.position.set(0, height - 0.24, -0.65)
  root.add(fill)
}

function chamber(floor: number, playable = false) {
  const kit = atlasKit()
  const { root, mesh, box, tube } = kit
  const edgeAngle = Math.asin(etaRoom.threshold / (5.55 * etaRoom.scale))
  const wallStart = playable ? -Math.PI - edgeAngle : -3.48
  const wallEnd = playable ? edgeAngle : 0.24
  if (playable) closedRoom(kit, [wallStart, wallEnd])
  else
    tube({
      color: porcelain,
      top: radius,
      bottom: radius,
      height: 0.34,
      at: [0, floor - 0.17, 0],
      sides: 72,
    })
  mesh('chamber shell', () => sector([5.55, radius], [wallStart, wallEnd], 3.4), {
    color: porcelain,
    at: [0, floor, 0],
  })
  for (const [y, color] of [
    [0.08, graphite],
    [2.93, '#929c98'],
    [3.07, graphite],
  ] as const) {
    mesh(`wall band ${y}`, () => sector([5.49, 5.59], [wallStart, wallEnd], 0.07), {
      color,
      at: [0, floor + y, 0],
    })
  }
  floorRings(mesh, floor, playable)
  decorateWalls(box, { floor, wallStart, wallEnd })

  const desk = consoleAt(floor)
  if (playable) {
    desk.scale.set(1.3, 0.9, 1.3)
    desk.position.z = etaRoom.console.z / etaRoom.scale
    // The opening of the crescent faces the arriving visitor.
    desk.rotation.y = Math.PI
  }
  root.add(desk)
  return kit
}

function floorRings(mesh: ReturnType<typeof atlasKit>['mesh'], floor: number, playable: boolean) {
  const rings = [0.92, 1.55, 2.26, 3.08, 3.98]
  for (const [index, ring] of rings.entries()) {
    const width = index === 4 ? 0.27 : 0.12 + index * 0.018
    mesh(`floor ring ${ring}`, () => sector([ring - width, ring], [0, Math.PI * 2], 0.014), {
      color: '#7a8383',
      at: [0, floor + 0.007, playable ? etaRoom.console.z / etaRoom.scale : 0],
    })
  }
}

function consoleAt(floor: number) {
  const { root, mesh, ovoid, box } = atlasKit()
  // Le pupitre blanc forme un croissant autour d’une assise sombre, sur les anneaux centraux.
  mesh('console side', () => sector([0.96, 1.31], [0.12, 3.02], 0.39), {
    color: '#535e64',
    at: [0, floor + 0.72, 0],
  })
  mesh('console rim', () => sector([0.92, 1.39], [0.12, 3.02], 0.082), {
    color: porcelain,
    at: [0, floor + 1.11, 0],
  })
  ovoid('#3d494f', [0.43, 0.73, 0.28], { at: [0, floor + 0.95, -0.46] })
  ovoid('#aeb9b8', [0.49, 0.15, 0.45], { at: [0, floor + 0.5, -0.13] })
  for (const x of [-1.17, 1.17]) {
    ovoid(porcelain, [0.19, 0.47, 0.22], { at: [x, floor + 1.22, 0.24] })
  }
  const glass = new THREE.MeshStandardMaterial({
    color: '#78d5e0',
    emissive: '#438a98',
    emissiveIntensity: 0.58,
    transparent: true,
    opacity: 0.68,
    roughness: 0.35,
  })
  for (const [index, x] of [-0.48, 0, 0.48].entries()) {
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.29, 0.025), glass)
    screen.position.set(x, floor + 1.46, 1.0)
    screen.rotation.set(-0.2, (index - 1) * -0.18, 0)
    root.add(screen)
    for (let line = 0; line < 3; line++)
      box('#d7edef', [0.26 - line * 0.03, 0.015, 0.01], [x, floor + 1.4 + line * 0.043, 1.025])
  }

  return root
}

export function buildPlayableChamber() {
  const { root } = chamber(0, true)
  root.name = 'Salle d’Eta et palier jouables'
  root.scale.set(etaRoom.scale, 1, etaRoom.scale)
  root.position.y = etaRoom.floor
  return root
}

export function buildEtaPassage() {
  const { root, box, tube } = atlasKit()
  for (const [index, x] of [-3.6, 3.6].entries()) {
    for (const z of [-2.4, 2.45]) {
      tube({
        color: index ? '#abaea7' : '#9a9e97',
        top: 0.34,
        bottom: 0.46,
        height: floor - 0.26,
        at: [x, (floor - 0.26) / 2, z],
      })
      for (let course = 1; course < 8; course++) {
        tube({
          color: '#858b85',
          top: 0.373,
          bottom: 0.38,
          height: 0.04,
          at: [x, course * 0.53, z],
        })
      }
    }
  }
  const supports = new THREE.Group()
  supports.name = 'Piliers annelés de la salle d’Eta'
  supports.add(...root.children)

  // Coupe du raccord de 21:07–21:34. Les marches isolées quittent la dalle claire,
  // traversent le passage sombre et retrouvent la lumière et le seuil bas.
  const stairX = 3.48
  const upperLanding = box(graphite, [2.05, 0.26, 1.4], [stairX, floor - 0.14, 4.55])
  upperLanding.name = 'Palier haut de la salle d’Eta'
  const start = root.children.length
  for (let step = 0; step < 13; step++) {
    const z = 4.82 + step * 0.53
    const y = floor - 0.36 * (step + 1)
    box(step < 2 || step > 10 ? '#a8adaa' : '#4a5355', [1.73, 0.2, 0.48], [stairX, y - 0.1, z])
    box('#cfdcd7', [1.72, 0.026, 0.036], [stairX, y - 0.011, z + 0.229])
  }
  const treads = new THREE.Group()
  treads.name = 'Treize marches et nez en pierre'
  treads.add(...root.children.slice(start))
  root.add(treads)
  const passage = box('#343f42', [0.28, 1.48, 4.6], [stairX - 1.05, 3.9, 7.24])
  passage.rotation.x = 0.56
  passage.name = 'Mur incliné de l’accès à Eta'
  const lowerLanding = box('#a2ac94', [2.12, 0.12, 1.44], [stairX, 0.01, 11.6])
  lowerLanding.name = 'Palier bas de la salle d’Eta'
  root.add(supports)
  return { root, treads, supports, upperLanding, passage, lowerLanding }
}

export function build(): THREE.Group {
  const { root, ovoid } = chamber(floor)
  root.name = 'Salle d’Eta · coupe de l’accueil 2011'
  ovoid('#738656', [7.6, 0.3, 10.1], { at: [0.6, -0.3, 3] })
  root.add(buildEtaPassage().root)
  return root
}
