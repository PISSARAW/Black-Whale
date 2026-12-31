import { sectorName } from '../terrain'
import type { Scene } from 'three'
import type { Original } from './originals'
export type SiteBuilder = ((scene: Scene, id: number, late: boolean) => Original) & {
  cancel?: () => void
}

// Keep the ship blueprint and the stadium crowd out of unrelated destinations.
export function prepareSite(id: number, room = '', free = true): Promise<SiteBuilder> | undefined {
  if (room === 'market') return import('./market/site').then((m) => m.marketSite)
  if (greedPlace(id)) return import('./greed/site').then((m) => m.greedSite)
  if (sectorName(id)) return import('./sectors/site').then((m) => m.sectorSite)
  if (expeditionPlace(id)) return import('./expedition/site').then((m) => m.expeditionSite)
  return urbanSite(id, room, free)
}
function urbanSite(id: number, room: string, free: boolean): Promise<SiteBuilder> | undefined {
  if (id === 60 && room) return import('./meteorVisit').then((m) => m.meteorVisit(room))
  if ([114, 115, 116, 117].includes(id))
    return import('./ship').then((m) => (scene) => m.shipSite(scene, id, free))
  if ([44, 45, 46].includes(id)) return arenaSite(id, room)
  return extra(id)
}

function worldPlace(id: number) {
  return id >= 1 && id <= 13
}

function greedPlace(id: number) {
  return id >= 66 && id <= 81
}

function expeditionPlace(id: number) {
  return (id >= 109 && id <= 113) || (id >= 118 && id <= 127)
}

function antPlace(id: number) {
  return (id >= 82 && id <= 102) || id === 130 || (id >= 132 && id <= 147)
}

function yorkPlace(id: number) {
  return (id >= 148 && id <= 152) || (id >= 47 && id <= 59) || [128, 129].includes(id)
}

function district(id: number): Promise<SiteBuilder> | undefined {
  if (id === 61) return import('./meteor/church').then((m) => m.church)
  if (worldPlace(id)) return import('./world/site').then((m) => m.worldSite)
  if (id >= 103 && id <= 108) return import('./election/site').then((m) => m.electionSite)
  if (antPlace(id)) return import('./ants/site').then((m) => m.antSite)
  if (yorkPlace(id)) return yorkBuilder(id)
  if (estatePlace(id)) return import('./zoldik/site').then((m) => m.estateSite)
  if (examPlace(id)) return import('./exam/site').then((m) => m.examSite)
  if ([14, 15, 16, 17, 18].includes(id)) return import('./whale/island').then((m) => m.whaleIsland)
}

function arenaSite(id: number, room: string): Promise<SiteBuilder> {
  return room === 'ring' || (!room && id === 45)
    ? import('./ring').then((m) => m.ring)
    : import('./heavens').then((m) => m.heavens)
}

function examPlace(id: number) {
  return id >= 19 && id <= 33
}

function estatePlace(id: number) {
  return id >= 34 && id <= 43
}

function yorkBuilder(id: number) {
  return id >= 148
    ? import('./york/railway').then((m) => m.railwaySite)
    : import('./york/site').then((m) => m.yorkSite)
}

function extra(id: number) {
  if (id >= 153 && id <= 185) return import('./atlas/site').then((m) => m.atlasSite)
  return district(id)
}
