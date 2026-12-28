import {
  planet,
  spherical,
  normalized,
} from '../../../../../packages/canon-compiler/src/geography/atlas/planet'
import type { XY } from './types'
// Spherical forward solution in the human frame. Bearings are illustrative.
// The three study baselines constrain lengths, not absolute locations.
function offset([x, y]: XY, km: number, bearing: number): XY {
  const [lon, lat] = spherical([x / 256, y / 179], false)
  const d = km / planet.radiusKm,
    b = (bearing * Math.PI) / 180
  const phi = Math.asin(Math.sin(lat) * Math.cos(d) + Math.cos(lat) * Math.sin(d) * Math.cos(b))
  const lambda =
    lon +
    Math.atan2(
      Math.sin(b) * Math.sin(d) * Math.cos(lat),
      Math.cos(d) - Math.sin(lat) * Math.sin(phi),
    )
  const [u, v] = normalized([lambda, phi], false)
  return [256 * u, 179 * v]
}
const doli: XY = [46.1, 162]
const pata = offset(doli, 179, 20)
const ininge = offset(doli, 316, 55)

const palace: XY = [76.5, 160]
// The group label belongs on the northern island, distinct from Mitene.
export const regionalPixels: Record<number, XY> = {
  132: [62, 147],

  96: offset(doli, 0.5, 130),
  133: doli,
  134: offset(doli, 0.8, 245),
  135: ininge,
  136: pata,
  137: offset(pata, 78, 215),
  138: [52.5, 160.4],
  139: [51.8, 163],
  140: [54.2, 159.9],
  141: [(pata[0] + ininge[0]) / 2, (pata[1] + ininge[1]) / 2],
  142: [54.6, 162.55],
  // Shared border vertex, then midpoint of the south-west beach segment.
  89: [44.6, 163],
  90: [37.5, 168.5],
  91: [39.5, 162],
  92: [42, 161],
  93: [42.8, 165.4],
  94: [41, 168],
  130: [40.3, 162.6],
  // Schematic separation only, not a floor survey.
  97: offset(palace, 2, 245),
  98: palace,
  99: offset(palace, 0.25, 180),
  100: offset(palace, 0.025, 130),
  101: offset(palace, 0.06, 80),
  102: [78.8, 161.7],
  143: [72.4, 160.2],
  144: [74.2, 162.3],
  145: [72, 163.8],
  146: [74.3, 159.3],
  147: [73, 161.5],
}
