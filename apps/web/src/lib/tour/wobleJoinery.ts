import type * as Three from 'three'
import type { ApartmentSurface } from './apartmentDetailSurface'
import type { Point3 } from './banquetDetailBuilder'

type Profile = readonly (readonly [number, number])[]
interface Turning {
  at: Point3
  colour: number
  profile: Profile
  segments?: number
}

/** Radius and height are local metres. The room builder batches the resulting faces. */
export function turn(THREE: typeof Three, surface: ApartmentSurface, part: Turning) {
  const shape = part.profile.map(([r, y]) => new THREE.Vector2(r, y))
  surface.add(new THREE.LatheGeometry(shape, part.segments ?? 12), part.at, part.colour)
}

// The exact curves of the joinery are reconstruction choices.
export function turnedLeg(
  THREE: typeof Three,
  s: ApartmentSurface,
  leg: { x: number; z: number; h: number; r: number },
) {
  const { x, z, h, r } = leg
  turn(THREE, s, {
    at: [x, 0, z],
    colour: 0x705038,
    segments: 8,
    profile: [
      [r * 0.75, 0],
      [r * 0.9, h * 0.055],
      [r * 0.57, h * 0.14],
      [r * 0.78, h * 0.66],
      [r, h * 0.72],
      [r * 0.75, h * 0.79],
      [r, h * 0.87],
      [r, h],
    ],
  })
  s.cylinder({ radius: r * 1.03, height: 0.018, sides: 8 }, [x, h * 0.72, z], 0xc0995d)
}

/** The six high-backed chairs follow the existing seat footprints and headings. */
export function diningChair(THREE: typeof Three, s: ApartmentSurface) {
  const w = s.width,
    d = s.depth,
    h = s.structure.height
  const rear = -d * 0.39
  s.box([w * 0.91, 0.085, d * 0.89], [0, 0.393, 0], 0x705038)
  s.sphere([w * 0.47, 0.085, d * 0.44], [0, 0.455, 0], 0xd4bea1)
  s.sphere([w * 0.413, (h - 0.47) / 2, 0.063], [0, (h + 0.41) / 2, rear], 0xd4bea1)
  for (const side of [-1, 1]) {
    const x = side * w * 0.405
    for (const z of [rear, d * 0.37]) turnedLeg(THREE, s, { x, z, h: 0.36, r: 0.039 })
    s.curve(
      [
        [x, 0.39, rear],
        [x, 1.04, rear],
        [x * 0.76, h - 0.146, rear],
        [0, h - 0.035, rear],
      ],
      0.034,
      0x694932,
    )
    s.curve(
      [
        [x, 0.43, rear + 0.025],
        [x, 0.79, rear + 0.03],
        [x, 0.72, d * 0.25],
        [x, 0.43, d * 0.33],
      ],
      0.028,
      0x705038,
    )
    s.sphere([0.048, 0.044, 0.055], [x, 0.715, d * 0.25], 0xc0995d)
  }
  for (const side of [-1, 1]) {
    s.curve(
      [
        [-w * 0.36, 0.58, rear + side * 0.036],
        [0, 0.48, rear + side * 0.04],
        [w * 0.36, 0.58, rear + side * 0.036],
      ],
      0.011,
      0xb08d56,
    )
  }
}
