import type * as Three from 'three'
import { turn } from './wobleJoinery'
import type { ApartmentSurface } from './apartmentDetailSurface'

const WOOD = 0x9a8b72,
  PALE = 0xd2cebd,
  TRIM = 0x7f826f

/** Ch. 367 p. 1: straight counter and bottles; no central island or unseen hob asserted. */
export function dressWobleCounter(THREE: typeof Three, s: ApartmentSurface): void {
  const w = s.width,
    d = s.depth,
    h = s.structure.height
  s.box([w, h - 0.05, d], [0, (h - 0.05) / 2, 0], WOOD)
  s.box([w, 0.05, d], [0, h - 0.025, 0], PALE)
  const count = 6,
    pitch = w / count
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) * pitch - w / 2
    s.box([pitch - 0.04, h - 0.2, 0.025], [x, h / 2, d / 2 + 0.015], PALE)
    s.box([0.15, 0.02, 0.025], [x, h - 0.14, d / 2 + 0.04], TRIM)
  }
  for (let i = 0; i < 4; i++) {
    const x = -w * 0.25 + i * 0.2
    const shoulder = 0.15 + (i % 2) * 0.07
    turn(THREE, s, {
      at: [x, h, 0],
      colour: i % 2 ? 0x65745c : 0xa27b49,
      profile: [
        [0, 0],
        [0.049, 0],
        [0.052, 0.02],
        [0.052, shoulder],
        [0.046, shoulder + 0.02],
        [0.021, shoulder + 0.049],
        [0.021, shoulder + 0.1],
        [0, shoulder + 0.1],
      ],
    })
    s.cylinder({ radius: 0.053, height: 0.072, sides: 12 }, [x, h + 0.091, 0], PALE)
    s.cylinder({ radius: 0.024, height: 0.027, sides: 12 }, [x, h + shoulder + 0.101, 0], 0x504438)
  }
}

/** Upper glazed cabinets, clearly above the worktop in ch. 367. */
export function dressWobleUpperCabinets(s: ApartmentSurface): void {
  const w = s.width,
    d = s.depth,
    h = s.structure.height,
    pitch = w / 6
  s.box([w, h, 0.025], [0, h / 2, -d / 2 + 0.0125], 0x695a4b)
  for (const y of [0.025, h / 2, h - 0.025]) s.box([w, 0.05, d], [0, y, 0], WOOD)
  for (let j = 0; j <= 6; j++) s.box([0.045, h, d], [(j / 6 - 0.5) * (w - 0.045), h / 2, 0], WOOD)
  for (let i = 0; i < 6; i++) {
    const x = (i + 0.5) * pitch - w / 2
    s.into.box([pitch - 0.05, h - 0.1, 0.006], {
      at: s.point([x, h / 2, d / 2]),
      rotation: [0, s.angle, 0],
      colour: 0x9fc1ba,
      glass: true,
    })
    for (const edge of [-1, 1])
      s.box([0.04, h, 0.04], [x + edge * (pitch / 2 - 0.025), h / 2, d / 2 + 0.016], PALE)
    s.box([pitch - 0.08, 0.025, 0.03], [x, h * 0.5, d / 2 + 0.045], PALE)
    s.box([0.025, 0.12, 0.025], [x + pitch / 2 - 0.035, h * 0.32, d / 2 + 0.045], TRIM)
  }
}
