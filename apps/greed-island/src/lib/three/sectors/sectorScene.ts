import * as THREE from 'three'
import {
  boards,
  entryNode,
  roomNode,
  sectorEntries,
  type Node,
  type SectorEntry,
} from '../../sectorAtlas'
import { buildTower } from '../atlasPlaces/shiso'
import { guideSign } from '@black-whale/island-kit/three/props'
import { buildEtaRoom } from './etaRoom'
import { buildRoom } from './rooms'
import { paintGround, tree } from './sectorGround'
import { nodePoint, sectorSpace, type Ground, type Space } from './space'

type ObjectSite = { space: Space; at: Ground; node: Node; board: string }

function putMesh(site: ObjectSite, geometry: THREE.BufferGeometry, color: string) {
  const mesh = new THREE.Mesh(geometry, site.space.surface(color))
  mesh.position.set(site.at.x, 0, site.at.z)
  site.space.root.add(mesh)
  return mesh
}

function tower(site: ObjectSite) {
  if (site.board === 'shiso') {
    const shiso = buildTower()
    shiso.position.set(site.at.x, 0, site.at.z)
    shiso.scale.setScalar(0.59)
    site.space.root.add(shiso)
    site.space.barriers.push({ ...site.at, width: 3.65, depth: 3.6 })
    return
  }
  const lighthouse = /phare/i.test(site.node[0])
  const height = lighthouse ? 6.3 : 4.35
  const color = lighthouse ? '#d9d3bb' : '#ad9173'
  putMesh(site, new THREE.CylinderGeometry(1.02, 1.61, height, 12), color).position.y = height / 2
  putMesh(site, new THREE.ConeGeometry(1.54, 1.8, 12), '#66535a').position.y = height + 0.8
  if (lighthouse)
    putMesh(site, new THREE.CylinderGeometry(0.94, 0.94, 0.55, 10), '#ffd486').position.y =
      height + 0.28
  site.space.barriers.push({ ...site.at, width: 2.2, depth: 2.2 })
}

function cabin(site: ObjectSite) {
  const { at, space, node } = site
  if (node[0] === 'Abris coniques') {
    for (const offset of [-1.6, 1.6]) {
      const tent = putMesh(
        { ...site, at: { x: at.x + offset, z: at.z } },
        new THREE.ConeGeometry(1.12, 1.98, 7),
        '#b69271',
      )
      tent.position.y = 0.99
    }
    return
  }
  space.prop({ color: '#c4aa8d', size: [3.4, 2.5, 2.75], at: [at.x, 1.25, at.z], blocks: true })
  const roof = putMesh(site, new THREE.CylinderGeometry(0, 2.54, 1.5, 4), '#815951')
  roof.rotation.y = Math.PI / 4
  roof.position.y = 3.23
  space.prop({ color: '#634d42', size: [0.68, 1.38, 0.12], at: [at.x, 0.72, at.z + 1.38] })
}

function arch({ at, space, node }: ObjectSite) {
  const caves = node[3] === 'cave'
  const color = caves ? '#77615b' : '#9d866d'
  const height = caves ? 2.7 : 2.3
  for (const dx of [-1.18, 1.18]) {
    space.prop({
      color,
      size: [0.8, height, 1.12],
      at: [at.x + dx, height / 2, at.z],
      blocks: true,
    })
  }
  space.prop({ color, size: [3.18, 0.6, 1.12], at: [at.x, height + 0.08, at.z] })
}

function waterFeature(site: ObjectSite) {
  const { at, node, board, space } = site
  if (node[0] === 'Barque') {
    const hull = putMesh(site, new THREE.SphereGeometry(1, 10, 5), '#755545')
    hull.scale.set(0.55, 0.3, 1.25)
    return
  }
  if (board !== '96' && board !== '98' && board !== '99') return
  putMesh(site, new THREE.CylinderGeometry(2.4, 2.4, 0.092, 24), '#779d9a').position.y = 0.035
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2
    space.prop({
      color: '#8d8073',
      size: [0.62, 0.23, 0.42],
      at: [at.x + Math.cos(angle) * 2.52, 0.115, at.z + Math.sin(angle) * 2.52],
    }).rotation.y = -angle
  }
}

function outdoors(site: ObjectSite) {
  const { node, space, at } = site
  if (node[3] === 'forest') {
    const stature = /grand arbre|récoltes/i.test(node[0]) ? 2.2 : 1.2
    tree(space, at, stature)
    for (const x of [-2.6, 2.6]) tree(space, { x: at.x + x, z: at.z - 1.72 }, 1.03)
  }
  if (node[3] === 'land' && /quiz/i.test(node[0])) {
    space.prop({ color: '#faf0c8', size: [2.4, 0.42, 0.75], at: [at.x, 0.21, at.z], blocks: true })
  }
  if (node[3] === 'mount') {
    const peak = putMesh(site, new THREE.DodecahedronGeometry(1), '#9a7f69')
    peak.scale.set(2.25, 1.64, 1.23)
    peak.position.y = 0.73
    space.barriers.push({ ...at, width: 3.2, depth: 1.28 })
  }
}

function square({ space, at, node }: ObjectSite) {
  for (let z = -2; z <= 2; z++) {
    for (let x = -2; x <= 2; x++) {
      const color = (x + z) % 2 === 0 ? '#d1b795' : '#9a9280'
      space.prop({ color, size: [0.78, 0.035, 0.78], at: [at.x + x * 0.8, 0.035, at.z + z * 0.8] })
    }
  }
  if (!node[0].includes('fontaine')) return
  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1.1, 0.35, 18),
    space.surface('#7fa8aa'),
  )
  basin.position.set(at.x, 0.22, at.z)
  space.root.add(basin)
  space.barriers.push({ ...at, width: 1.42, depth: 1.42 })
}

function quay({ space, at }: ObjectSite) {
  for (let length = -3; length <= 2; length += 0.45) {
    space.prop({ color: '#a18462', size: [0.44, 0.08, 1.42], at: [at.x + length, 0.05, at.z] })
  }
}

const objects: Record<string, (site: ObjectSite) => void> = {
  tower,
  building: cabin,
  square,
  gate: arch,
  cave: arch,
  water: waterFeature,
  mount: outdoors,
  forest: outdoors,
  land: outdoors,
}

function addSite(space: Space, node: Node, board: string) {
  const at = nodePoint(node)
  if (node[0] === 'Salle d’Eta') return buildEtaRoom(space, at)
  if (roomNode(node)) {
    buildRoom({ space, at, width: 5.85, depth: 5.35, name: node[0], entry: node[4][0] })
    return
  }
  objects[node[3]]?.({ space, at, node, board })
  if (node[0].includes('Quai')) quay({ space, at, node, board })
  const sign = guideSign({
    label: node[0],
    arrow: '↑',
    width: 1.8,
    color: node[3] === 'unknown' ? '#765144' : '#2c514a',
  })
  sign.position.set(at.x - 1.48, 0, at.z + 1.75)
  space.root.add(sign)
}

export function buildSector(entry: SectorEntry) {
  const board = boards[entry.board]
  const space = sectorSpace()
  paintGround(space, board)
  for (const node of board.nodes) addSite(space, node, entry.board)

  const focus = nodePoint(entryNode(entry))
  const nodes = board.nodes.map((node) => ({
    position: nodePoint(node),
    label: node[0],
    links: node[4].map((id) => sectorEntries[id]),
  }))
  return { ...space, focus, spawn: space.approach(focus), nodes }
}
