import * as THREE from 'three'
import {
  aiaiGateCenter,
  aiaiGateScale,
  atlasGroundPatches,
  atlasPatchPoint,
} from '../atlasGroundLayout'
import {
  duelPit,
  firstHalt,
  groundPoint,
  groundScale,
  mapPoint,
  portWater,
  secondHalt,
} from '@black-whale/island-kit/geography'
import { nickes } from '@black-whale/island-kit/narrativeInteriors'
import { buildLiveNickes } from './liveNickes'
import { localLandmarks } from '@black-whale/island-kit/localLandmarks'
import { firstHaltRestArea, offset } from '@black-whale/island-kit/placeLayout'
import { dock } from '../portDock'
import { coastDistance } from '../terrainField'
import { worldSites } from '@black-whale/island-kit/worldPassages'
import { atlasSection, fitAtlasPiece, markAtlasModel, type AtlasVolume } from './atlasPlacement'
import { addAtlasDistricts } from './atlasDistrictModels'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { clearInteriorSpace } from './clearInteriorSpace'
import { buildAiaiOutskirts, buildWalkableAiaiGate } from './atlasPlaces/approche-aiai'
import { build as buildCamp } from './atlasPlaces/campement-biscuit'
import { build as buildHalts } from './atlasPlaces/etapes-annoncees'
import { build as buildForest } from './atlasPlaces/foret-antokiba-masadora'
import { build as buildChase } from './atlasPlaces/foret-poursuite'
import { build as buildLake } from './atlasPlaces/lac-de-masadora'
import { build as buildContest } from './atlasPlaces/place-concours-antokiba'
import { build as buildBeach, buildBeachHouses } from './atlasPlaces/plage-biscuit-bara'
import {
  buildBayRipples,
  buildPier,
  buildVessel,
} from '@black-whale/island-kit/three/atlasPlaces/port-de-sortie'
import { build as buildGing } from './atlasPlaces/promontoire-ging'
import { build as buildHisokaBank } from './atlasPlaces/rive-hisoka'
import { build as buildRiver, buildRiversideLighthouseView } from './atlasPlaces/rive-tsezguerra'
import { buildPrairieDetails } from './atlasPlaces/shiso'
import { build as buildTerrace } from './atlasPlaces/terrasse-rubicuta'
import { build as buildBandits } from '@black-whale/island-kit/three/atlasPlaces/village-des-faux-bandits'
import { build as buildDuelGround, buildShaft } from './atlasPlaces/sites-des-duels'
import { build as buildRocks } from '@black-whale/island-kit/three/atlasPlaces/zone-rocheuse'
import { foundationHeight, lakeLevel, oceanLevel, worldPoint } from './terrainSurface'

const views: Record<string, () => THREE.Group> = {
  '11': buildPrairieDetails,
  '14': () => buildForest(true),
  '15': () => buildBandits(true, true),
  '16': () => buildRocks(true),
  '33': () => buildContest(true, true),
  '38': () => buildTerrace(true, true),
  '47': () => buildCamp(true),
  '69': () => buildHisokaBank(true),
  '71': () => buildRiver(true),
  '79': () => buildChase(true),
  '86': () => buildGing(true),
}

function shapeBeachSurface(mesh: THREE.Mesh, center: THREE.Vector3, scale: number) {
  const positions = mesh.geometry.attributes.position
  const aboveWater = new Uint8Array(positions.count)
  for (let index = 0; index < positions.count; index++) {
    const x = center.x + positions.getZ(index) * scale
    const z = center.z - positions.getX(index) * scale
    const point = groundPoint(x, z)
    aboveWater[index] = Number(coastDistance(point) > 0.08)
    positions.setXYZ(index, x, foundationHeight(point) + 0.033, z)
  }
  const index = mesh.geometry.index
  if (index) {
    const keep = []
    for (let cursor = 0; cursor < index.count; cursor += 3) {
      const a = index.getX(cursor),
        b = index.getX(cursor + 1),
        c = index.getX(cursor + 2)
      if (aboveWater[a] && aboveWater[b] && aboveWater[c]) keep.push(a, b, c)
    }
    mesh.geometry.setIndex(keep)
  }
  positions.needsUpdate = true
  mesh.geometry.computeVertexNormals()
}

function addBeach(group: THREE.Group) {
  const beach = buildBeach(true)
  const center = worldPoint(worldSites.get('82')!, 0)
  const scale = 0.52
  for (const mesh of [...beach.children]) {
    if (!(mesh instanceof THREE.Mesh)) continue
    if (mesh.name !== 'Surface modelée de la plage') {
      const point = groundPoint(
        center.x + mesh.position.z * scale,
        center.z - mesh.position.x * scale,
      )
      if (coastDistance(point) < 0.15) {
        const beachEntry = worldSites.get('82')!
        for (let step = 0; step < 16 && coastDistance(point) < 0.15; step++) {
          point.x += (beachEntry.x - point.x) * 0.22
          point.y += (beachEntry.y - point.y) * 0.22
        }
      }
      mesh.position.copy(worldPoint(point, foundationHeight(point) + 0.036))
      mesh.scale.multiplyScalar(scale)
      continue
    }

    shapeBeachSurface(mesh, center, scale)
  }
  const houses = buildBeachHouses()
  houses.position.copy(worldPoint(offset(worldSites.get('82')!, -1.75, -0.5)))
  houses.rotation.y = Math.PI / 2
  houses.scale.setScalar(0.52)
  group.add(markAtlasModel(beach, '82'), markAtlasModel(houses, '82'))
}

function lakeBank(group: THREE.Group) {
  const bank = buildLake(true)
  const scale = groundScale / 0.72
  const origin = worldPoint(mapPoint([369, 539]), 0)
  for (const mesh of bank.children) {
    if (mesh instanceof THREE.LineSegments) {
      mesh.position.copy(origin)
      mesh.position.y = lakeLevel + 0.028 + 0.22 * scale
      mesh.scale.setScalar(scale)
      continue
    }
    if (!(mesh instanceof THREE.Mesh)) continue
    if (mesh.geometry.type === 'ShapeGeometry') {
      const positions = mesh.geometry.attributes.position
      for (let index = 0; index < positions.count; index++) {
        const x = positions.getX(index) * scale + origin.x
        const z = positions.getZ(index) * scale + origin.z
        positions.setXYZ(index, x, foundationHeight(groundPoint(x, z)) + 0.045, z)
      }
      positions.needsUpdate = true
      mesh.geometry.computeVertexNormals()
      mesh.position.set(0, 0, 0)
      continue
    }
    const x = mesh.position.x * scale + origin.x
    const z = mesh.position.z * scale + origin.z
    mesh.position.set(x, foundationHeight(groundPoint(x, z)) + mesh.position.y * scale, z)
    mesh.scale.multiplyScalar(scale)
  }
  clearInteriorSpace(bank, '17')
  group.add(markAtlasModel(bank, '17'))
}

function markers(group: THREE.Group) {
  for (const [index, { point }] of localLandmarks.filter(({ entry }) => entry === '44').entries()) {
    const volume: AtlasVolume =
      index === 0 ? [2.6, -0.005, -3, 7.4, 1.1, 2] : [-7.7, -0.005, -2.2, -2.9, 1.1, 2.7]
    const stop = fitAtlasPiece(atlasSection(buildHalts(), volume), [1.7, 0.49, 1.7])
    const position = point === firstHalt ? firstHaltRestArea : offset(point, -1.68, 0.6)
    stop.position.copy(worldPoint(position))
    group.add(markAtlasModel(stop, '44'))
  }
  const pavers = new THREE.Group()
  pavers.name = 'Balisage des deux haltes'
  const first = worldPoint(firstHalt, 0)
  const second = worldPoint(secondHalt, 0)

  function addHaltPavers() {
    for (const part of [...buildHalts().children]) {
      if (part.name !== 'Pavé du chemin des haltes') continue
      const along = (part.position.x + 5.3) / 10.3
      const from = along < 0 ? second : first
      const to = along < 0 ? first : second
      const point =
        along < 0
          ? groundPoint(from.x + (along + 0.53) * 7.5, from.z + 0.35)
          : along > 1
            ? groundPoint(from.x + (along - 1) * 7.5 + 0.4, from.z)
            : groundPoint(to.x + (from.x - to.x) * along + 2.45, to.z + (from.z - to.z) * along)
      part.position.copy(worldPoint(point, foundationHeight(point) + 0.01))
      part.rotation.y =
        along < 0 || along > 1 ? 0 : -Math.atan2(first.z - second.z, first.x - second.x)
      pavers.add(part)
    }
    group.add(markAtlasModel(pavers, '44'))
  }
  addHaltPavers()

  for (const { entry, point } of localLandmarks.filter(({ entry }) =>
    entry.startsWith('repere-'),
  )) {
    const kit = atlasKit()
    const positions = entry === 'repere-s' ? [-0.48, 0.48] : [0]
    for (const x of positions) {
      kit.box('#7d6b58', [0.55, 0.62, 0.48], [x, 0.31, 0])
      kit.gable('#ad9773', [0.61, 0.22, 0.54], [x, 0.62, 0])
    }
    kit.root.name = 'Repères anonymes du chapitre 134'
    kit.root.position.copy(worldPoint(offset(point, 0, 0.75)))
    group.add(markAtlasModel(kit.root, entry))
  }
}

function pit(group: THREE.Group) {
  const clearing = buildDuelGround(true)
  clearing.scale.setScalar(0.5)
  clearing.position.copy(worldPoint(duelPit))
  clearing.position.y += 1.75
  group.add(markAtlasModel(clearing, '80'))
  const shaft = buildShaft()
  // Keep the atlas rock face on the flank of the playable, shallow floor.
  const rockFace = fitAtlasPiece(shaft, [4.3, 2.12, 3.75])
  const lip = offset(duelPit, 0, -1.55)
  rockFace.position.copy(worldPoint(lip, foundationHeight(duelPit) + 0.07))
  rockFace.rotation.y = Math.PI
  group.add(markAtlasModel(rockFace, '80'))
}

function westernPort(group: THREE.Group) {
  const { edge, height } = dock()
  const pier = buildPier()
  pier.name = 'Jetée dallée du port de sortie'
  pier.position.copy(worldPoint(offset(edge, 1.32, 0), height))
  pier.rotation.y = -Math.PI / 2
  pier.scale.set(0.25, 1, 0.335)

  const waves = buildBayRipples()
  waves.position.copy(worldPoint(offset(portWater, -4.6, -2.3), oceanLevel + 0.34))
  waves.scale.setScalar(0.52)

  const boat = buildVessel()
  boat.position.set(0, 0, 0)
  const vessel = fitAtlasPiece(boat, [7.2, 4.3, 1.52])
  vessel.position.copy(worldPoint(offset(portWater, -1.4, 2.8), oceanLevel - 0.42))
  vessel.rotation.y = Math.PI * 0.54

  for (const part of [pier, waves, vessel]) group.add(markAtlasModel(part, '19'))
}

export function addAtlasGroundModels(group: THREE.Group) {
  group.add(markAtlasModel(buildLiveNickes(), nickes.entry))
  for (const patch of atlasGroundPatches) {
    const source = views[patch.entry]()
    const model = fitAtlasPiece(source, [...patch.size], patch.entry === '14' ? 0 : undefined)
    for (const part of [...source.children]) if (part.userData.closedShell) part.removeFromParent()
    model.position.copy(worldPoint(atlasPatchPoint(patch)))
    model.position.y += 0.02
    clearInteriorSpace(model, patch.entry)
    if (patch.entry === '11') group.add(markAtlasModel(model, '11', '76'))
    else group.add(markAtlasModel(model, patch.entry))
  }

  const lighthouseView = fitAtlasPiece(buildRiversideLighthouseView(), [1.32, 0.79, 0.84])
  const viewpoint = offset(worldSites.get('71')!, -1.32, -0.65)
  lighthouseView.position.copy(worldPoint(viewpoint))
  lighthouseView.rotation.y = -0.37
  group.add(markAtlasModel(lighthouseView, '71'))

  westernPort(group)
  const gate = buildWalkableAiaiGate()
  gate.scale.setScalar(aiaiGateScale)
  gate.position.copy(worldPoint(aiaiGateCenter))
  const { approach, skyline } = buildAiaiOutskirts()
  approach.scale.setScalar(0.43)
  approach.position.copy(worldPoint(offset(aiaiGateCenter, 10.1, 5.2)))
  skyline.scale.setScalar(0.41)
  skyline.position.copy(worldPoint(offset(aiaiGateCenter, 11.6, -1.4)))
  group.add(
    markAtlasModel(gate, '23', '73'),
    markAtlasModel(approach, '73'),
    markAtlasModel(skyline, '73'),
  )
  addAtlasDistricts(group)
  lakeBank(group)
  addBeach(group)
  markers(group)
  pit(group)
}
