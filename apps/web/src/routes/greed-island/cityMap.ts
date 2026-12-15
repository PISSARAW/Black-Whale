import { waypoints } from './course'
import type { AntokibaStage } from './antokibaSave'
import {
  buildingEntries,
  cityBuildings,
  districtName,
  districtStyle,
  restoreBuilding,
  roomDepth,
  roomWidth,
  type BuildingId,
} from './cityPlaces'

export type CityId = 'antokiba' | 'masadora'
export type CityPose = { city: CityId; x: number; z: number; yaw: number; room?: BuildingId }
export type CityDestination = 'notice' | 'tournament' | 'trail' | 'shop'
type Landmark = {
  name: string
  x: number
  z: number
  destination?: CityDestination
  building?: BuildingId
}

export const blockSize = 100
export const roadWidth = 18
export const interactionRange = 24
export const cities: Record<
  CityId,
  {
    name: string
    halfWidth: number
    halfDepth: number
    landmarks: Landmark[]
  }
> = {
  antokiba: {
    name: 'Antokiba',
    halfWidth: 600,
    halfDepth: 500,
    landmarks: [
      { name: 'Panneau des concours', x: -34, z: 36, destination: 'notice' },
      { name: 'Place du tournoi', x: 0, z: -35, destination: 'tournament' },
      { name: 'Porte nord · Route de Masadora', x: 0, z: -475, destination: 'trail' },
      { name: 'Quartier des jardins', x: -300, z: 200 },
      { name: 'Marché d’Antokiba', x: 300, z: 0 },
      { name: 'Porte sud · Plaine du départ', x: 0, z: 465 },
    ],
  },
  masadora: {
    name: 'Masadora',
    halfWidth: 900,
    halfDepth: 700,
    landmarks: [
      { name: 'Marché de Masadora', x: 0, z: 27 },
      { name: 'Porte sud · Retour à Antokiba', x: 0, z: 675, destination: 'notice' },
      { name: 'Quartier des lanternes', x: -500, z: -200 },
      { name: 'Promenade des arcades', x: 500, z: 200 },
      { name: 'Place haute', x: 0, z: -500 },
    ],
  },
}

export function cityAccess(stage: AntokibaStage, distance: number): CityPose | null {
  if (stage === 'masadoraShop') {
    return enterCityBuilding('spellShop')
  }
  if (stage === 'masadoraTrail' && distance >= waypoints.masadora) {
    return { city: 'masadora', x: 0, z: 660, yaw: 0 }
  }
  if (
    stage === 'complete' ||
    stage === 'town' ||
    (stage === 'plain' && distance >= waypoints.town)
  ) {
    return { city: 'antokiba', x: 0, z: distance >= waypoints.square ? -16 : 54, yaw: 0 }
  }
  return null
}

function finiteCoordinate(n: unknown): n is number {
  return typeof n === 'number' && Number.isFinite(n)
}

export function restoreCityPose(value: unknown): CityPose | null {
  if (!value || typeof value !== 'object') return null
  const { city, x, z, yaw, room } = value as Partial<CityPose>
  if (city !== 'antokiba' && city !== 'masadora') return null
  if (!finiteCoordinate(x) || !finiteCoordinate(z) || !finiteCoordinate(yaw)) return null
  const building = restoreBuilding(room, city)
  const { halfWidth, halfDepth } = building
    ? { halfWidth: roomWidth / 2, halfDepth: roomDepth / 2 }
    : cities[city]
  return {
    city,
    ...(building ? { room: building } : {}),
    x: Math.max(-halfWidth + 0.7, Math.min(halfWidth - 0.7, x)),
    z: Math.max(-halfDepth + 0.7, Math.min(halfDepth - 0.7, z)),
    yaw: yaw % (Math.PI * 2),
  }
}

export function cityLandmarks(pose: CityPose) {
  const landmarks: Landmark[] = [
    ...cities[pose.city].landmarks,
    ...buildingEntries
      .filter(([, building]) => building.city === pose.city)
      .map(([id, building]) => ({
        name: building.name,
        x: building.x,
        z: building.z,
        building: id,
      })),
  ]
  return landmarks
    .map((landmark) => ({
      ...landmark,
      distance: Math.hypot(landmark.x - pose.x, landmark.z - pose.z),
    }))
    .sort((a, b) => a.distance - b.distance)
}

export function cityDistrict(pose: CityPose) {
  return districtName(districtStyle(pose.city, pose.x, pose.z))
}

export function enterCityBuilding(room: BuildingId): CityPose {
  return { city: cityBuildings[room].city, room, x: 0, z: 10, yaw: 0 }
}

export function exitCityBuilding(room: BuildingId): CityPose {
  const { city, x, z } = cityBuildings[room]
  return { city, x, z: z + 5, yaw: Math.PI }
}
