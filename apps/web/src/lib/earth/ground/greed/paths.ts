import { limeiroGround } from '../../../../../../greed-island/src/lib/limeiroGround'
import {
  soufrabiStreetHeight,
  soufrabiShoreZ,
} from '../../../../../../greed-island/src/lib/atlasDistricts'
import type { models } from './models'
type Height = (x: number, z: number, top: number) => number
const flat =
  (y: number): Height =>
  (x, z, top) =>
    top >= y - 0.22 && top <= y + 0.24 ? y : NaN
function stairs(x: number, z: number, top: number) {
  if (Math.abs(x - 3.48) < 0.78 && z > 3.7 && z < 11.95)
    return Math.max(0.07, Math.min(4.65, 4.65 - (z - 4.55) * 0.68))
  if (z > 10.9 && z < 20 && Math.abs(x) < 10) return 0.04
  return Math.hypot(x, z) < 5.22 && top >= 4.6 && top < 4.96 ? 4.7 : NaN
}
function quay(x: number, z: number, top: number) {
  if (z > soufrabiShoreZ(x) - 0.15) return NaN
  const y = soufrabiStreetHeight(x, z) ?? 0
  return Math.abs(y - top) < 0.26 ? y : NaN
}
function steps(x: number, z: number) {
  if (Math.abs(x) > 1.36 || z > 14.3 || z < 2.5) return NaN
  return Math.max(0.91, Math.min(5.48, 5.48 - (z - 2.78) * 0.446))
}
export const paths: Record<keyof typeof models, Height> = {
  shore: (x, z, y) => (y > 0.005 && y < 0.8 ? y : NaN),
  start: stairs,
  antokiba: flat(0.07),
  rubicuta: flat(0.03),
  masadora: flat(0.07),
  badlands: flat(0),
  village: flat(0.1),
  dorias: flat(0.8),
  aiai: (x, z, y) => (Math.abs(x) < 1.45 && z > -8 && z < 21 ? 0.15 : flat(0.15)(x, z, y)),
  bunzen: flat(0.04),
  soufrabi: quay,
  lighthouse: flat(2.67),
  port: flat(0),
  elena: (x, z, y) =>
    Math.abs(x) < 1.2 && z >= 0 && z <= 3.1 ? Math.min(0.59, (3.1 - z) * 0.6) : flat(0.04)(x, z, y),
  limeiro: (x, z, y) =>
    Math.abs(y - limeiroGround(x, z)) < 0.32 ? limeiroGround(x, z) + 0.05 : NaN,
  castle: steps,
}
