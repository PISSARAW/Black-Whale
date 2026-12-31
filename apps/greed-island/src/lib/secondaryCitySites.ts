import type { Group } from 'three'
import {
  aiaiGateCenter,
  aiaiGateScale,
  atlasGroundPatches,
  atlasPatchPoint,
} from './atlasGroundLayout'
import type { HomeSite } from './atlasHomeSites'
import { masadora, type Point } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { bunzenGateCenter, continuousModels } from './terrainModels'
import { worldSites } from '@black-whale/island-kit/worldPassages'
import { atlasHouses } from '@black-whale/island-kit/three/atlasHouseRegistry'
import { buildAiaiOutskirts, buildWalkableAiaiGate } from './three/atlasPlaces/approche-aiai'
import { buildParvisSurroundings } from './three/atlasPlaces/parvis-masadora'
import { buildBeachHouses } from './three/atlasPlaces/plage-biscuit-bara'
import { build as buildTerrace } from './three/atlasPlaces/terrasse-rubicuta'
import { build as buildTurrets } from './three/atlasPlaces/tourelles-dorias'
import { build as buildAbandonedVillage } from './three/atlasPlaces/bourg-abandonne'
import { build as buildBanditVillage } from '@black-whale/island-kit/three/atlasPlaces/village-des-faux-bandits'
import { buildGate } from './three/atlasPlaces/entree-bunzen'
import { build as buildAiaiEdge } from './three/atlasPlaces/lisiere-aiai'
import { build as buildContest } from './three/atlasPlaces/place-concours-antokiba'
import { stiltHutLayout } from './three/atlasPlaces/hameau-killua-sub'
import { fitAtlasPiece } from './three/atlasPlacement'

type Placement = { name: string; town: string; center: Point; scale: number; angle?: number }

function register(source: Group, placement: Placement): HomeSite[] {
  const { name, town, center, scale, angle = 0 } = placement
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return atlasHouses(source).map((house, index) => {
    const [x, z] = house.at
    return {
      ...house,
      point: offset(center, (x * cos + z * sin) * scale, (z * cos - x * sin) * scale),
      town,
      key: town + '-' + name + '-' + index,
      scale,
      angle: angle + (house.yaw ?? 0),
      additional: true,
    }
  })
}

function fittedSites(source: Group, entry: string, town: string): HomeSite[] {
  const patch = atlasGroundPatches.find((patch) => patch.entry === entry)!
  const fitted = fitAtlasPiece(source, [...patch.size])
  const base = atlasPatchPoint(patch)
  return atlasHouses(source).map((house, index) => ({
    ...house,
    point: offset(
      base,
      (house.at[0] + source.position.x) * fitted.scale.x,
      (house.at[1] + source.position.z) * fitted.scale.z,
    ),
    size: [
      house.size[0] * fitted.scale.x,
      house.size[1] * fitted.scale.y,
      house.size[2] * fitted.scale.z,
    ],
    town,
    key: town + '-maquette-' + entry + '-' + index,
    scale: 1,
    angle: 0,
    additional: true,
  }))
}

function stiltHuts(): HomeSite[] {
  return stiltHutLayout.map(({ x, z, scale, angle }, index) => ({
    at: [x, z],
    size: [3.15, 1.9, 2.38],
    wall: '#b8a47f',
    roof: '#867053',
    point: offset(worldSites.get('83')!, x * 0.85, z * 0.85),
    town: '22',
    key: '22-pilotis-' + index,
    scale: 0.85 * scale,
    angle,
    additional: true,
    entryRise: 2.1 * 0.85 * scale,
    use: 'home',
    shell: 'hip',
    name: 'Hutte sur pilotis',
  }))
}

function bunzenGateHomes() {
  const part = buildGate(true).children[0] as Group
  const scale = 2.7 / 3.35
  return register(part, {
    name: 'seuil',
    town: '20',
    center: offset(bunzenGateCenter, 0, part.position.z * scale),
    scale,
  })
}

export function secondaryCitySites(): HomeSite[] {
  const { approach, skyline } = buildAiaiOutskirts()
  const dorias = continuousModels.doriasTurrets
  const village = continuousModels.village
  return [
    ...register(buildWalkableAiaiGate(), {
      name: 'porte',
      town: '23',
      center: aiaiGateCenter,
      scale: aiaiGateScale,
    }),
    ...register(approach, {
      name: 'approche',
      town: '23',
      center: offset(aiaiGateCenter, 10.1, 5.2),
      scale: 0.43,
    }),
    ...register(skyline, {
      name: 'panorama',
      town: '23',
      center: offset(aiaiGateCenter, 11.6, -1.4),
      scale: 0.41,
    }),
    ...register(buildParvisSurroundings(true), {
      name: 'parvis',
      town: '18',
      center: offset(masadora, 0, -0.55),
      scale: 0.61,
    }),
    ...register(buildBeachHouses(), {
      name: 'coteau',
      town: '22',
      center: offset(worldSites.get('82')!, -1.75, -0.5),
      scale: 0.52,
      angle: Math.PI / 2,
    }),
    ...register(buildTurrets(true), {
      name: 'chemin-boise',
      town: '21',
      center: dorias.center,
      scale: dorias.scale,
    }),
    ...register(buildAbandonedVillage(true), {
      name: 'bourg',
      town: '12',
      center: village.center,
      scale: village.scale,
    }),
    ...stiltHuts(),
    ...bunzenGateHomes(),
    ...register(buildAiaiEdge(true), {
      name: 'lisiere',
      town: '23',
      center: continuousModels.aiaiEdge.center,
      scale: continuousModels.aiaiEdge.scale,
    }),
    ...fittedSites(buildContest(true, true), '33', '12'),
    ...fittedSites(buildTerrace(true, true), '38', '13'),
    ...fittedSites(buildBanditVillage(true, true), '15', '12'),
  ]
}
