import * as THREE from 'three'
import { localLandmarks, type LocalLandmark } from '@black-whale/island-kit/localLandmarks'
import { firstHalt, groundPoint } from '@black-whale/island-kit/geography'
import { firstHaltRestArea, offset, shisoTower } from '@black-whale/island-kit/placeLayout'
import { coastDistance } from '../terrainField'
import { continuousModels } from '../terrainModels'
import { belongsTo, inhabitedBuildings } from '../worldBuildings'
import { addAtlasGroundModels } from './atlasGroundModels'
import { buildAiaiTrailScenery } from './aiaiTrailScenery'
import { clearInteriorSpace } from './clearInteriorSpace'
import { buildWolfTrailForest } from './wolfTrailForest'
import { buildDoriasTrailScenery } from './doriasTrailScenery'
import { buildBunzenTrailScenery } from './bunzenTrailScenery'
import { buildLimeiroTrailScenery, buildLimeiroWestTrailScenery } from './limeiroTrailScenery'
import { buildMasadoraTrailScenery } from './masadoraTrailScenery'
import { buildSoufrabiCoastScenery } from './soufrabiCoastScenery'
import { markAtlasModel } from './atlasPlacement'
import { build as buildVillage } from './atlasPlaces/bourg-abandonne'
import { build as buildCanyon } from './atlasPlaces/canyon-soufrabi'
import { build as buildRitual } from './atlasPlaces/clairiere-abengane'
import { build as buildBinolt } from './atlasPlaces/cuvette-binolt'
import { build as buildForest } from './atlasPlaces/foret-loups'
import { build as buildHamlet } from './atlasPlaces/hameau-killua-sub'
import { build as buildGalleries } from './atlasPlaces/galerie-entrainement'
import { build as buildAiaiEdge } from './atlasPlaces/lisiere-aiai'
import { build as buildEdge } from './atlasPlaces/lisiere-masadora'
import { build as buildPracticeWall } from './atlasPlaces/paroi-entrainement'
import { buildLookoutEquipment } from './atlasPlaces/poste-goreinu'
import { build as buildMeeting } from './atlasPlaces/reunion-contre-genthru'
import { build as buildQuiz } from './atlasPlaces/terrain-quiz'
import { build as buildTurrets } from './atlasPlaces/tourelles-dorias'
import { box, guideSign } from '@black-whale/island-kit/three/props'
import { foundationHeight, worldPoint } from './terrainSurface'

const wood = new THREE.MeshStandardMaterial({ color: '#78604a', roughness: 0.93 })

type Feature = { group: THREE.Group; landmark: LocalLandmark }

function shelter({ group, landmark }: Feature) {
  const anchor =
    landmark.point === firstHalt ? firstHaltRestArea : offset(landmark.point, -1.75, -0.9)
  const { x, y, z } = worldPoint(anchor)
  const width = landmark.point === firstHalt ? 1.1 : 1.65
  const covered = new THREE.Mesh(new THREE.CylinderGeometry(0, width, 1.05, 4), wood)
  covered.rotation.y = Math.PI / 4
  covered.position.set(x, y + 1.9, z)
  group.add(covered)
  for (const side of [-1, 1]) {
    group.add(box([0.19, 1.5, 0.19], wood, [x + side * 1.05, y + 0.73, z]))
  }
  group.add(box([1.7, 0.18, 0.58], wood, [x, y + 0.43, z - 0.42]))
}

function hamlet({ group, landmark }: Feature) {
  const surroundings = buildHamlet(true)
  surroundings.position.copy(worldPoint(landmark.point))
  surroundings.scale.setScalar(0.85)
  group.add(markAtlasModel(surroundings, '83'))
}

function addModels(group: THREE.Group) {
  const scope = worldPoint(shisoTower).sub(worldPoint(continuousModels.goreinu.center))
  const models = [
    ['41', continuousModels.binolt, buildBinolt()],
    ['43', continuousModels.village, buildVillage(true)],
    ['45', continuousModels.galleries, buildGalleries(true)],
    ['46', continuousModels.practiceWall, buildPracticeWall(true)],
    ['49', continuousModels.masadoraEdge, buildEdge(true)],
    ['53', continuousModels.wolfForest, buildForest(true)],
    ['56', continuousModels.ritual, buildRitual(true)],
    ['58', continuousModels.doriasTurrets, buildTurrets(true)],
    ['63', continuousModels.meeting, buildMeeting()],
    ['77', continuousModels.goreinu, buildLookoutEquipment(Math.atan2(scope.z, scope.x))],
    ['78', continuousModels.soufrabiCanyon, buildCanyon()],
    ['81', continuousModels.aiaiEdge, buildAiaiEdge(true)],
    ['84', continuousModels.quiz, buildQuiz(true)],
  ] as const
  for (const [entry, { center, scale }, model] of models) {
    model.position.copy(worldPoint(center))
    model.position.y += 0.045
    model.scale.setScalar(scale)
    if (entry === '53') groundAtlasTrees(model, model.children, 0.12)
    if (entry === '77') groundAtlasTrees(model, model.children[0].children)
    clearInteriorSpace(model, entry)
    group.add(markAtlasModel(model, entry))
  }
}

function groundAtlasTrees(forest: THREE.Group, candidates: THREE.Object3D[], rootDepth = 0) {
  forest.updateMatrixWorld(true)
  const trees = new Map<object, THREE.Object3D[]>()
  for (const piece of candidates) {
    const tree = piece.userData.vegetation
    if (!tree) continue
    const set = trees.get(tree) ?? []
    set.push(piece)
    trees.set(tree, set)
  }

  function settleTreeClusters() {
    for (const parts of trees.values()) {
      const trunk = parts[0]
      const base = trunk.getWorldPosition(new THREE.Vector3())
      const crown = new THREE.Box3()
      for (const part of parts) crown.expandByObject(part)
      const center = crown.getCenter(new THREE.Vector3())
      const size = crown.getSize(new THREE.Vector3())
      const radius = Math.max(size.x, size.z) / 2
      let dx = 0
      let dz = 0
      const fits = (x: number, z: number) => {
        const point = groundPoint(center.x + x, center.z + z)
        return (
          coastDistance(point) > 0.8 &&
          !inhabitedBuildings.some((site) => belongsTo(site, point, radius + 0.2))
        )
      }
      if (!fits(0, 0)) {
        // Move the entire tree together, including its exposed roots.
        search: for (const distance of [2.4, 4.8, 7.2, 9.6, 12]) {
          for (let direction = 0; direction < 12; direction++) {
            const angle = (direction * Math.PI) / 6
            const x = Math.cos(angle) * distance
            const z = Math.sin(angle) * distance
            if (!fits(x, z)) continue
            dx = x
            dz = z
            break search
          }
        }
      }
      const floor = foundationHeight(groundPoint(base.x + dx, base.z + dz))
      const level = floor - base.y
      for (const part of parts) {
        const position = part.getWorldPosition(new THREE.Vector3())
        position.add(new THREE.Vector3(dx, level, dz))
        part.position.copy(part.parent!.worldToLocal(position))
        part.position.y -= rootDepth
      }
    }
  }
  settleTreeClusters()
}

function clearVegetationFromBuildings(group: THREE.Group) {
  const parts: THREE.Object3D[] = []
  const obstructingTrees = new Set<object>()
  const bounds = new THREE.Box3()
  const center = new THREE.Vector3()
  const size = new THREE.Vector3()
  group.updateMatrixWorld(true)
  group.traverse((part) => {
    const tree = part.userData.vegetation
    if (!tree) return
    parts.push(part)
    bounds.setFromObject(part).getCenter(center)
    bounds.getSize(size)
    const point = groundPoint(center.x, center.z)
    const radius = Math.max(size.x, size.z) / 2
    if (inhabitedBuildings.some((site) => belongsTo(site, point, radius)))
      obstructingTrees.add(tree)
  })
  for (const part of parts) {
    if (obstructingTrees.has(part.userData.vegetation)) part.visible = false
  }
}

function landmarkSignPoint({ entry, point }: LocalLandmark) {
  if (point === firstHalt) return offset(firstHaltRestArea, 0, 0.65)
  if (entry === '48') return offset(point, 5.48, 0.76)
  if (entry === '55') return offset(point, 4.1, 1.35)
  return offset(point, 1.22, 0.9)
}

export function makeLocalScenery(scene: THREE.Scene) {
  const group = new THREE.Group()
  addModels(group)
  addAtlasGroundModels(group)
  const prairie = group.children.find((part) => part.userData.atlasEntries?.includes('11'))
  if (prairie instanceof THREE.Group) groundAtlasTrees(prairie, prairie.children[0].children)
  clearVegetationFromBuildings(group)
  const wolfTrail = buildWolfTrailForest()
  clearInteriorSpace(wolfTrail, '53')
  group.add(markAtlasModel(wolfTrail, '53'), markAtlasModel(buildDoriasTrailScenery(), '58'))
  group.add(markAtlasModel(buildAiaiTrailScenery(), '23', '73'))
  group.add(markAtlasModel(buildSoufrabiCoastScenery(), '22'))
  group.add(markAtlasModel(buildLimeiroTrailScenery(), '24'))
  group.add(markAtlasModel(buildLimeiroWestTrailScenery(), '24'))
  group.add(markAtlasModel(buildMasadoraTrailScenery(), '18', '51'))
  group.add(markAtlasModel(buildBunzenTrailScenery(), '20', '55'))
  for (const landmark of localLandmarks) {
    if (coastDistance(landmark.point) < 0.2) continue
    if (landmark.feature === 'shelter') shelter({ group, landmark })
    if (landmark.feature === 'hamlet') hamlet({ group, landmark })
    const sign = guideSign({ label: landmark.label, arrow: '↑', width: 2.1, color: '#514638' })
    const signPoint = landmarkSignPoint(landmark)
    sign.position.copy(worldPoint(signPoint))
    group.add(sign)
  }
  scene.add(group)
}
