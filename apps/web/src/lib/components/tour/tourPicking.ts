import { unverifiedSurface } from '$lib/tour/canonEvidence'
import type { Camera, Raycaster } from 'three'
import type { BuiltTierView } from '$lib/tour/TierView'
import type { Shown } from './apparitionBuilder'
import { detailTagAt, type TourDetailTag } from '$lib/tour/detailTag'

export function tourPicking(
  picker: Raycaster,
  camera: Camera,
  apparitions: Record<string, Shown | undefined>,
) {
  /** The `id` of the pickable thing that ray meets first, if any. */
  function whatIsUnder(
    aim: import('three').Vector2,
    accepts: (id: string, shown: Shown) => boolean = (_id, shown) => shown.pick,
  ): string | null {
    const roots: import('three').Object3D[] = []
    const owners: Record<number, string> = {}
    for (const [id, shown] of Object.entries(apparitions)) {
      if (!shown || !accepts(id, shown)) continue
      owners[shown.root.id] = id
      roots.push(shown.root)
    }
    if (!roots.length) return null
    picker.setFromCamera(aim, camera)
    for (const hit of picker.intersectObjects(roots, true)) {
      // The hit is on a face or a rim; the card is whichever group above it
      // was handed in. Walked up rather than read off the mesh, because a
      // card is several meshes and only the group has a name.
      let part: import('three').Object3D | null = hit.object
      while (part) {
        const owner = owners[part.id]
        if (owner) return owner
        part = part.parent
      }
    }
    return null
  }

  /** The sourced wall, stain or fitting under the reticle, if one was tagged. */
  function detailUnder(
    visible: BuiltTierView | null,
    aim: import('three').Vector2,
    solid: boolean,
  ): TourDetailTag | null {
    if (!visible) return null
    const roots = visible.rooms.flatMap((room) =>
      room.mesh.visible
        ? [...(room.details ? [room.details] : []), ...(room.doors ? [room.doors] : [])]
        : [],
    )
    if (!roots.length) return null
    picker.setFromCamera(aim, camera)
    const [hit] = picker.intersectObjects(roots, true)
    if (!hit) return null
    return detailTagAt(hit) ?? (solid ? null : unverifiedSurface(hit.object))
  }

  return { whatIsUnder, detailUnder }
}
