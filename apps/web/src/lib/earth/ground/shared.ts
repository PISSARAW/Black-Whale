import type { Scene } from 'three'
import type { Original } from './originals'
export type SiteBuilder = ((scene: Scene, id: number, late: boolean) => Original) & {
  cancel?: () => void
}

export function prepareSite(id: number, room = ''): Promise<SiteBuilder> | undefined {
  if (id >= 14 && id <= 18) return import('./whale/island').then((m) => m.whaleIsland)
  if ([44, 45, 46].includes(id)) return arenaSite(id, room)
}

function arenaSite(id: number, room: string): Promise<SiteBuilder> {
  return room === 'ring' || (!room && id === 45)
    ? import('./ring').then((m) => m.ring)
    : import('./heavens').then((m) => m.heavens)
}
