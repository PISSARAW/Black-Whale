import type { pacePaku } from './openingInvitationMotion'

type Route = Parameters<typeof pacePaku>[2]['route']

export function stride(options: {
  start: number
  x: number
  z: number
  distance: number
  duration: number
  yaw?: number
}): Route {
  const { start, x, z, distance, duration, yaw = Math.PI } = options
  const end = start + duration
  const speed = -distance / duration
  return {
    keys: [
      [start, x, z, 0, speed],
      [end - 0.48, x, z - distance + 0.29 * Math.sign(distance), 0, speed * 0.75],
      [end, x, z - distance, 0, 0],
    ],
    contacts: Array.from({ length: Math.ceil(duration / 0.37) + 1 }, (_, step) =>
      Math.min(end, start + step * 0.37),
    ),
    rush: [30, 31, 32, 33],
    heading: [yaw, yaw],
  }
}

export const cookieRoute: Route = {
  keys: [
    [1.16, -0.57, 7.4, 0, -0.91],
    [6.3, -0.45, 3.04, 0.08, -0.82],
    [10.26, -0.2, 0.76, 0, -0.48],
    [11.11, -0.2, 0.44, 0, 0],
    [12.42, -0.2, 0.44, 0, 0],
    [13.23, -0.14, -0.01, 0.12, -0.91],
    [15.92, -0.14, -2.63, 0, 0],
  ],
  contacts: [
    ...Array.from({ length: 26 }, (_, count) => 1.16 + count * 0.376),
    10.94,
    11.14,
    12.69,
    13.05,
    13.44,
    13.83,
    14.19,
    14.56,
    14.94,
    15.29,
    15.6,
    15.9,
  ],
  rush: [30, 31, 32, 33],
  heading: [Math.PI, Math.PI],
}
