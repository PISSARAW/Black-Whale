import { closestPointOnSegment, pointInPolygon, structureFootprint } from './geometry'
import type { Structure, Vec2 } from '@black-whale/scene-kit/tour/types'

export const GALLERY_FAKE_REACH = 0.72
export const GALLERY_FAKE_CLOSE_SECONDS = 0.62
export const GALLERY_FAKE_TOUCH_SECONDS = 1.52
export const GALLERY_FAKE_END_SECONDS = 2.74

export interface GalleryFakeCast {
  sequence: number
  solidId: string
}

export function galleryFakeTouch(
  solid: Structure,
  at: Vec2,
  standingIn: string | null,
): Vec2 | null {
  if (solid.spaceId !== standingIn) return null
  const outline = structureFootprint(solid)
  if (pointInPolygon(at, outline)) return at

  let closest: Vec2 | null = null
  let nearest = GALLERY_FAKE_REACH
  for (const [index, corner] of outline.entries()) {
    const point = closestPointOnSegment(at, corner, outline[(index + 1) % outline.length])
    const distance = Math.hypot(point[0] - at[0], point[1] - at[1])
    if (distance > nearest) continue
    closest = point
    nearest = distance
  }
  return closest
}

export const galleryFakeCanCloseBook = (holding: string | null, bookmark: string | null): boolean =>
  holding !== 'theft' && (holding !== 'bookmark' || bookmark === 'clone')
