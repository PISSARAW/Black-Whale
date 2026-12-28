import { greedPixel } from '../../../../../packages/canon-compiler/src/geography/atlas/planet'
import { names } from './bridge/index.server'
import type { Bundle } from './journey/bundle.server'
import type { Atlas, Pin, XY } from './types'
import { islands } from '../../../../../packages/canon-compiler/src/geography/atlas/islands'
import { west } from '../../../../../packages/canon-compiler/src/geography/atlas/mainlands'
import { toLake } from '../../../../../packages/canon-compiler/src/geography/atlas/world'
import { port } from './journey/port'
import { corridors } from './journey/corridors'
import { sail } from './journey/sail'

// Speculative arrival points, in pixels of the human-world drawing. Preserve
// the reviewed catalogue and diagrams as independent sources of visibility.
import { regionalPixels } from './regional'
const local: Record<number, XY> = {
  ...regionalPixels,
  9: [153, 138],
  10: [204, 49],
  11: [71, 125],
  12: [58, 27],
  13: [219, 36],
  14: [42, 151],
  15: [40, 152.6],
  16: [41.1, 151.6],
  17: [43, 150.5],
  18: [44.7, 151.3],
  19: [11, 86],
  20: [16, 81],
  21: [20, 77],
  22: [21, 80],
  23: [24, 85],
  24: [24.7, 85.5],
  25: [26, 82],
  26: [28, 77],
  27: [30, 73],
  28: [25, 69],
  29: [17, 72],
  30: [26, 152],
  32: [38, 82],
  33: [41, 85],
  34: [44, 31],
  35: [41, 30],
  37: [40.5, 29.3],
  38: [38.8, 31],
  39: [39.3, 30.5],
  40: [40, 30],
  41: [40.9, 29],
  42: [41.3, 29.6],
  43: [41.1, 30.4],
  45: [90.25, 50.7],
  46: [90.5, 50.4],
  48: [17.4, 138],
  49: [19.1, 137.5],
  50: [19.6, 138],
  51: [17.4, 139.5],
  52: [17.4, 140.6],
  53: [18, 138.3],
  54: [18, 137],
  55: [19, 140],
  56: [20.2, 141],
  57: [21.4, 138],
  58: [27, 134],
  59: [18.9, 136.9],
  148: [17.1, 140],
  149: [17.9, 139.9],
  150: [18, 140.6],
  151: [20.5, 138.6],
  152: [27, 141.5],
  61: [67.4, 38.2],
  62: [68.7, 39.8],
  64: [37.5, 120.8],
  65: [43, 124],
  131: [38.3, 121.3],
  // he-082 is inside he-008 in places.tsv. Illustrative only, no surveyed point.
  82: [207, 63],
  89: [44, 163],
  90: [38.1, 168],
  91: [39.5, 162],
  92: [42, 161],
  93: [42.8, 165.4],
  94: [41, 168],
  95: [161, 142],
  96: [46.6, 162.38],

  133: [46.1, 162],
  134: [45.55, 162.25],
  135: [51.8, 158],
  136: [46.8, 159.7],
  137: [46, 165.4],
  138: [52.5, 160.4],
  139: [51.8, 163],
  140: [54.2, 159.9],
  141: [49.2, 158.7],
  142: [54.6, 162.55],
  143: [72.4, 160.2],
  144: [74.2, 162.3],
  145: [72, 163.8],
  146: [74.3, 159.3],
  147: [73, 161.5],
  153: [24.33, 84.6],
  154: [43, 85],
  155: [104.18, 139.64],
  156: [104.37, 140.19],
  157: [104.76, 139.88],
  158: [105.15, 138.01],
  159: [105.62, 137.85],
  160: [68.73, 38.52],
  161: [67.26, 39.58],
  162: [67.85, 39.93],
  163: [78, 127],
  164: [89, 115],
  165: [83, 32],
  166: [58.6, 27.3],
  167: [193, 75],
  168: [177, 73],
  169: [202, 58],
  170: [34, 79],
  171: [24, 151],
  172: [24.65, 151.12],
  173: [217, 144],
  174: [218.4, 143.5],
  175: [44, 123],
  176: [44.38, 123.45],
  177: [43.58, 123.26],
  178: [231, 113],
  179: [149, 139],
  180: [146, 141],
  181: [146.68, 140.8],
  182: [148, 139.7],
  183: [150.4, 141],
  184: [152, 138],
  185: [151, 135],
  97: [75.5, 161],
  98: [76.5, 160],
  99: [76.6, 161.5],
  100: [77, 160.4],
  101: [77.3, 159.9],
  102: [78.8, 161.7],
  103: [181, 72],
  104: [180.3, 71],
  105: [181.7, 73],
  106: [195, 58],
  107: [197, 59],
  108: [196, 54],
  111: [188, 67],
  112: [188.6, 67.6],
  113: [200, 70],
  128: [33, 132],
  129: [20, 139],
  130: [40.3, 162.6],
}
const outer: Record<string, XY> = {
  118: [0.615, 0.504],
  119: [0.656, 0.461],
  121: [0.527, 0.23],
  122: [0.828, 0.16],
  123: [0.51, 0.18],
  124: [0.51, 0.09],
  125: [0.815, 0.83],
  126: [0.365, 0.143],
  127: [0.117, 0.666],
  sea: [0.586, 0.424],
  ai: [0.36, 0.15],
  zobae: [0.11, 0.66],
  wild: [0.69, 0.105],
}
const gates: Record<number, number> = { 9: 12, 10: 185, 11: 119, 34: 43, 35: 43 }
function positions(atlas: Atlas, b: Bundle) {
  const fixed = new Map(b.sectors.map((s) => ['sector-' + s.id, s.at]))
  // Match the default crossing and the latest event allowed by the reading cap.
  // Space the three entrances along the course so zooming can distinguish
  // them from each other and from the quay, even at departure.
  const route = corridors(atlas)[0]
  if (route) {
    const hours = Math.max(1, b.log.at(-1)?.from ?? 0)
    for (const [offset, id] of ['he-115', 'he-116', 'he-117'].entries())
      fixed.set(id, sail(route, hours + offset).at)
  }
  const convert = atlas.outer ? toLake : (p: XY) => p
  return (id: string): XY => {
    const n = Number(id.slice(3))
    if (id === 'sector-mobius') return [0.492, 0.312]
    if (n === 114) return port(atlas)!
    const pixel = local[n]
    const p = pixel && n >= 155 && n <= 159 ? greedPixel(pixel) : pixel
    if (p) return convert([p[0] / 256, p[1] / 179])
    const at = fixed.get(id) ?? outer[id.startsWith('sector-') ? id.slice(7) : String(n)]
    if (!at) throw Error('Missing atlas position ' + id)
    return at
  }
}
function revealed(b: Bundle) {
  const chapters = new Map(b.places.flatMap((p) => p.nodes.map((n) => [n.id, n.ch] as const)))
  for (const r of b.records ?? []) chapters.set(r.id, r.chapter ?? 0)
  for (const s of b.sectors) chapters.set('sector-' + s.id, s.chapter)
  return (id: string) => chapters.get(id) ?? gates[Number(id.slice(3))] ?? 0
}
function earlyLand(a: Atlas, ids: Set<string>) {
  if (a.patches.length || !ids.has('he-014')) return a.patches
  const areas = islands.filter(
    (p) => p.id === 'south-bay' || (p.id === 'west-shelf' && ids.has('he-030')),
  )
  if (ids.has('he-019')) areas.push(west)
  return areas.map((p) => ({
    id: p.id,
    ring: p.points,
    band: p === west ? ('land' as const) : ('isle' as const),
  }))
}
export function explorable(a: Atlas, b: Bundle): Atlas {
  const pins = a.pins.map((p) => (p.zoom > 39 ? { ...p, zoom: 28 } : p)),
    ids = new Set(pins.map((p) => p.id))
  const position = positions(a, b),
    chapter = revealed(b)
  for (const [id, label] of names(a, b)) {
    if (ids.has(id)) continue
    const pin: Pin = {
      id,
      label,
      at: position(id),
      chapter: chapter(id),
      estimated: true,
      group: 'site',
      zoom: 27,
    }
    pins.push(pin)
    ids.add(id)
  }
  return {
    ...a,
    roam: true,
    pins,
    patches: earlyLand(a, ids),
    directory: a.directory?.map((e) => ({ ...e, focus: e.id })),
  }
}
