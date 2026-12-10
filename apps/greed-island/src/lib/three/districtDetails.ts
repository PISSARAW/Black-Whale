import * as THREE from 'three'
import {
  aiai,
  antokiba,
  lakeOverlook,
  limeiro,
  masadora,
  rockyArea,
  shiso,
  type Point,
} from '../geography'
import { mapPlaces, places } from '../island'
import { offset } from '../placeLayout'
import { worldTrails } from '../worldPassages'
import { sectorEntrances } from '../sectorEntrances'
import { coastDistance } from '../terrainField'
import { dock } from '../portDock'
import { fountainCenter } from '../terrainModels'
import { buildElenaRipples, buildQuay, sailboat } from './atlasPlaces/bureau-quai-tour-elena'
import { buildHeartBalloon } from './atlasPlaces/aiai'
import { build as buildFountainSquare } from './atlasPlaces/fontaine-soufrabi'
import { buildParvisPaving, buildParvisSurroundings } from './atlasPlaces/parvis-masadora'
import { markAtlasModel } from './atlasPlacement'
import { addTrailSigns } from './trailSigns'
import { buildShisoTrailArrival } from './shisoTrailArrival'
import { box, guideSign } from './props'
import { oceanLevel, seededRandom, worldPoint } from './terrainSurface'

const stone = new THREE.MeshStandardMaterial({
  color: '#988776',
  roughness: 0.9,
  flatShading: true,
})
const pale = new THREE.MeshStandardMaterial({ color: '#e2c6a5', roughness: 0.87 })
const wood = new THREE.MeshStandardMaterial({ color: '#84614b', roughness: 0.91 })
const dark = new THREE.MeshStandardMaterial({ color: '#61544d', roughness: 1 })

function origin(scene: THREE.Scene, point: Point) {
  const root = new THREE.Group()
  root.position.copy(worldPoint(point))
  scene.add(root)
  return root
}

function placards(scene: THREE.Scene) {
  for (const id of mapPlaces) {
    if (id === 'bunzen') continue
    const place = places[id]
    const point = offset(place, -1.66, 1.66)
    if (coastDistance(point) < 0.8) continue
    const uncertain = place.placement === 'Emplacement proposé'
    const sign = guideSign({
      label: place.shortName,
      arrow: '↑',
      width: 2.65,
      color: uncertain ? '#744a40' : '#2c514a',
    })
    sign.position.copy(worldPoint(point))
    scene.add(sign)
  }
  const board = guideSign({ label: 'Concours du mois', arrow: '↑', width: 3.1, color: '#6c4841' })
  board.position.copy(worldPoint(offset(antokiba, 0, -2.6)))
  scene.add(board)
  const routes = guideSign({ label: 'Antokiba · Masadora', arrow: '↑', width: 2.5 })
  routes.position.copy(worldPoint(offset(shiso, -1.25, 1.8)))
  scene.add(routes)
}

function checkerboard(scene: THREE.Scene) {
  const paving = buildParvisPaving()
  paving.scale.set(0.61, 1, 0.61)
  paving.position.copy(worldPoint(offset(masadora, 0, -0.55)))
  paving.position.y -= 0.11
  const surroundings = buildParvisSurroundings(true)
  surroundings.scale.setScalar(0.61)
  surroundings.position.copy(paving.position)
  surroundings.position.y += 0.12
  scene.add(markAtlasModel(paving, '51'), markAtlasModel(surroundings, '51'))
}

function heartBalloon(scene: THREE.Scene) {
  const root = origin(scene, offset(aiai, 0, -5.3))
  const balloon = buildHeartBalloon()
  balloon.scale.setScalar(0.48)
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 4, 6), wood)
  root.add(markAtlasModel(balloon, '72'), line, box([0.9, 0.23, 0.62], wood, [0, 0.1, 0]))
  return (time: number) => {
    const height = 5.12 + Math.sin(time * 1.45) * 0.25
    balloon.position.y = height
    balloon.rotation.y = Math.sin(time * 0.66) * 0.24
    line.position.y = height * 0.45
    line.scale.y = height * 0.23
  }
}

function rockyPass(scene: THREE.Scene) {
  const random = seededRandom(841)
  const geometry = new THREE.DodecahedronGeometry(1, 0)
  for (const side of [-1, 1]) {
    for (let index = 0; index < 17; index++) {
      const at = offset(rockyArea, side * (3.3 + random() * 5), (index - 8) * 1.05)
      if (coastDistance(at) < 1) continue
      const peak = new THREE.Mesh(geometry, stone)
      const height = 1.6 + random() * 4.3
      peak.position.copy(worldPoint(at))
      peak.position.y += height * 0.41
      peak.scale.set(1 + random() * 1.8, height, 1 + random() * 2.1)
      peak.rotation.y = random() * Math.PI
      peak.castShadow = true
      scene.add(peak)
    }
  }
}

function portPier(scene: THREE.Scene) {
  const { edge, height } = dock()
  const quay = buildQuay(true)
  quay.position.copy(worldPoint(offset(edge, -1.6, 0), height - 0.03))
  quay.rotation.y = Math.PI
  quay.scale.set(0.56, 1, 0.21)
  const ripples = buildElenaRipples()
  ripples.position.copy(worldPoint(offset(edge, -2.57, 0), oceanLevel + 0.579))
  ripples.rotation.y = Math.PI
  ripples.scale.set(0.56, 1, 0.39)
  const tender = sailboat()
  tender.position.copy(worldPoint(offset(edge, -4.5, 2.8), oceanLevel - 0.08))
  tender.rotation.y = Math.PI / 2
  tender.scale.setScalar(0.66)
  scene.add(markAtlasModel(quay, '54'), markAtlasModel(tender, '54'), markAtlasModel(ripples, '54'))
}

function fountain(scene: THREE.Scene) {
  const root = buildFountainSquare(true)
  root.scale.setScalar(0.52)
  root.position.copy(worldPoint(offset(fountainCenter, 0, 0.55 * 0.52)))
  root.rotation.y = -0.22
  root.position.y += 0.035
  scene.add(markAtlasModel(root, '66'))
}

function trailSignPoint(point: Point, entry: string, inCaveauAlley: boolean) {
  if (entry === '12') return offset(point, 0.48, 3.05)
  const side = inCaveauAlley ? 0.18 : entry === '14' ? 0.03 : -1.45
  return offset(point, side, 0.19)
}

function trailEntrances(scene: THREE.Scene) {
  for (const { entry, point, label } of [...worldTrails, ...sectorEntrances]) {
    if (entry === '20' || entry === '24') continue
    const inCaveauAlley = entry === '61' || entry === '101'
    const sign = guideSign({ label, arrow: '↑', width: inCaveauAlley ? 1.65 : 2.25, color: '#624c36' })
    sign.position.copy(worldPoint(trailSignPoint(point, entry, inCaveauAlley)))
    scene.add(sign)
    const markerSpread = entry === '12' || inCaveauAlley ? 0.66 : 1
    for (const direction of [-1, 1]) {
      const edge = worldPoint(offset(point, direction * markerSpread, 0))
      scene.add(box([0.16, 0.69, 0.17], wood, [edge.x, edge.y + 0.29, edge.z]))
    }
  }
}

export function makeDistrictDetails(scene: THREE.Scene) {
  placards(scene)
  trailEntrances(scene)
  addTrailSigns(scene)
  scene.add(markAtlasModel(buildShisoTrailArrival(), '12'))
  checkerboard(scene)
  portPier(scene)
  rockyPass(scene)
  fountain(scene)
  const path = origin(scene, offset(limeiro, 2.6, -0.6))
  path.add(guideSign({ label: 'Château', arrow: '↑', width: 1.55, color: '#62534a' }))
  const stoneMarker = origin(scene, offset(lakeOverlook, 0, 1.3))
  stoneMarker.add(box([1.13, 0.3, 0.35], pale, [0, 0.12, 0]))
  return heartBalloon(scene)
}
