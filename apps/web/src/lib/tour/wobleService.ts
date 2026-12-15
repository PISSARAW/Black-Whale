import type * as Three from 'three'
import type { ApartmentSurface } from './apartmentDetailSurface'
import { turn } from './wobleJoinery'

const CHINA = 0xe5e2d7,
  BRASS = 0xb59358
type Place = { x: number; z: number }

/** Ch. 371. Keep the existing six settings, orienting each toward its own chair. */
export function tray(THREE: typeof Three, s: ApartmentSurface, at: Place) {
  const { x, z } = at,
    side = Math.sign(z)
  const y = s.structure.height + 0.054
  s.box([0.68, 0.022, 0.45], [x, y - 0.024, z], 0x694939)
  s.box([0.63, 0.012, 0.4], [x, y - 0.006, z], 0xb8ab94)
  for (const edge of [-1, 1]) s.box([0.67, 0.01, 0.012], [x, y - 0.009, z + edge * 0.214], BRASS)
  const dish = x - side * 0.106
  turn(THREE, s, {
    at: [dish, y, z],
    colour: CHINA,
    segments: 18,
    profile: [
      [0, 0],
      [0.064, 0],
      [0.122, 0.025],
      [0.12, 0.032],
      [0.075, 0.014],
      [0, 0.014],
    ],
  })
  s.flatRing({ radius: 0.112, tube: 0.003 }, [dish, y + 0.03, z], BRASS)
  s.box([0.125, 0.023, 0.11], [x + side * 0.113, y + 0.012, z + side * 0.1], 0x758467)
  const cup = x + side * 0.126,
    cz = z - side * 0.091
  turn(THREE, s, {
    at: [cup, y, cz],
    colour: CHINA,
    profile: [
      [0, 0],
      [0.032, 0],
      [0.047, 0.085],
      [0.042, 0.085],
      [0.029, 0.012],
      [0, 0.012],
    ],
  })
  s.curve(
    [
      [cup + side * 0.041, y + 0.069, cz],
      [cup + side * 0.073, y + 0.047, cz],
      [cup + side * 0.034, y + 0.02, cz],
    ],
    0.006,
    CHINA,
  )
  s.cylinder({ radius: 0.039, height: 0.003 }, [cup, y + 0.071, cz], 0x83512a)
  s.box([0.012, 0.007, 0.2], [x + side * 0.265, y + 0.004, z], 0x67432a)
}

export function arrangement(THREE: typeof Three, s: ApartmentSurface, x: number) {
  const y = s.structure.height + 0.019
  turn(THREE, s, {
    at: [x, y, 0],
    colour: 0x678076,
    profile: [
      [0, 0],
      [0.055, 0],
      [0.09, 0.07],
      [0.045, 0.135],
      [0.05, 0.15],
      [0.04, 0.15],
      [0.036, 0.125],
    ],
  })
  for (let i = 0; i < 7; i++) {
    const dx = Math.sin(i * 2.4) * 0.116,
      dz = Math.cos(i * 2.4) * 0.116
    const top = y + 0.265 + Math.cos(i * 1.8) * 0.049
    s.curve(
      [
        [x, y + 0.1, 0],
        [x + dx * 0.25, y + 0.19, dz * 0.25],
        [x + dx, top, dz],
      ],
      0.006,
      0x4c603b,
    )
    s.sphere([0.045, 0.034, 0.043], [x + dx, top, dz], i % 3 === 0 ? 0xc19474 : CHINA)
  }
}
