import {
  antokiba,
  aspect,
  bunzenGateCenter,
  masadora,
  rubicuta,
  soufrabi,
  type Point,
} from '@black-whale/island-kit/geography'
import { atlasDistrictObstacle } from './three/atlasDistrictCollisions'
import { shelterObstacle } from './conicalShelters'
export { shelterSites } from './conicalShelters'
import { offset } from '@black-whale/island-kit/placeLayout'
import { nickes } from '@black-whale/island-kit/narrativeInteriors'
import { localLandmarks } from '@black-whale/island-kit/localLandmarks'
import { bunzenVergeTrees } from './bunzenApproach'
import { limeiroTrailCart } from './limeiroApproach'
import { masadoraTrailTrees } from './masadoraApproach'
import {
  aiaiGateCenter,
  aiaiGateScale,
  atlasGroundPatches,
  atlasPatchPoint,
} from './atlasGroundLayout'

import { wolfTrailTrees } from './wolfTrailTrees'
import { doriasTrailTrees } from './doriasTrailDetails'
import { aiaiTrailTrees } from './aiaiPromenade'
import { shisoMarketPier, shisoMarketPosts } from './shisoTrailEntry'

export const rubicutaScale = 0.72
export const antokibaTowerScale = 0.72
export const antokibaTowerCenter = offset(antokiba, 10.1, -8.5)
export const fountainCenter = offset(soufrabi, -1.4, -2.4)
export { bunzenGateCenter }

function landmarkPoint(entry: string) {
  return localLandmarks.find((landmark) => landmark.entry === entry)!.point
}

export const continuousModels = {
  binolt: { center: landmarkPoint('41'), scale: 0.225, halfWidth: 5.7, halfDepth: 5 },
  village: { center: landmarkPoint('43'), scale: 0.61, halfWidth: 4.65, halfDepth: 6 },
  galleries: { center: landmarkPoint('45'), scale: 0.95, halfWidth: 3.8, halfDepth: 3.6 },
  practiceWall: {
    center: offset(landmarkPoint('46'), 0, -2.25),
    scale: 0.41,
    halfWidth: 3.6,
    halfDepth: 2,
  },
  masadoraEdge: { center: landmarkPoint('49'), scale: 0.39, halfWidth: 4, halfDepth: 3.8 },
  wolfForest: { center: landmarkPoint('53'), scale: 0.46, halfWidth: 5.6, halfDepth: 7 },
  ritual: { center: landmarkPoint('56'), scale: 0.58, halfWidth: 5.8, halfDepth: 5.4 },
  doriasTurrets: {
    center: offset(landmarkPoint('58'), 0.95, 0),
    scale: 0.48,
    halfWidth: 5.8,
    halfDepth: 5.7,
  },
  meeting: { center: landmarkPoint('63'), scale: 0.12, halfWidth: 2.3, halfDepth: 3 },
  goreinu: {
    center: offset(landmarkPoint('77'), -0.95, -0.85),
    scale: 0.78,
    halfWidth: 1.6,
    halfDepth: 1.5,
  },
  soufrabiCanyon: { center: landmarkPoint('78'), scale: 0.46, halfWidth: 7.2, halfDepth: 9.7 },
  aiaiEdge: { center: landmarkPoint('81'), scale: 0.36, halfWidth: 4.7, halfDepth: 4.7 },
  quiz: { center: landmarkPoint('84'), scale: 0.35, halfWidth: 4.8, halfDepth: 3.8 },
}

export const nickesModelPad = {
  center: offset(nickes.center, 0, (nickes.rear + nickes.approach) / 2),
  halfWidth: 7.35,
  halfDepth: (nickes.approach - nickes.rear) / 2 + 0.6,
}

export const modelPads = [
  { center: rubicuta, halfWidth: 9.7, halfDepth: 7.3 },
  { center: antokibaTowerCenter, halfWidth: 3.45, halfDepth: 3.7 },
  { center: masadora, halfWidth: 3.55, halfDepth: 3.9 },
  { center: fountainCenter, halfWidth: 2.8, halfDepth: 2.8 },
  nickesModelPad,
  ...Object.values(continuousModels),
]

export function insideTrainingGallery(point: Point) {
  const { center } = continuousModels.galleries
  return Math.abs(point.x - center.x) < 1.05 && Math.abs(point.y - center.y) < 2.76 * aspect
}

function obstruction({
  center,
  x,
  z,
  width,
  depth,
  height,
}: {
  center: Point
  x: number
  z: number
  width: number
  depth: number
  height: number
}) {
  return { center: offset(center, x, z), width, depth, height }
}

const { galleries, practiceWall, meeting, soufrabiCanyon, goreinu } = continuousModels
const footprints = [
  limeiroTrailCart,
  ...[...doriasTrailTrees, ...aiaiTrailTrees, ...masadoraTrailTrees, ...bunzenVergeTrees].map(
    ({ center, height }) => ({
      center,
      width: 0.42,
      depth: 0.42,
      height,
    }),
  ),
  ...shisoMarketPosts.map((center) => ({ center, ...shisoMarketPier })),
  ...wolfTrailTrees.map(({ center, radius, height }) => ({
    center,
    width: radius * 2,
    depth: radius * 2,
    height,
  })),
  ...atlasGroundPatches.flatMap((patch) =>
    'solid' in patch && patch.solid
      ? [
          {
            center: atlasPatchPoint(patch),
            width: patch.size[0],
            height: patch.size[1],
            depth: patch.size[2],
          },
        ]
      : [],
  ),
  ...[-1, 1].flatMap((side) => [
    obstruction({
      center: aiaiGateCenter,
      x: side * 5.25 * aiaiGateScale,
      z: 3.65 * aiaiGateScale,
      width: 7.7 * aiaiGateScale,
      depth: 0.96 * aiaiGateScale,
      height: 2.7,
    }),
    obstruction({
      center: galleries.center,
      x: 2.0 * side,
      z: 0,
      width: 1.65,
      depth: 4.9,
      height: 3.2,
    }),
    obstruction({
      center: soufrabiCanyon.center,
      x: 4.85 * side,
      z: 0.2,
      width: 1.8,
      depth: 11.6,
      height: 2.8,
    }),
    obstruction({
      center: meeting.center,
      x: 1.8 * side,
      z: -0.12,
      width: 0.47,
      depth: 3,
      height: 1.1,
    }),
  ]),
  obstruction({ center: practiceWall.center, x: 0, z: -0.5, width: 6.35, depth: 0.7, height: 3 }),
  obstruction({
    center: galleries.center,
    x: -9.75,
    z: -1.75,
    width: 4.65,
    depth: 6.6,
    height: 3.2,
  }),
  obstruction({ center: galleries.center, x: 8.3, z: 2.45, width: 1.2, depth: 2.45, height: 1.9 }),
  obstruction({ center: goreinu.center, x: 0, z: 0, width: 0.62, depth: 0.62, height: 1.4 }),
  ...[-2.7, 2.7].map((x) => ({
    center: offset(bunzenGateCenter, x, 0),
    width: 0.86,
    depth: 0.74,
    height: 3.65,
  })),
  {
    center: offset(rubicuta, 0, 3.42 * rubicutaScale),
    width: 25.2 * rubicutaScale,
    depth: 0.68 * rubicutaScale,
    height: 0.7 * rubicutaScale,
  },
  {
    center: offset(rubicuta, -8.02 * rubicutaScale, 2.64 * rubicutaScale),
    width: 0.52,
    depth: 0.52,
    height: 3.2,
  },
]

export function terrainModelObstacle(point: Point) {
  let height = Math.max(atlasDistrictObstacle(point), shelterObstacle(point))
  if (Math.hypot(point.x - fountainCenter.x, (point.y - fountainCenter.y) / aspect) < 1.77) {
    height = Math.max(height, 0.42)
  }
  for (const patch of footprints) {
    if (
      Math.abs(point.x - patch.center.x) <= (patch.width + 0.35) / 2 &&
      Math.abs(point.y - patch.center.y) <= ((patch.depth + 0.35) * aspect) / 2
    ) {
      height = Math.max(height, patch.height)
    }
  }
  const { center, scale } = continuousModels.binolt
  const x = (point.x - center.x) / scale
  const z = (point.y - center.y) / (aspect * scale)
  const radius = Math.hypot(x, z / 0.86)
  if (radius > 16.4 && radius < 23.8 && Math.abs(Math.atan2(x, -z / 0.86)) < 2.18) {
    height = Math.max(height, 1.9)
  }
  return height
}
