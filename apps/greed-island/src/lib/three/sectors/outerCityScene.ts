import * as THREE from 'three'
import { cityEntrance, cityLimits, type CityDistrict, type OuterCityPlan } from '../../outerCities'
import {
  avenueTrees,
  boulevardHalfWidth,
  districtBuildings,
  districtLandmark,
  districtTrees,
  outerCitySideAvenues,
} from '../../outerCityWorld'
import { guideSign } from '@black-whale/island-kit/three/props'
import { tree } from './sectorGround'
import { sectorSpace, type Ground, type Space } from './space'

const avenueWidth = boulevardHalfWidth * 2
const landscape = {
  market: '#c4aa7f',
  terraces: '#b5a58b',
  gardens: '#8a9b5b',
  civic: '#c0ada0',
  park: '#87a67f',
}
const townStyles = {
  '12': {
    pavement: '#b49a7e',
    kerb: '#d3bda1',
    walls: ['#c39573', '#e1c49c', '#d2ae85'],
    roofs: ['#925a45', '#736650', '#845740'],
  },
  '18': {
    pavement: '#a9a0a9',
    kerb: '#d4c7bd',
    walls: ['#ceabc7', '#dbbb97', '#a7c7bb'],
    roofs: ['#5b7187', '#7f5a85', '#527b72'],
  },
}
type Style = (typeof townStyles)['12']
type Site = { space: Space; at: Ground; style: Style; magic: boolean }

function paving(
  space: Space,
  [x, z, width, depth, level = 0]: [number, number, number, number, number?],
  color: string,
) {
  space.prop({ color, size: [width, 0.045, depth], at: [x, -0.023 + level * 0.009, z] })
}

function avenue(space: Space, x: number, style: Style) {
  const z = (cityLimits.north + cityLimits.south) / 2
  const length = cityLimits.north - cityLimits.south
  paving(space, [x, z, avenueWidth, length], style.pavement)
  for (const side of [-1, 1]) {
    const edge = x + side * (avenueWidth / 2 + 1.15)
    paving(space, [edge, z, 2.3, length], style.kerb)
    for (let at = cityLimits.south + 8; at < cityLimits.north; at += 24) {
      streetLight(space, { x: edge, z: at })
    }
  }
}

function streetLight(space: Space, { x, z }: Ground) {
  space.prop({ color: '#404745', size: [0.19, 3.2, 0.19], at: [x, 1.6, z] })
  space.prop({ color: '#f5d6a5', size: [0.44, 0.48, 0.44], at: [x, 3.38, z] })
  space.prop({ color: '#404745', size: [0.56, 0.13, 0.56], at: [x, 3.69, z] })
}

function building({ space, at: { x, z }, style, magic }: Site, slot: number) {
  const width = 8.6 + (slot % 3)
  const depth = 11
  const height = 4.8 + (slot % 3) * 1.6
  const color = style.walls[slot % style.walls.length]
  space.prop({ color, size: [width, height, depth], at: [x, height / 2, z], blocks: true })
  const crown = magic
    ? new THREE.SphereGeometry(width * 0.57, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)
    : new THREE.CylinderGeometry(0.7, width * 0.78, 3.3, 4)
  const roof = new THREE.Mesh(crown, space.surface(style.roofs[slot % style.roofs.length]))
  roof.position.set(x, height + (magic ? 0 : 1.57), z)
  roof.rotation.y = Math.PI / 4
  roof.scale.z = depth / width
  space.root.add(roof)
  for (const side of [-1, 1]) {
    const front = z + side * (depth / 2 + 0.035)
    for (const lateral of [-2.7, 0, 2.7]) {
      space.prop({
        color: '#514d4d',
        size: [1, 1.25, 0.07],
        at: [x + lateral, height - 1.45, front],
      })
    }
    space.prop({ color: '#584a43', size: [1.32, 2.1, 0.08], at: [x, 1.05, front] })
  }
}

function neighborhood(site: Site, district: CityDistrict) {
  const { space, style } = site
  const { z } = district
  paving(space, [0, z, 190, 13, 1], style.kerb)
  paving(space, [0, z, 26, 22, 2], landscape[district.style])
  for (const side of [-1, 1]) {
    paving(space, [side * 32, z, 37, 34, 2], landscape[district.style])
  }
  for (const lot of districtBuildings(district)) building({ ...site, at: lot }, lot.slot)
  for (const position of districtTrees(district)) plantTree(space, position)
  buildLandmark(site, district)
  signpost(space, district.name, { x: 8, z: z - 10 })
}

function buildLandmark({ space, style, magic }: Site, district: CityDistrict) {
  const lot = districtLandmark(district)
  if (!lot) return
  const { x, z, width, depth, height } = lot
  if (district.style === 'park') {
    space.prop({ color: '#678d98', size: [width, height, depth], at: [x, 0.02, z], blocks: true })
    return
  }
  space.prop({
    color: style.walls[1],
    size: [width, height, depth],
    at: [x, height / 2, z],
    blocks: true,
  })
  const roof = new THREE.Mesh(
    magic
      ? new THREE.SphereGeometry(width * 0.32, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)
      : new THREE.CylinderGeometry(0.3, 1, 2.7, 4),
    space.surface(style.roofs[1]),
  )
  if (!magic) roof.scale.set(width * 0.73, 1, 3.8)
  roof.rotation.y = Math.PI / 4
  roof.position.set(x, height + (magic ? 0 : 1.3), z)
  space.root.add(roof)
}

function plantTree(space: Space, position: Ground & { size?: number }) {
  tree(space, position, position.size ?? 1.7)
  space.barriers.push({ ...position, width: 0.6, depth: 0.6 })
}

function signpost(space: Space, name: string, { x, z }: Ground) {
  const sign = guideSign({ label: name, arrow: '↑', width: 4.6, color: '#50504a' })
  sign.position.set(x, 0, z)
  sign.rotation.y = Math.PI
  space.root.add(sign)
}

export function outerCityScene(city: OuterCityPlan) {
  const space = sectorSpace()
  const style = townStyles[city.town]
  const site = { space, style, at: cityEntrance, magic: city.town === '18' }
  const span = cityLimits.north - cityLimits.south
  const middle = (cityLimits.north + cityLimits.south) / 2
  space.prop({ color: '#889b65', size: [cityLimits.width * 2, 1.15, span], at: [0, -0.6, middle] })
  space.prop({ color: '#b0a399', size: [cityLimits.width * 2, 1.15, span], at: [0, -1.75, middle] })
  for (const x of [0, ...outerCitySideAvenues]) avenue(space, x, style)
  for (const position of avenueTrees(city)) plantTree(space, position)
  for (const district of city.districts) neighborhood(site, district)
  signpost(space, 'Vers le centre-ville', { x: 6, z: cityLimits.south + 4 })
  return space.root
}
