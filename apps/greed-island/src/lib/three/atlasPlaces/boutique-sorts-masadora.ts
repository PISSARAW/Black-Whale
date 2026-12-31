import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { spellShop } from '@black-whale/island-kit/shopInteriors'

const facadeWidth = 3.5
const facadeHeight = 4.12
const facadeDepth = 2.66
const spring = 1.43
const opening = 0.98
const shellColor = '#e6ae84'
const shadow = '#352b30'
const bronze = '#a66b51'

function frontZ(x: number, y: number) {
  const radius = 1 - (x / facadeWidth) ** 2 - (y / facadeHeight) ** 2
  return facadeDepth * Math.sqrt(Math.max(0, radius))
}

function facadeShell() {
  const positions: number[] = []
  const indices: number[] = []
  const across = 56
  const breakpoints = [
    0,
    Math.asin(spring / facadeHeight),
    Math.asin((spring + opening) / facadeHeight),
    Math.PI / 2,
  ]

  const heights = [0]
  for (let section = 1; section < breakpoints.length; section++) {
    const from = breakpoints[section - 1]
    const to = breakpoints[section]
    for (let step = 1; step <= 16; step++) heights.push(from + ((to - from) * step) / 16)
  }
  for (const [row, latitude] of heights.entries()) {
    const slice = Math.cos(latitude)
    const y = facadeHeight * Math.sin(latitude)
    const clearWidth =
      y <= spring ? opening : Math.sqrt(Math.max(0, opening ** 2 - (y - spring) ** 2))
    const inner = Math.asin(Math.min(1, clearWidth / (facadeWidth * slice)))
    for (const side of [-1, 1]) {
      for (let column = 0; column <= across; column++) {
        const angle = side * (inner + ((1.48 - inner) * column) / across)
        positions.push(
          facadeWidth * slice * Math.sin(angle),
          y,
          facadeDepth * slice * Math.cos(angle),
        )
        if (row === 0 || column === 0) continue
        const end = positions.length / 3 - 1
        const below = end - 2 * (across + 1)
        if (side > 0) indices.push(below - 1, below, end, below - 1, end, end - 1)
        else indices.push(below, below - 1, end, below - 1, end - 1, end)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function openingOutline(radius: number) {
  const points = [new THREE.Vector2(-radius, 0), new THREE.Vector2(-radius, spring)]
  for (let step = 1; step <= 26; step++) {
    const angle = Math.PI * (1 - step / 26)
    points.push(new THREE.Vector2(radius * Math.cos(angle), spring + radius * Math.sin(angle)))
  }
  points.push(new THREE.Vector2(radius, 0))
  return points
}

function archBand([outerRadius, innerRadius]: [number, number], depth: number, inset = false) {
  const positions: number[] = []
  const indices: number[] = []
  const inner = openingOutline(innerRadius)
  for (const [index, outer] of openingOutline(outerRadius).entries()) {
    positions.push(outer.x, outer.y, frontZ(outer.x, outer.y) + depth)
    const entry = inner[index]
    positions.push(entry.x, entry.y, frontZ(entry.x, entry.y) + (inset ? -0.5 : depth))
    if (index === 0) continue
    const a = (index - 1) * 2
    indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function facadeMark([x, y, width, height, tilt]: number[]) {
  const positions = [x, y, frontZ(x, y) + 0.012]
  const indices: number[] = []
  const points = 40
  const rings = 10
  for (let row = 1; row <= rings; row++) {
    for (let index = 0; index < points; index++) {
      const angle = (index / points) * Math.PI * 2
      const variation = 1 + 0.13 * Math.sin(3 * angle) + 0.08 * Math.cos(5 * angle + tilt)
      const dx = (Math.cos(angle) * width * variation * row) / rings
      const dy = (Math.sin(angle) * height * variation * row) / rings
      const markX = x + dx * Math.cos(tilt) - dy * Math.sin(tilt)
      const markY = y + dx * Math.sin(tilt) + dy * Math.cos(tilt)
      positions.push(markX, markY, frontZ(markX, markY) + 0.012)
      const here = 1 + (row - 1) * points + index
      const next = 1 + (row - 1) * points + ((index + 1) % points)
      if (row === 1) indices.push(0, here, next)
      else indices.push(here - points, here, next, here - points, next, next - points)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function stripedAppendage(side: number) {
  const high = side < 0 ? 1.78 : 1.52
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * 1.54, 3.28, 1.13),
    new THREE.Vector3(side * 1.71, 3.8, 1.04),
    new THREE.Vector3(side * 2.03, 3.68 + high * 0.5, 0.93),
    new THREE.Vector3(side * 2.01, 3.68 + high * 0.84, 0.79),
    new THREE.Vector3(side * 1.86, 3.68 + high, 0.77),
  ])
  const steps = 30
  const sides = 14
  const radius = side < 0 ? 0.37 : 0.33
  const geometry = new THREE.TubeGeometry(curve, steps, radius, sides)
  const positions = geometry.getAttribute('position')
  const point = new THREE.Vector3()
  for (let row = 0; row <= steps; row++) {
    const ratio = row / steps
    const center = curve.getPointAt(ratio)
    const taper =
      ratio < 0.75 ? 1 - ratio * 0.31 : 0.77 * Math.sqrt(1 - ((ratio - 0.75) / 0.25) ** 2)
    for (let col = 0; col <= sides; col++) {
      const index = row * (sides + 1) + col
      point.fromBufferAttribute(positions, index).lerp(center, 1 - taper)
      positions.setXYZ(index, point.x, point.y, point.z)
    }
  }
  const indicesPerBand = (steps / 6) * sides * 6
  for (let band = 0; band < 6; band++) {
    geometry.addGroup(band * indicesPerBand, indicesPerBand, band % 2)
  }
  geometry.computeVertexNormals()
  return geometry
}

function buildFacade() {
  const { root, mesh, box } = atlasKit()
  root.name = 'Seuil côté parvis'
  box('#635151', [7.6, 0.28, 4.86], [0, -0.16, 0.5])
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 10; col++) {
      box(
        (row + col) % 2 ? '#413c42' : '#eadbc3',
        [0.75, 0.055, 0.8],
        [(col - 4.5) * 0.759, -0.009, (row - 2.5) * 0.807 + 0.5],
      )
    }
  }
  box('#baa38f', [1.95, 0.085, 0.56], [0, 0.045, 2.62])

  // Fragment d’enveloppe. Le revers ouvert montre que la profondeur de l’édifice est inconnue.
  const shell = mesh('enveloppe bombée', facadeShell, { color: shellColor, at: [0, 0.008, 0] })
  shell.material.side = THREE.DoubleSide
  mesh('ébrasement', () => archBand([0.98, 0.91], 0.016, true), { color: shadow, at: [0, 0, 0] })
  mesh('bordure de baie', () => archBand([1.13, 0.97], 0.025), { color: bronze, at: [0, 0, 0] })
  mesh('filet de baie', () => archBand([1.08, 1.045], 0.034), { color: '#efcca0', at: [0, 0, 0] })

  for (const [index, [x, y, width, height, tilt]] of [
    [-2.49, 0.94, 0.47, 0.51, 0.36],
    [-1.83, 2.06, 0.44, 0.48, -0.42],
    [-1.09, 2.96, 0.49, 0.34, 0.2],
    [-0.39, 3.65, 0.31, 0.24, -0.51],
    [0.66, 3.22, 0.47, 0.33, 0.72],
    [1.69, 2.49, 0.34, 0.45, -0.35],
    [2.4, 1.47, 0.49, 0.54, 0.32],
    [1.59, 0.56, 0.32, 0.29, -0.19],
  ].entries()) {
    mesh(`tache ${index}`, () => facadeMark([x, y, width, height, tilt]), {
      color: shadow,
      at: [0, 0.008, 0],
    })
  }
  const stripes = [shellColor, shadow].map(
    (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.88 }),
  )
  for (const side of [-1, 1]) {
    const appendage = new THREE.Mesh(stripedAppendage(side), stripes)
    appendage.name = 'Appendice rayé'
    root.add(appendage)
  }
  return root
}

type Kit = ReturnType<typeof atlasKit>
const bone = '#e7d6b7'
const trim = '#b98c67'
const green = '#79904f'
const darkGreen = '#3d5646'
const burgundy = '#743848'
const paper = ['#fcf3d9', '#f3e7cf', '#f8ead9']
const backZ = -2.97

function shopFloor({ box }: Kit) {
  box('#635151', [6.9, 0.28, 6.7], [0, -0.16, 0])
  box('#a97559', [6.79, 0.065, 6.59], [0, -0.014, 0])
  box(burgundy, [2.58, 0.033, 6.55], [0, 0.028, 0])
  for (const side of [-1, 1]) {
    box('#cb9568', [0.055, 0.018, 6.55], [side * 1.25, 0.055, 0])
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 3; col++) {
        box(
          ['#d7bb92', '#e7cda5', '#ccab84'][(col + row * 2) % 3],
          [0.682, 0.029, 0.807],
          [side * (1.66 + col * 0.69), 0.029, (row - 3.5) * 0.816],
        )
      }
    }
  }
}

function displayShelf({ box }: Kit, side: number, z: number) {
  const tilt = 0.55
  box(darkGreen, [1.14, 0.1, 1.99], [side * spellShop.shelfX, 0.105, z])
  box(bone, [1.12, 0.42, 1.97], [side * spellShop.shelfX, 0.362, z])
  box(trim, [1.24, 0.08, 2.05], [side * spellShop.shelfX, 0.589, z])

  function shelfPiece(
    color: string,
    [width, height, length]: [number, number, number],
    [up, offset, dz]: [number, number, number],
  ) {
    const x = side * (spellShop.shelfX + up * Math.sin(tilt) - offset * Math.cos(tilt))
    const y = 1.22 + up * Math.cos(tilt) + offset * Math.sin(tilt)
    const piece = box(color, [width, height, length], [x, y, z + dz])
    piece.rotation.z = -side * tilt
  }

  shelfPiece(green, [0.09, 1.35, 1.97], [0, 0, 0])
  for (const end of [-1, 1]) {
    shelfPiece(darkGreen, [0.19, 1.43, 0.09], [0, 0.01, end * 0.963])
    box(darkGreen, [0.38, 0.52, 0.09], [side * 2.39, 0.79, z + end * 0.963])
  }
  for (let row = 0; row < 3; row++) {
    const up = (row - 1) * 0.422
    shelfPiece(trim, [0.16, 0.045, 1.86], [up - 0.172, 0.058, 0])
    for (let col = 0; col < 7; col++) {
      const dz = (col - 3) * 0.258
      shelfPiece(paper[(col + row) % paper.length], [0.024, 0.261, 0.183], [up, 0.066, dz])
      shelfPiece(
        ['#b68869', '#939a70', '#9c797c'][row],
        [0.008, 0.07, 0.058],
        [up + 0.023, 0.081, dz],
      )
      shelfPiece('#b8a892', [0.008, 0.012, 0.107], [up - 0.063, 0.081, dz])
    }
  }
  shelfPiece(trim, [0.13, 0.07, 2.03], [0.68, 0.014, 0])
}

function upperBay({ box, mesh, tube }: Kit) {
  // Un fragment de travée haute laisse la salle ouverte sur le dessus.
  for (const side of [-1, 1]) {
    box(darkGreen, [0.26, 2.44, 0.28], [side * 2.84, 1.235, backZ])
    box(bone, [0.39, 0.13, 0.37], [side * 2.84, 2.405, backZ])
  }
  mesh(
    'arc haut de salle',
    () => {
      const shape = new THREE.Shape()
      shape.moveTo(2.98, 2.39)
      shape.absellipse(0, 2.39, 2.98, 1.02, 0, Math.PI, false, 0)
      shape.lineTo(-2.7, 2.39)
      shape.absellipse(0, 2.39, 2.7, 0.79, Math.PI, 0, true, 0)
      shape.closePath()
      return new THREE.ExtrudeGeometry(shape, {
        depth: 0.24,
        bevelEnabled: false,
        curveSegments: 22,
      })
    },
    { color: bone, at: [0, 0, backZ - 0.12] },
  )
  for (const x of [-1.47, 0, 1.47]) {
    tube({
      color: '#bd9465',
      top: 0.135,
      bottom: 0.135,
      height: 0.09,
      at: [x, x === 0 ? 3.145 : 3.015, backZ],
      sides: 16,
    })
    tube({
      color: '#fff0c1',
      top: 0.105,
      bottom: 0.105,
      height: 0.047,
      at: [x, x === 0 ? 3.095 : 2.965, backZ],
      sides: 16,
    })
  }
}

function shopCounter({ box }: Kit) {
  // L’emplacement du comptoir matérialise la vente. Son implantation est interprétée.
  box(darkGreen, [2.8, 0.76, 0.82], [0, 0.445, spellShop.counterZ])
  box(trim, [2.94, 0.12, 0.97], [0, 0.881, spellShop.counterZ])
  box(bone, [2.87, 0.047, 0.91], [0, 0.959, spellShop.counterZ])
  for (const x of [-0.91, 0, 0.91]) box('#5a7253', [0.79, 0.47, 0.033], [x, 0.455, -1.633])
  for (const [index, x] of [-0.89, -0.37, 0.21].entries()) {
    const packet = box(paper[index], [0.3, 0.058, 0.37], [x, 1.012, -2.04])
    packet.rotation.y = (index - 1) * 0.19
    box(green, [0.16, 0.009, 0.11], [x, 1.046, -2.04]).rotation.y = packet.rotation.y
  }
  for (const x of [-1.12, 0.98]) {
    box(darkGreen, [0.09, 2.08, 0.11], [x, 1.07, backZ])
  }
  box(darkGreen, [2.23, 0.055, 0.08], [-0.07, 2.08, backZ])
  for (const [index, x] of [-0.93, -0.59, -0.25, 0.09, 0.43, 0.77].entries()) {
    const hookHeight = index % 2 ? 0.22 : 0.18
    box('#ad8965', [0.025, hookHeight, 0.03], [x, 2.065 - hookHeight / 2, backZ])
    box(paper[index % paper.length], [0.22, 0.32, 0.07], [x, 1.738 - (index % 2) * 0.04, backZ])
    box(green, [0.14, 0.085, 0.016], [x, 1.76 - (index % 2) * 0.04, backZ + 0.041])
  }
}

export function buildInterior() {
  const kit = atlasKit()
  kit.root.name = 'Rayons et vente des cartes de sort'
  shopFloor(kit)
  for (const side of [-1, 1]) {
    for (const z of spellShop.shelfDepths) displayShelf(kit, side, z)
  }
  upperBay(kit)
  shopCounter(kit)
  return kit.root
}

export function build(): THREE.Group {
  const root = new THREE.Group()
  root.name = 'Boutique de cartes de sort de Masadora'
  const facade = buildFacade()
  facade.position.set(-3.85, 0, -0.4)
  const interior = buildInterior()
  interior.position.set(4.05, 0, 0)
  root.add(facade, interior)
  return root
}
