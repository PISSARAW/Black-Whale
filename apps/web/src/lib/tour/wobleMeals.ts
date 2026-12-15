import type * as Three from 'three'
import { turnedLeg } from './wobleJoinery'
import { arrangement, tray } from './wobleService'
import type { ApartmentSurface } from './apartmentDetailSurface'

const WOOD = 0x93816a,
  TRIM = 0xbdb095,
  PALE = 0xd9d1c1

/** One continuous broad tabletop is visible in ch. 371 p. 5. A second separate table is not established by that panel. */
export function dressWobleMealTable(THREE: typeof Three, s: ApartmentSurface): void {
  const w = s.width,
    d = s.depth,
    h = s.structure.height
  s.box([w, 0.075, d], [0, h - 0.035, 0], WOOD)
  s.box([w - 0.14, 0.018, d - 0.14], [0, h + 0.01, 0], PALE)
  for (const x of [-w / 2 + 0.1, w / 2 - 0.1])
    for (const z of [-d / 2 + 0.1, d / 2 - 0.1]) turnedLeg(THREE, s, { x, z, h: h - 0.07, r: 0.06 })
  for (const side of [-1, 1]) {
    s.box([w - 0.12, 0.14, 0.045], [0, h - 0.13, side * (d / 2 - 0.05)], WOOD)
    for (let x = -w / 2 + 0.22; x < w / 2 - 0.1; x += 0.2)
      s.curve(
        [
          [x - 0.06, h - 0.15, side * (d / 2 - 0.02)],
          [x, h - 0.07, side * (d / 2 - 0.02)],
          [x + 0.06, h - 0.15, side * (d / 2 - 0.02)],
        ],
        0.012,
        TRIM,
      )
    for (const x of [-w * 0.32, 0, w * 0.32]) tray(THREE, s, { x, z: side * d * 0.28 })
  }
  for (const x of [-w * 0.2, w * 0.2]) arrangement(THREE, s, x)
}
