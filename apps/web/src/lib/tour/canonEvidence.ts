import type { Mesh, Object3D } from 'three'
import { detailTagRangesOf, type TourDetailTag } from './detailTag'
import type { TierRoomView } from './TierView'
import type { Provenance, Space, Structure } from '@black-whale/scene-kit/tour/types'
import { structureFootprint } from './geometry'

export const evidenceInk: Record<Provenance, string> = {
  panel: '#69dfc3',
  plan: '#f5c46e',
  map: '#aca0ff',
  inferred: '#88a5c1',
}
export function modelParts(space: Space, items: Structure[], strict: boolean) {
  return items
    .filter((s) => s.spaceId === space.id && (!strict || s.provenance === 'panel'))
    .map((item) => ({
      item,
      outline: structureFootprint(item),
      bottom: item.base,
      top: item.base + item.height,
    }))
}
const alternatives = new WeakMap<Object3D, TourDetailTag>()
export function unverifiedSurface(object: Object3D) {
  return alternatives.get(object) ?? null
}
function fallback(spaceId: string, kind: 'decor' | 'door', index: number): TourDetailTag {
  const door = kind === 'door'
  return {
    id: 'unverified:' + spaceId + ':' + kind + ':' + index,
    spaceId,
    name: door ? 'Door finish' : 'Modelled detail',
    nameFr: door ? 'Habillage de porte' : 'Détail modélisé',
    provenance: 'inferred',
    reconstructionRole: 'functional-reconstruction',
    source: 'No separate evidence for this surface. Its appearance is interpretive.',
    sourceFr:
      'Cette surface ne possède pas de référence individuelle. Son aspect reste une interprétation.',
  }
}
/** Keep the original triangle ranges intact. Never infer evidence from the room. */
export function indexSurfaces(room: TierRoomView) {
  for (const kind of ['decor', 'door'] as const) {
    const root = kind === 'decor' ? room.details : room.doors
    let i = 0
    root?.traverse((o) => {
      const mesh = o as Mesh
      if (!mesh.isMesh) return
      const faces = (mesh.geometry.index ?? mesh.geometry.getAttribute('position')).count / 3
      const tagged = detailTagRangesOf(o).reduce((sum, r) => sum + r.count, 0)
      if (tagged < faces) alternatives.set(o, fallback(room.spaceId, kind, ++i))
    })
  }
}
