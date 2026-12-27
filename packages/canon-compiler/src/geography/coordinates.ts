import type { PlaceId } from './model.js'
export type Frame = { kind: 'image'; mapId: string } | { kind: 'local'; origin: PlaceId; unit: 'm' }
export type Point = readonly [number, number]
export function checkPoint(frame: Frame, p: Point) {
  if (p.length !== 2 || !p.every(Number.isFinite)) throw Error('Invalid coordinates')
  if (frame.kind === 'image' && (!frame.mapId.trim() || p.some((x) => x < 0 || x > 1)))
    throw Error('Outside map')
}
// Image y increases downwards. Neither axis represents terrestrial degrees.
export function normalizeImage(pixel: Point, size: Point): Point {
  if (!size.every((n) => Number.isFinite(n) && n > 0)) throw Error('Invalid image size')
  const p: Point = [pixel[0] / size[0], pixel[1] / size[1]]
  checkPoint({ kind: 'image', mapId: 'input' }, p)
  return p
}
