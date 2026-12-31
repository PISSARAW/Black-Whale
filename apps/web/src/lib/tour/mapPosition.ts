import { MAX_PITCH } from '@black-whale/scene-kit/tour/sceneOptics'
import { strictlyInside } from '@black-whale/scene-kit/tour/geometry-math'
import type { Vec2, Polygon } from '@black-whale/scene-kit/tour/types'

export type MapPosition = { space: string; at: Vec2; heading: number; pitch?: number }
function readPitch(url: URL) {
  const pitch = url.searchParams.get('pitch')
  if (!pitch?.trim() || !(Math.abs(Number(pitch)) <= MAX_PITCH)) return {}
  return { pitch: Number(pitch) }
}

export function readPosition(
  url: URL,
  space: { id: string; footprint: Polygon } | null,
): MapPosition | null {
  if (!space || space.id !== url.searchParams.get('space')) return null
  const raw = url.searchParams.get('at')?.split(',')
  if (!raw || raw.length !== 2 || raw.some((n) => !n.trim())) return null
  const at: Vec2 = [Number(raw[0]), Number(raw[1])]
  const heading = Number(url.searchParams.get('heading') ?? 0)
  if (![...at, heading].every(Number.isFinite) || !strictlyInside(at, space.footprint)) return null
  return { space: space.id, at, heading, ...readPitch(url) }
}

export function writePosition(params: URLSearchParams, point: MapPosition) {
  params.set('space', point.space)
  params.set('at', point.at.join(','))
  params.set('heading', String(point.heading))
  if (point.pitch !== undefined) params.set('pitch', String(point.pitch))
  else params.delete('pitch')
}
