import * as THREE from 'three'
import { caveau, spellShop } from '@black-whale/island-kit/shopInteriors'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { buildInterior as buildSpellDisplays } from './atlasPlaces/boutique-sorts-masadora'
import { build as buildCaveauAtlas } from './atlasPlaces/caveau-riquewihr'
import { fitAtlasPiece } from './atlasPlacement'

type Kit = ReturnType<typeof atlasKit>
const timber = '#50312a'
const upholstery = '#863e3a'
const cream = '#e0cfac'
const brass = '#a06d45'

function plate(kit: Kit, [x, y, z]: [number, number, number]) {
  const { tube, mesh, box } = kit
  tube({
    color: '#e8d1a2',
    top: 0.188,
    bottom: 0.155,
    height: 0.026,
    at: [x, y + 0.014, z],
    sides: 24,
  })
  tube({
    color: '#725c46',
    top: 0.145,
    bottom: 0.145,
    height: 0.009,
    at: [x, y + 0.031, z],
    sides: 24,
  })
  tube({
    color: '#dfb16b',
    top: 0.112,
    bottom: 0.128,
    height: 0.032,
    at: [x, y + 0.047, z],
    sides: 24,
  })
  const noodles = () => {
    const points = Array.from({ length: 60 }, (_, i) => {
      const angle = i * 0.45
      const radius = 0.017 + i * 0.00155
      return new THREE.Vector3(
        Math.cos(angle) * radius,
        0.012 * Math.sin(i * 0.31),
        Math.sin(angle) * radius,
      )
    })
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 64, 0.008, 5)
  }
  mesh('pâtes', noodles, { color: '#ebbc69', at: [x, y + 0.069, z] })
  box('#c1b6a0', [0.018, 0.006, 0.199], [x + 0.218, y + 0.006, z])
  tube({
    color: '#abbdb4',
    top: 0.038,
    bottom: 0.031,
    height: 0.105,
    at: [x - 0.075, y + 0.052, z - 0.224],
    sides: 12,
  })
}

function dining(kit: Kit) {
  const { box } = kit
  const { bench, benchReturn, table } = caveau
  for (const [index, seat] of [bench, benchReturn].entries()) {
    const { x, z, width, depth } = seat
    box(timber, [width, 0.38, depth], [x, 0.266, z])
    box(upholstery, [width, 0.118, depth], [x, 0.485, z])
    if (index === 0) box(upholstery, [width, 0.57, 0.14], [x, 0.792, z - depth / 2 + 0.07])
    else box(upholstery, [0.14, 0.57, depth], [x - width / 2 + 0.07, 0.792, z])
  }
  const { x, z, width, depth, height } = table
  box('#835439', [width, 0.092, depth], [x, height - 0.046, z])
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      box(
        timber,
        [0.115, height - 0.13, 0.115],
        [x + side * 0.52, (height + 0.02) / 2, z + end * 0.39],
      )
    }
  }
  plate(kit, [x + 0.22, height, z - 0.197])
  plate(kit, [x - 0.32, height, z + 0.16])
}

function service({ box, tube }: Kit) {
  const { x, z, width, depth, height } = caveau.counter
  box(timber, [width - 0.06, height - 0.12, depth - 0.04], [x, height / 2, z])
  box('#a27958', [width, 0.095, depth], [x, height - 0.048, z])
  box('#627277', [0.37, 0.037, 0.45], [x, height + 0.011, z + 0.43])
  tube({
    color: '#a9a599',
    top: 0.027,
    bottom: 0.034,
    height: 0.24,
    at: [x + 0.19, height + 0.12, z + 0.43],
    sides: 12,
  })
  box('#a9a599', [0.2, 0.027, 0.033], [x + 0.101, height + 0.23, z + 0.43])
  for (let index = 0; index < 6; index++)
    tube({
      color: cream,
      top: 0.143,
      bottom: 0.129,
      height: 0.021,
      at: [x, height + 0.014 + index * 0.024, z - 0.35],
      sides: 16,
    })
}

function diningWall({ box }: Kit) {
  const back = -caveau.depth / 2 + 0.135
  for (const [x, y, width] of [
    [-1.42, 1.85, 0.51],
    [-0.71, 2.13, 0.38],
    [0.21, 1.79, 0.34],
  ]) {
    box(timber, [width, 0.42, 0.044], [x, y, back + 0.026])
    box(cream, [width - 0.079, 0.34, 0.014], [x, y, back + 0.054])
    box('#62777c', [width * 0.47, 0.15, 0.014], [x, y, back + 0.064])
  }
}

function adjoiningCaveauSpaces(root: THREE.Group) {
  const source = buildCaveauAtlas()
  const floor = fitAtlasPiece(
    source.getObjectByName('Carrelage intérieur du Caveau')!,
    [5.09, 0.05, 5.69],
  )
  floor.position.y = 0.041

  const walls = fitAtlasPiece(
    source.getObjectByName('Murs du Caveau et traverses du plafond')!,
    [5.22, 3.13, 5.83],
    0,
  )
  walls.position.y = 0.055

  const bar = caveau.bar
  const counter = fitAtlasPiece(
    source.getObjectByName('Bar du Caveau, tabourets et suspensions')!,
    [bar.depth, 2.98, bar.width],
  )
  counter.rotation.y = Math.PI / 2
  counter.position.set(bar.x, 0.065, bar.z)
  root.add(floor, walls, counter)
  const patio = source.getObjectByName('Terrasse du Caveau de Riquewihr')!
  const terrace = fitAtlasPiece(patio, [4.6, 2.44, 1.52], 0)
  terrace.position.set(-0.45, 0.02, caveau.depth / 2 + 0.87)
  root.add(terrace)

  const wash = source.getObjectByName('Travée de lavage du Caveau de Riquewihr')!
  const serviceBay = fitAtlasPiece(wash, [1.32, 2.37, 1.92], 0)
  serviceBay.position.set(caveau.width / 2 - 0.83, 0.08, -caveau.depth / 2 + 1.14)
  root.add(serviceBay)
}

function pendant(kit: Kit, [x, z]: [number, number], ceiling: number) {
  const { root, tube } = kit
  tube({
    color: timber,
    top: 0.014,
    bottom: 0.014,
    height: 0.36,
    at: [x, ceiling - 0.16, z],
    sides: 6,
  })
  tube({
    color: brass,
    top: 0.095,
    bottom: 0.205,
    height: 0.19,
    at: [x, ceiling - 0.43, z],
    sides: 18,
  })
  const bulb = tube({
    color: '#ffe0a6',
    top: 0.12,
    bottom: 0.13,
    height: 0.032,
    at: [x, ceiling - 0.53, z],
    sides: 16,
  })
  bulb.material.emissive.set('#ffca8a')
  bulb.material.emissiveIntensity = 1.3
  const light = new THREE.PointLight('#ffd29a', 8, 5)
  light.position.set(x, ceiling - 0.62, z)
  root.add(light)
}

export function buildLiveCaveau() {
  const kit = atlasKit()
  dining(kit)
  service(kit)
  diningWall(kit)
  adjoiningCaveauSpaces(kit.root)
  for (const z of [-2.3, -0.75, 0.83, 2.35])
    kit.box(timber, [caveau.width, 0.19, 0.19], [0, caveau.ceiling - 0.105, z])
  pendant(kit, [-1.07, -1.23], caveau.ceiling)
  pendant(kit, [0.68, 1.12], caveau.ceiling)
  return kit.root
}

function arcade() {
  const arch = new THREE.Shape()
  arch.absellipse(0, 0, 2.65, 0.85, 0, Math.PI, false, 0)
  arch.lineTo(-2.51, 0)
  arch.absellipse(0, 0, 2.51, 0.68, Math.PI, 0, true, 0)
  arch.closePath()
  return new THREE.ExtrudeGeometry(arch, { depth: 0.145, bevelEnabled: false, curveSegments: 32 })
}

export function buildLiveSpellShop() {
  const { root, box, mesh } = atlasKit()
  const interior = buildSpellDisplays()
  interior.scale.x = spellShop.interiorWidthScale
  interior.position.y = 0.05
  root.add(interior)
  for (const z of [-1.45, 0.4, 2.3]) {
    mesh('arc de la boutique', arcade, { color: '#f3e7d0', at: [0, 2.58, z] })
    for (const x of [-2.5, 2.5]) box('#4d6652', [0.22, 2.62, 0.2], [x, 1.34, z + 0.065])
  }
  for (const x of [-1.16, 1.16]) {
    for (const z of [-2.65, -0.47, 1.39]) {
      const panel = box('#fff0c8', [0.43, 0.044, 0.23], [x, 3.395, z])
      panel.material.emissive.set('#ffe5a7')
      panel.material.emissiveIntensity = 0.88
    }
  }
  const fill = new THREE.PointLight('#ffe3b4', 12, 7)
  fill.position.set(0, 3.22, -0.6)
  root.add(fill)
  return root
}
